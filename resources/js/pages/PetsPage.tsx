import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { getErrorMessage, petsApi } from "../api/_clientApi";
import { AsyncState } from "../components/AsyncState";
import { Page } from "../components/Page";
import { Pagination } from "../components/Pagination";
import { mount } from "../components/mount";
import { usePaginated } from "../hooks/usePaginated";
import type { Pet } from "../types";

interface PetFormState {
    name: string;
    species: string;
    breed: string;
    birth_date: string;
}

const emptyForm: PetFormState = { name: "", species: "", breed: "", birth_date: "" };

const fetchPets = (page: number, limit: number, signal: AbortSignal) =>
    petsApi.list(page, limit, { signal });

const SPECIES_ICONS: Record<string, string> = {
    dog: "🐶", cat: "🐱", bird: "🐦", fish: "🐟", rabbit: "🐰",
};
const speciesIcon = (s: string) => SPECIES_ICONS[s.toLowerCase()] ?? "🐾";

const PetsCrud = () => {
    const { items, page, total, next, error, isLoading, goNext, goPrevious, reload } =
        usePaginated(fetchPets, 10);
    const [form, setForm] = useState<PetFormState>(emptyForm);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [actionError, setActionError] = useState<string | null>(null);

    const isEditing = editingId !== null;

    const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    };

    const handleEdit = (pet: Pet): void => {
        setEditingId(pet.id);
        setForm({ name: pet.name, species: pet.species, breed: pet.breed ?? "", birth_date: pet.birth_date ?? "" });
    };

    const handleCancel = (): void => {
        setEditingId(null);
        setForm(emptyForm);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault();
        const { name, species, breed, birth_date } = form;
        const payload = { name, species, breed: breed || null, birth_date: birth_date || null };
        setIsSaving(true);
        setActionError(null);
        try {
            if (editingId !== null) {
                await petsApi.update(editingId, payload);
            }
            if (editingId === null) {
                await petsApi.create(payload);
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
            await petsApi.remove(id);
            reload();
        } catch (err) {
            setActionError(getErrorMessage(err));
        }
    };

    return (
        <>
            <div className="card card-sm" style={{ marginBottom: "1.5rem" }}>
                <h3 style={{ marginBottom: "1rem" }}>{isEditing ? "✏️ Editar pet" : "➕ Adicionar pet"}</h3>
                <form onSubmit={handleSubmit}>
                    <div className="form-row">
                        <input name="name"    placeholder="Nome *"    value={form.name}       onChange={handleChange} required />
                        <input name="species" placeholder="Espécie *" value={form.species}    onChange={handleChange} required />
                        <input name="breed"   placeholder="Raça"      value={form.breed}      onChange={handleChange} />
                        <input name="birth_date" type="date"           value={form.birth_date} onChange={handleChange} />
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
                <ul className="item-list">
                    {items.map((pet) => (
                        <li key={pet.id} className="item-card">
                            <div className="item-card-info">
                                <span className="item-card-title">
                                    {speciesIcon(pet.species)} {pet.name}
                                </span>
                                <span className="item-card-sub">
                                    {pet.species}{pet.breed ? ` · ${pet.breed}` : ""}
                                    {pet.birth_date ? ` · nascido em ${pet.birth_date}` : ""}
                                </span>
                            </div>
                            <div className="item-card-actions">
                                <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleEdit(pet)}>
                                    Editar
                                </button>
                                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(pet.id)}>
                                    Excluir
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
                {items.length === 0 && (
                    <div className="empty-state">
                        <span className="empty-state-icon">🐾</span>
                        <span>Nenhum pet cadastrado.</span>
                    </div>
                )}
                <Pagination page={page} next={next} total={total} onPrevious={goPrevious} onNext={goNext} />
            </AsyncState>
        </>
    );
};

const PetsPage = () => (
    <Page title="Meus pets">
        <PetsCrud />
    </Page>
);

mount(<PetsPage />);
