import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { getErrorMessage, productsApi } from "../api/_clientApi";
import { AsyncState } from "../components/AsyncState";
import { Page } from "../components/Page";
import { Pagination } from "../components/Pagination";
import { mount } from "../components/mount";
import { usePaginated } from "../hooks/usePaginated";
import type { Product } from "../types";

interface ProductFormState {
    name: string;
    description: string;
    category: string;
    price: string;
    stock: string;
}

const emptyForm: ProductFormState = { name: "", description: "", category: "", price: "", stock: "0" };

const fetchProducts = (page: number, limit: number, signal: AbortSignal) => productsApi.list(page, limit, { signal });

const ProductsCrud = () => {
    const { items, page, total, next, cache, error, isLoading, goNext, goPrevious, reload } = usePaginated(fetchProducts, 10);
    const [form, setForm] = useState<ProductFormState>(emptyForm);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [actionError, setActionError] = useState<string | null>(null);

    const isEditing = editingId !== null;

    const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    };

    const handleEdit = (product: Product): void => {
        setEditingId(product.id);
        setForm({
            name: product.name,
            description: product.description ?? "",
            category: product.category,
            price: String(product.price),
            stock: String(product.stock)
        });
    };

    const handleCancel = (): void => {
        setEditingId(null);
        setForm(emptyForm);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault();
        const { name, description, category, price, stock } = form;
        const payload = { name, description: description || null, category, price: Number(price), stock: Number(stock) };
        setIsSaving(true);
        setActionError(null);
        try {
            if (editingId !== null) {
                await productsApi.update(editingId, payload);
            }
            if (editingId === null) {
                await productsApi.create(payload);
            }
            handleCancel();
            reload();
        } catch (err) {
            setActionError(getErrorMessage(err));
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: number): Promise<void> => {
        setActionError(null);
        try {
            await productsApi.remove(id);
            reload();
        } catch (err) {
            setActionError(getErrorMessage(err));
        }
    };

    return (
        <>
            <form onSubmit={handleSubmit}>
                <input name="name" placeholder="Nome" value={form.name} onChange={handleChange} required />
                <input name="description" placeholder="Descrição" value={form.description} onChange={handleChange} />
                <input name="category" placeholder="Categoria" value={form.category} onChange={handleChange} required />
                <input name="price" type="number" step="0.01" min="0" placeholder="Preço" value={form.price} onChange={handleChange} required />
                <input name="stock" type="number" min="0" placeholder="Estoque" value={form.stock} onChange={handleChange} required />
                <button type="submit" disabled={isSaving}>
                    {isEditing ? "Atualizar" : "Adicionar"}
                </button>
                {isEditing && (
                    <button type="button" onClick={handleCancel}>
                        Cancelar
                    </button>
                )}
            </form>
            <p>Criar, editar e excluir exigem perfil admin.</p>
            {actionError && <p role="alert">{actionError}</p>}
            <AsyncState isLoading={isLoading} error={error} onRetry={reload}>
                <p>
                    X-Cache: <strong>{cache ?? "n/d"}</strong>
                </p>
                <ul>
                    {items.map((product) => (
                        <li key={product.id}>
                            {product.name} - {product.category} - R$ {Number(product.price).toFixed(2)} ({product.stock} em estoque){" "}
                            <button type="button" onClick={() => handleEdit(product)}>
                                Editar
                            </button>{" "}
                            <button type="button" onClick={() => handleDelete(product.id)}>
                                Excluir
                            </button>
                        </li>
                    ))}
                </ul>
                <Pagination page={page} next={next} total={total} onPrevious={goPrevious} onNext={goNext} />
            </AsyncState>
        </>
    );
};

const ProductsPage = () => (
    <Page title="Produtos">
        <ProductsCrud />
    </Page>
);

mount(<ProductsPage />);
