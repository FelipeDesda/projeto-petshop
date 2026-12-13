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
        <div className="login-wrap">
            <div className="login-card">
                <div className="login-logo">
                    <div className="login-logo-icon">🐾</div>
                    <h1 className="login-title">PetShop</h1>
                    <p className="login-subtitle">
                        {isRegister ? "Crie sua conta" : "Bem-vindo de volta"}
                    </p>
                </div>

                <div className="login-tabs">
                    <button
                        type="button"
                        className={`login-tab${!isRegister ? " active" : ""}`}
                        onClick={handleShowLogin}
                    >
                        Entrar
                    </button>
                    <button
                        type="button"
                        className={`login-tab${isRegister ? " active" : ""}`}
                        onClick={handleShowRegister}
                    >
                        Cadastro
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    {isRegister && (
                        <label>
                            Nome
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Seu nome completo"
                                required
                            />
                        </label>
                    )}
                    <label>
                        E-mail
                        <input
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="seu@email.com"
                            required
                        />
                    </label>
                    <label>
                        Senha
                        <input
                            name="password"
                            type="password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="••••••••"
                            required
                        />
                    </label>
                    {isRegister && (
                        <label>
                            Telefone
                            <input
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                placeholder="(11) 99999-0000"
                            />
                        </label>
                    )}
                    <button type="submit" disabled={isLoading} style={{ width: "100%", marginTop: "0.5rem" }}>
                        {isLoading ? "Aguarde…" : isRegister ? "Criar conta" : "Entrar"}
                    </button>
                </form>

                {error && (
                    <div className="alert alert-error" role="alert" style={{ marginTop: "1rem" }}>
                        ⚠ {error}
                    </div>
                )}
                {message && (
                    <div className="alert alert-success" role="status" style={{ marginTop: "1rem" }}>
                        ✓ {message}
                    </div>
                )}
            </div>
        </div>
    );
};

mount(<LoginPage />);
