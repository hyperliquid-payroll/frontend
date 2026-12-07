// Client for treasury-router (backend/README.md's API table) - the
// indexed read model, and the SEP-24 withdrawal broker.
import { config } from "./config";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    /** Stable tag from the backend (NOT_FOUND/BAD_REQUEST/UPSTREAM_ERROR/
     * INTERNAL_ERROR, src/error.rs) - branch on this, not on `message`,
     * which is free text that can change wording. */
    public readonly code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface EmployerView {
  address: string;
  balance: string;
  yield_shares: string;
  updated_at: string;
}

export interface EmployeeView {
  address: string;
  employer: string;
  rate_per_second: string;
  last_claim_time: number;
  active: boolean;
  updated_at: string;
  estimated_claimable: string;
}

export interface VaultEventView {
  id: number;
  ledger: number;
  ledger_closed_at: string;
  tx_hash: string;
  event_type: string;
  topics_json: string;
  data_json: string;
  indexed_at: string;
}

export type WithdrawalStatus = "requested" | "anchor_pending" | "anchor_completed" | "failed";

export interface WithdrawalView {
  id: string;
  employee: string;
  amount: string;
  status: WithdrawalStatus;
  anchor_transaction_id: string | null;
  interactive_url: string | null;
  created_at: string;
  updated_at: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${config.backendUrl}${path}`, {
    ...init,
    headers: { "content-type": "application/json", ...init?.headers },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: response.statusText }));
    throw new ApiError(body.error ?? `request to ${path} failed`, response.status, body.code);
  }
  return response.json() as Promise<T>;
}

export function getEmployer(address: string): Promise<EmployerView> {
  return request(`/employers/${encodeURIComponent(address)}`);
}

export interface EmployersPage {
  employers: EmployerView[];
  total: number;
}

export function listEmployers(limit = 50, offset = 0): Promise<EmployersPage> {
  return request(`/employers?limit=${limit}&offset=${offset}`);
}

export interface EmployeesPage {
  employees: EmployeeView[];
  total: number;
}

export function listAllEmployees(limit = 50, offset = 0): Promise<EmployeesPage> {
  return request(`/employees?limit=${limit}&offset=${offset}`);
}

export function listEmployeesForEmployer(employerAddress: string): Promise<EmployeeView[]> {
  return request(`/employers/${encodeURIComponent(employerAddress)}/employees`);
}

export function getEmployee(address: string): Promise<EmployeeView> {
  return request(`/employees/${encodeURIComponent(address)}`);
}

export interface EventsPage {
  events: VaultEventView[];
  total: number;
}

export function listEvents(limit = 50, offset = 0): Promise<EventsPage> {
  return request(`/events?limit=${limit}&offset=${offset}`);
}

export function createWithdrawal(input: {
  employee: string;
  amount: string;
  assetCode: string;
}): Promise<WithdrawalView> {
  return request("/withdrawals", {
    method: "POST",
    body: JSON.stringify({
      employee: input.employee,
      amount: input.amount,
      asset_code: input.assetCode,
    }),
  });
}

export function getWithdrawal(id: string, refresh = false): Promise<WithdrawalView> {
  return request(`/withdrawals/${encodeURIComponent(id)}${refresh ? "?refresh=true" : ""}`);
}

export function listWithdrawalsForEmployee(employeeAddress: string): Promise<WithdrawalView[]> {
  return request(`/employees/${encodeURIComponent(employeeAddress)}/withdrawals`);
}

export interface StatusView {
  last_indexed_ledger: number | null;
  last_event_indexed_at: string | null;
}

export function getStatus(): Promise<StatusView> {
  return request("/status");
}
