import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ApiError,
  createWithdrawal,
  getEmployer,
  getStatus,
  listAllEmployees,
  listEmployers,
  listEvents,
} from "../api";
import { config } from "../config";

function mockFetchOnce(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    statusText: "status",
    json: async () => body,
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getEmployer", () => {
  it("requests the right URL and returns the parsed body", async () => {
    const fetchMock = mockFetchOnce(200, {
      address: "GEMPLOYER",
      balance: "1000",
      yield_shares: "0",
      updated_at: "2024-01-01T00:00:00Z",
    });

    const employer = await getEmployer("GEMPLOYER");

    expect(fetchMock).toHaveBeenCalledWith(
      `${config.backendUrl}/employers/GEMPLOYER`,
      expect.objectContaining({ headers: expect.objectContaining({ "content-type": "application/json" }) }),
    );
    expect(employer.balance).toBe("1000");
  });

  it("URL-encodes the address", async () => {
    const fetchMock = mockFetchOnce(200, {});
    await getEmployer("G/weird address");
    expect(fetchMock).toHaveBeenCalledWith(
      `${config.backendUrl}/employers/G%2Fweird%20address`,
      expect.anything(),
    );
  });

  it("throws ApiError with the server's message on a non-OK response", async () => {
    mockFetchOnce(404, { error: "no employer indexed for GEMPLOYER" });
    await expect(getEmployer("GEMPLOYER")).rejects.toThrow(ApiError);
    await expect(getEmployer("GEMPLOYER")).rejects.toThrow(/no employer indexed/);
  });

  it("carries the backend's stable error code", async () => {
    mockFetchOnce(404, { error: "no employer indexed", code: "NOT_FOUND" });
    try {
      await getEmployer("GEMPLOYER");
      expect.unreachable("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).code).toBe("NOT_FOUND");
    }
  });
});

describe("getStatus", () => {
  it("fetches /status and returns the parsed body", async () => {
    const fetchMock = mockFetchOnce(200, {
      last_indexed_ledger: 12345,
      last_event_indexed_at: "2024-01-01T00:00:00Z",
    });

    const status = await getStatus();

    expect(fetchMock).toHaveBeenCalledWith(`${config.backendUrl}/status`, expect.anything());
    expect(status.last_indexed_ledger).toBe(12345);
  });
});

describe("listEvents", () => {
  it("defaults limit/offset and returns events + total", async () => {
    const fetchMock = mockFetchOnce(200, { events: [], total: 5 });
    const page = await listEvents();
    expect(fetchMock).toHaveBeenCalledWith(
      `${config.backendUrl}/events?limit=50&offset=0`,
      expect.anything(),
    );
    expect(page.total).toBe(5);

    await listEvents(10, 20);
    expect(fetchMock).toHaveBeenCalledWith(
      `${config.backendUrl}/events?limit=10&offset=20`,
      expect.anything(),
    );
  });
});

describe("listEmployers", () => {
  it("defaults limit/offset and returns employers + total", async () => {
    const fetchMock = mockFetchOnce(200, { employers: [], total: 3 });
    const page = await listEmployers();

    expect(fetchMock).toHaveBeenCalledWith(
      `${config.backendUrl}/employers?limit=50&offset=0`,
      expect.anything(),
    );
    expect(page.total).toBe(3);
  });

  it("passes a custom limit/offset through", async () => {
    const fetchMock = mockFetchOnce(200, { employers: [], total: 0 });
    await listEmployers(10, 20);
    expect(fetchMock).toHaveBeenCalledWith(
      `${config.backendUrl}/employers?limit=10&offset=20`,
      expect.anything(),
    );
  });
});

describe("listAllEmployees", () => {
  it("defaults limit/offset and returns employees + total", async () => {
    const fetchMock = mockFetchOnce(200, { employees: [], total: 7 });
    const page = await listAllEmployees();

    expect(fetchMock).toHaveBeenCalledWith(
      `${config.backendUrl}/employees?limit=50&offset=0`,
      expect.anything(),
    );
    expect(page.total).toBe(7);
  });
});

describe("createWithdrawal", () => {
  it("POSTs with snake_case keys matching the backend's request shape", async () => {
    const fetchMock = mockFetchOnce(200, { id: "wd-1", status: "anchor_pending" });
    await createWithdrawal({ employee: "GEMPLOYEE", amount: "500", assetCode: "USDC" });

    const [, init] = fetchMock.mock.calls[0];
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({
      employee: "GEMPLOYEE",
      amount: "500",
      asset_code: "USDC",
    });
  });
});
