import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { getErrorMessage, login, register } from "../api/_clientApi";
import { mount } from "../components/mount";

type Mode = "login" | "register";

interface FormState {
    name: string;
    email: string;
    password: string;
    phone: string;
}

const emptyForm: FormState = { name: "", email: "", password: "", phone: "" };

const LoginPage = () => {
    const [mode, setMode] = useState<Mode>("login");
    const [form, setForm] = useState<FormState>(emptyForm);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    const isRegister = mode === "register";

    const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    };

    const handleShowLogin = (): void => {
        setMode("login");
        setError(null);
    };

    const handleShowRegister = (): void => {
        setMode("register");
        setError(null);
        setMessage(null);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault();
        const { name, email, password, phone } = form;
        setIsLoading(true);
        setError(null);
        setMessage(null);
        try {
            if (isRegister) {
                await register({ name, email, password, phone: phone || null });
                setMode("login");
                setMessage("Cadastro feito. Entre com seu e-mail e senha.");
                return;
            }
            await login({ email, password });
            window.location.assign("/profile.html");
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main>
            <h1>{isRegister ? "Cadastro" : "Entrar"}</h1>
            <p>
                <button type="button" onClick={handleShowLogin} disabled={!isRegister}>Login</button>{" "}
                <button type="button" onClick={handleShowRegister} disabled={isRegister}>Cadastro</button>
            </p>
            <form onSubmit={handleSubmit}>
                {isRegister && (
                    <label>
                        Nome <input name="name" value={form.name} onChange={handleChange} required />
                    </label>
                )}
                <label>
                    E-mail <input name="email" type="email" value={form.email} onChange={handleChange} required />
                </label>
                <label>
                    Senha <input name="password" type="password" value={form.password} onChange={handleChange} required />
                </label>
                {isRegister && (
                    <label>
                        Telefone <input name="phone" value={form.phone} onChange={handleChange} />
                    </label>
                )}
                <button type="submit" disabled={isLoading}>
                    {isLoading ? "Enviando…" : isRegister ? "Cadastrar" : "Entrar"}
                </button>
            </form>
            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}
        </main>
    );
};

mount(<LoginPage />);
