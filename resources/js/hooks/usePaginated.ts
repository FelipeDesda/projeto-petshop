import { useCallback, useState } from "react";
import type { DependencyList } from "react";
import type { ListResult } from "../api/_clientApi";
import { useAxios } from "./useAxios";

export type PageFetcher<T> = (page: number, limit: number, signal: AbortSignal) => Promise<ListResult<T>>;

export interface UsePaginatedResult<T> {
    items: T[];
    page: number;
    total: number;
    next: number | null;
    cache: string | null;
    error: string | null;
    isLoading: boolean;
    goNext: () => void;
    goPrevious: () => void;
    reload: () => void;
}

export const usePaginated = <T>(fetcher: PageFetcher<T>, limit: number = 10, deps: DependencyList = []): UsePaginatedResult<T> => {
    const [page, setPage] = useState<number>(1);
    const { data, error, isLoading, reload } = useAxios<ListResult<T>>((signal) => fetcher(page, limit, signal), [page, limit, ...deps]);

    const next = data?.page.next ?? null;

    const goNext = useCallback((): void => {
        if (next === null) return;
        setPage(next);
    }, [next]);

    const goPrevious = useCallback((): void => {
        setPage((current) => Math.max(1, current - 1));
    }, []);

    return {
        items: data?.page.data ?? [],
        page,
        total: data?.page.total ?? 0,
        next,
        cache: data?.cache ?? null,
        error,
        isLoading,
        goNext,
        goPrevious,
        reload
    };
};
