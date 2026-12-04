import { renderHook, act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useTablePagination } from "@/components/tables/st-table/useTablePagination";

describe("useTablePagination", () => {
  it("loadMore síncrono que não muda nada não trava novos requests", async () => {
    vi.useFakeTimers();
    const loadMore = vi.fn();
    const { result } = renderHook(() =>
      useTablePagination({
        pagination: { hasNextPage: true, isLoadingMore: false, loadMore } as never,
        dataLength: 10,
        loading: false,
        canRequest: () => true,
        resetKey: "k",
      }),
    );
    act(() => result.current.request());
    act(() => result.current.request());
    expect(loadMore).toHaveBeenCalledTimes(1);
    await act(async () => { vi.runAllTimers(); });
    act(() => result.current.request());
    expect(loadMore).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });
});
