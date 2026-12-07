import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { getErrorMessage, getMe, updateMe } from "../api/_clientApi";
import { AsyncState } from "../components/AsyncState";
import { Page } from "../components/Page";
import { mount } from "../components/mount";
import { useAxios } from "../hooks/useAxios";
import type { User } from "../types";

interface ProfileFormProps {
    user: User;
}

const ProfileForm = ({ user }: ProfileFormProps) => {
    const nameInputRef = useRef<HTMLInputElement>(null);
    const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone ?? "" });
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    useEffect(() => {
        nameInputRef.current?.focus();
    }, []);

    const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault();
        setIsSaving(true);
        setError(null);
        setMessage(null);
        try {
            await updateMe({ name: form.name, email: form.email, phone: form.phone || null });
            setMessage("Perfil atualizado.");
        } catch (err) {
            setError(getErrorMessage(err));
            nameInputRef.current?.focus();
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <label>
                Nome <input ref={nameInputRef} name="name" value={form.name} onChange={handleChange} required />
            </label>
            <label>
                E-mail <input name="email" type="email" value={form.email} onChange={handleChange} required />
            </label>
            <label>
                Telefone <input name="phone" value={form.phone} onChange={handleChange} />
            </label>
            <button type="submit" disabled={isSaving}>
                {isSaving ? "Salvando…" : "Salvar"}
            </button>
            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}
        </form>
    );
};

const ProfileContent = () => {
    const { data: user, error, isLoading, reload } = useAxios((signal) => getMe({ signal }));

    return (
        <AsyncState isLoading={isLoading} error={error} onRetry={reload}>
            {user && <ProfileForm user={user} />}
        </AsyncState>
    );
};

const ProfilePage = () => (
    <Page title="Meu perfil">
        <ProfileContent />
    </Page>
);

mount(<ProfilePage />);
