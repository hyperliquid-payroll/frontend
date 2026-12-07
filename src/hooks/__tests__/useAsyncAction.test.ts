import { describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useAsyncAction } from "../useAsyncAction";

describe("useAsyncAction", () => {
  it("sets pending while running and clears it after resolving", async () => {
    let resolve!: () => void;
    const fn = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    const { result } = renderHook(() => useAsyncAction(fn));

    expect(result.current.pending).toBe(false);

    act(() => {
      result.current.run();
    });
    expect(result.current.pending).toBe(true);

    await act(async () => {
      resolve();
    });
    expect(result.current.pending).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("captures a thrown Error's message", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("boom"));
    const { result } = renderHook(() => useAsyncAction(fn));

    await act(async () => {
      await result.current.run();
    });

    expect(result.current.error).toBe("boom");
    expect(result.current.pending).toBe(false);
  });

  it("passes arguments through to the wrapped function", async () => {
    const fn = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useAsyncAction(fn));

    await act(async () => {
      await result.current.run("a", 2);
    });

    expect(fn).toHaveBeenCalledWith("a", 2);
  });

  it("clearError resets the error", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("boom"));
    const { result } = renderHook(() => useAsyncAction(fn));

    await act(async () => {
      await result.current.run();
    });
    expect(result.current.error).toBe("boom");

    act(() => result.current.clearError());
    expect(result.current.error).toBeNull();
  });
});
