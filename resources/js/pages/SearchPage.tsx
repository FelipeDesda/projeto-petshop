import { useState } from "react";
import type { ChangeEvent } from "react";
import { searchProducts } from "../api/_clientApi";
import { AsyncState } from "../components/AsyncState";
import { Page } from "../components/Page";
import { Pagination } from "../components/Pagination";
import { mount } from "../components/mount";
import { useDebounce } from "../hooks/useDebounce";
import { usePaginated } from "../hooks/usePaginated";

interface ResultsProps {
    query: string;
}

const Results = ({ query }: ResultsProps) => {
    const { items, page, total, next, error, isLoading, goNext, goPrevious, reload } = usePaginated(
        (currentPage, limit, signal) => searchProducts(query, currentPage, limit, { signal }),
        10
    );

    return (
        <AsyncState isLoading={isLoading} error={error} onRetry={reload}>
            <ul>
                {items.map(({ id, name, category, price }) => (
                    <li key={id}>
                        {name} - {category} - R$ {Number(price).toFixed(2)}
                    </li>
                ))}
            </ul>
            {items.length === 0 && <p>Nenhum produto encontrado.</p>}
            <Pagination page={page} next={next} total={total} onPrevious={goPrevious} onNext={goNext} />
        </AsyncState>
    );
};

const SearchContent = () => {
    const [text, setText] = useState<string>("");
    const query = useDebounce(text.trim(), 300);

    const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
        setText(event.target.value);
    };

    return (
        <>
            <input type="search" placeholder="Buscar produtos…" value={text} onChange={handleChange} />
            {query === "" ? <p>Digite para buscar.</p> : <Results key={query} query={query} />}
        </>
    );
};

const SearchPage = () => (
    <Page title="Busca de produtos">
        <SearchContent />
    </Page>
);

mount(<SearchPage />);
