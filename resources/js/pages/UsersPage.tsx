import { usersApi } from "../api/_clientApi";
import { AsyncState } from "../components/AsyncState";
import { Page } from "../components/Page";
import { Pagination } from "../components/Pagination";
import { mount } from "../components/mount";
import { usePaginated } from "../hooks/usePaginated";

const fetchUsers = (page: number, limit: number, signal: AbortSignal) =>
    usersApi.list(page, limit, { signal });

const UsersList = () => {
    const { items, page, total, next, cache, error, isLoading, goNext, goPrevious, reload } =
        usePaginated(fetchUsers, 10);

    return (
        <AsyncState isLoading={isLoading} error={error} onRetry={reload}>
            <div style={{ marginBottom: "1rem" }}>
                {cache && (
                    <span className={`cache-badge ${cache === "HIT" ? "hit" : "miss"}`}>
                        X-Cache: {cache}
                    </span>
                )}
            </div>
            <div className="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Nome</th>
                            <th>E-mail</th>
                            <th>Perfil</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map(({ id, name, email, role }) => (
                            <tr key={id}>
                                <td><span className="badge badge-blue">{id}</span></td>
                                <td style={{ fontWeight: 500 }}>{name}</td>
                                <td style={{ color: "var(--text-secondary)" }}>{email}</td>
                                <td>
                                    <span className={`badge ${role === "admin" ? "badge-teal" : "badge-blue"}`}>
                                        {role}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {items.length === 0 && (
                <div className="empty-state">
                    <span className="empty-state-icon">👥</span>
                    <span>Nenhum usuário encontrado.</span>
                </div>
            )}
            <Pagination page={page} next={next} total={total} onPrevious={goPrevious} onNext={goNext} />
        </AsyncState>
    );
};

const UsersPage = () => (
    <Page title="Usuários">
        <div className="card">
            <UsersList />
        </div>
    </Page>
);

mount(<UsersPage />);
