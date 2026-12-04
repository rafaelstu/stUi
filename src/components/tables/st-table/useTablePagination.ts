import { useCallback, useEffect, useReducer, useRef } from "react";
import type { StTablePagination } from "./st-table";

type Options = {
  pagination?: StTablePagination;
  dataLength: number;
  loading: boolean;
  canRequest: () => boolean;
  resetKey: string;
};

export function useTablePagination({
  pagination,
  dataLength,
  loading,
  canRequest,
  resetKey,
}: Options) {
  const pendingRef = useRef(false);
  const sawLoadingRef = useRef(false);
  const requestedLengthRef = useRef(dataLength);
  const [revision, refresh] = useReducer((value: number) => value + 1, 0);

  const release = useCallback(() => {
    if (!pendingRef.current) return;
    pendingRef.current = false;
    sawLoadingRef.current = false;
    refresh();
  }, []);

  useEffect(() => {
    if (!pendingRef.current) return;
    if (pagination?.isLoadingMore) sawLoadingRef.current = true;
    if (
      dataLength > requestedLengthRef.current ||
      (sawLoadingRef.current && !pagination?.isLoadingMore)
    ) {
      release();
    }
  }, [dataLength, pagination?.isLoadingMore, release]);

  useEffect(() => {
    pendingRef.current = false;
    sawLoadingRef.current = false;
    requestedLengthRef.current = dataLength;
  }, [dataLength, resetKey]);

  const request = useCallback(() => {
    if (
      pendingRef.current ||
      loading ||
      !pagination?.hasNextPage ||
      pagination.isLoadingMore ||
      !canRequest()
    ) {
      return;
    }

    pendingRef.current = true;
    sawLoadingRef.current = false;
    requestedLengthRef.current = dataLength;

    try {
      const result = pagination.loadMore();
      if (result && typeof result.then === "function") {
        void Promise.resolve(result).finally(release);
      } else {
        // loadMore síncrono sem mudar dados/loading: libera após o commit.
        setTimeout(release, 0);
      }
    } catch {
      release();
    }
  }, [canRequest, dataLength, loading, pagination, release]);

  return { request, revision };
}
