import { useState } from "react";
import { LOGIN_PAGE, getErrorMessage, logout } from "../api/_clientApi";

interface HeaderProps {
    userName?: string;
}

const links: ReadonlyArray<{ href: string; label: string }> = [
    { href: "/users.html",    label: "Usuários" },
    { href: "/profile.html",  label: "Perfil" },
    { href: "/upload.html",   label: "Imagem" },
    { href: "/pets.html",     label: "Pets" },
    { href: "/products.html", label: "Produtos" },
    { href: "/rooms.html",    label: "Salas" },
    { href: "/search.html",   label: "Busca" },
    { href: "/chat.html",     label: "Chat" },
];

export const Header = ({ userName }: HeaderProps) => {
    const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleLogout = async (): Promise<void> => {
        setIsLoggingOut(true);
        setError(null);
        try {
            await logout();
            window.location.assign(LOGIN_PAGE);
        } catch (err) {
            setError(getErrorMessage(err));
            setIsLoggingOut(false);
        }
    };

    return (
        <header className="header">
            <span className="header-brand">🐾 PetShop</span>
            <nav className="header-nav">
                {links.map(({ href, label }) => (
                    <a key={href} href={href}>{label}</a>
                ))}
            </nav>
            {userName && <span className="header-user">{userName}</span>}
            <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleLogout}
                disabled={isLoggingOut}
            >
                {isLoggingOut ? "Saindo…" : "Sair"}
            </button>
            {error && <span role="alert" className="alert alert-error btn-sm">{error}</span>}
        </header>
    );
};
