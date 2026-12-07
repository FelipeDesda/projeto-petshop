import { useCallback, useEffect, useState } from "react";
import type { DependencyList } from "react";
import { getErrorMessage, isCanceled } from "../api/_clientApi";

export interface UseAxiosResult<T> {
    data: T | null;
    error: string | null;
    isLoading: boolean;
    reload: () => void;
    setData: (value: T | null) => void;
}

/** Executa a requisicao ao montar (e quando deps mudam); cancela no cleanup */
export const useAxios = <T>(request: (signal: AbortSignal) => Promise<T>, deps: DependencyList = []): UseAxiosResult<T> => {
    const [data, setData] = useState<T | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [reloadKey, setReloadKey] = useState<number>(0);

    const reload = useCallback((): void => {
        setReloadKey((key) => key + 1);
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        const run = async (): Promise<void> => {
            setIsLoading(true);
            setError(null);
            try {
                const result = await request(controller.signal);
                setData(result);
            } catch (err) {
                if (isCanceled(err)) return;
                setError(getErrorMessage(err));
            }
            setIsLoading(false);
        };
        void run();
        return () => controller.abort();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [reloadKey, ...deps]);

    return { data, error, isLoading, reload, setData };
};
