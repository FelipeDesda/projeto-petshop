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

const fetchProducts = (page: number, limit: number, signal: AbortSignal) =>
    productsApi.list(page, limit, { signal });

const ProductsCrud = () => {
    const { items, page, total, next, cache, error, isLoading, goNext, goPrevious, reload } =
        usePaginated(fetchProducts, 10);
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
            stock: String(product.stock),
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
            <div className="card card-sm" style={{ marginBottom: "1.5rem" }}>
                <h3 style={{ marginBottom: "1rem" }}>{isEditing ? "✏️ Editar produto" : "➕ Adicionar produto"}</h3>
                <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>
                    Criar, editar e excluir exigem perfil admin.
                </p>
                <form onSubmit={handleSubmit}>
                    <div className="form-row">
                        <input name="name"        placeholder="Nome *"      value={form.name}        onChange={handleChange} required />
                        <input name="category"    placeholder="Categoria *" value={form.category}    onChange={handleChange} required />
                        <input name="description" placeholder="Descrição"   value={form.description} onChange={handleChange} />
                    </div>
                    <div className="form-row" style={{ marginTop: "0.5rem" }}>
                        <input name="price" type="number" step="0.01" min="0" placeholder="Preço *" value={form.price} onChange={handleChange} required />
                        <input name="stock" type="number" min="0"             placeholder="Estoque"  value={form.stock} onChange={handleChange} required />
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
                        <button type="submit" disabled={isSaving}>
                            {isSaving ? "Salvando…" : isEditing ? "Atualizar" : "Adicionar"}
                        </button>
                        {isEditing && (
                            <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                                Cancelar
                            </button>
                        )}
                    </div>
                </form>
                {actionError && <div className="alert alert-error" role="alert" style={{ marginTop: "0.75rem" }}>⚠ {actionError}</div>}
            </div>

            <AsyncState isLoading={isLoading} error={error} onRetry={reload}>
                {cache && (
                    <div style={{ marginBottom: "1rem" }}>
                        <span className={`cache-badge ${cache === "HIT" ? "hit" : "miss"}`}>
                            X-Cache: {cache}
                        </span>
                    </div>
                )}
                <ul className="item-list">
                    {items.map((product) => (
                        <li key={product.id} className="item-card">
                            <div className="item-card-info">
                                <span className="item-card-title">🛍 {product.name}</span>
                                <span className="item-card-sub">
                                    <span className="badge badge-blue">{product.category}</span>
                                    {" · "}R$ {Number(product.price).toFixed(2)}
                                    {" · "}{product.stock} em estoque
                                </span>
                            </div>
                            <div className="item-card-actions">
                                <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleEdit(product)}>
                                    Editar
                                </button>
                                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(product.id)}>
                                    Excluir
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
                {items.length === 0 && (
                    <div className="empty-state">
                        <span className="empty-state-icon">🛒</span>
                        <span>Nenhum produto cadastrado.</span>
                    </div>
                )}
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
