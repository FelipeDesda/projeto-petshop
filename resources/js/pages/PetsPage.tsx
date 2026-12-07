import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { getErrorMessage, getMe, petsApi } from "../api/_clientApi";
import { AsyncState } from "../components/AsyncState";
import { Page } from "../components/Page";
import { Pagination } from "../components/Pagination";
import { mount } from "../components/mount";
import { useAxios } from "../hooks/useAxios";
import { usePaginated } from "../hooks/usePaginated";
import type { Pet } from "../types";

interface PetFormState {
    name: string;
    species: string;
    breed: string;
    birth_date: string;
}

const emptyForm: PetFormState = { name: "", species: "", breed: "", birth_date: "" };

const fetchPets = (page: number, limit: number, signal: AbortSignal) => petsApi.list(page, limit, { signal });

const PetsCrud = () => {
    const { items, page, total, next, error, isLoading, goNext, goPrevious, reload } = usePaginated(fetchPets, 10);
    const { data: me } = useAxios((signal) => getMe({ signal }));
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
        if (!me) return;
        const { name, species, breed, birth_date } = form;
        const payload = { name, species, breed: breed || null, birth_date: birth_date || null };
        setIsSaving(true);
        setActionError(null);
        try {
            if (editingId !== null) {
                await petsApi.update(editingId, payload);
            }
            if (editingId === null) {
                await petsApi.create({ ...payload, id_user: me.id });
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
            <form onSubmit={handleSubmit}>
                <input name="name" placeholder="Nome" value={form.name} onChange={handleChange} required />
                <input name="species" placeholder="Espécie" value={form.species} onChange={handleChange} required />
                <input name="breed" placeholder="Raça" value={form.breed} onChange={handleChange} />
                <input name="birth_date" type="date" value={form.birth_date} onChange={handleChange} />
                <button type="submit" disabled={isSaving || !me}>
                    {isEditing ? "Atualizar" : "Adicionar"}
                </button>
                {isEditing && (
                    <button type="button" onClick={handleCancel}>
                        Cancelar
                    </button>
                )}
            </form>
            {actionError && <p role="alert">{actionError}</p>}
            <AsyncState isLoading={isLoading} error={error} onRetry={reload}>
                <ul>
                    {items.map((pet) => (
                        <li key={pet.id}>
                            {pet.name} ({pet.species}
                            {pet.breed ? `, ${pet.breed}` : ""}){" "}
                            <button type="button" onClick={() => handleEdit(pet)}>
                                Editar
                            </button>{" "}
                            <button type="button" onClick={() => handleDelete(pet.id)}>
                                Excluir
                            </button>
                        </li>
                    ))}
                </ul>
                {items.length === 0 && <p>Nenhum pet cadastrado.</p>}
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
