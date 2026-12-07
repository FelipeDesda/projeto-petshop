import { usersApi } from "../api/_clientApi";
import { AsyncState } from "../components/AsyncState";
import { Page } from "../components/Page";
import { Pagination } from "../components/Pagination";
import { mount } from "../components/mount";
import { usePaginated } from "../hooks/usePaginated";

const fetchUsers = (page: number, limit: number, signal: AbortSignal) => usersApi.list(page, limit, { signal });

const UsersList = () => {
    const { items, page, total, next, cache, error, isLoading, goNext, goPrevious, reload } = usePaginated(fetchUsers, 10);

    return (
        <AsyncState isLoading={isLoading} error={error} onRetry={reload}>
            <p>
                X-Cache: <strong>{cache ?? "n/d"}</strong>
            </p>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nome</th>
                        <th>E-mail</th>
                        <th>Perfil</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map(({ id, name, email, role }) => (
                        <tr key={id}>
                            <td>{id}</td>
                            <td>{name}</td>
                            <td>{email}</td>
                            <td>{role}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <Pagination page={page} next={next} total={total} onPrevious={goPrevious} onNext={goNext} />
        </AsyncState>
    );
};

const UsersPage = () => (
    <Page title="Usuários">
        <UsersList />
    </Page>
);

mount(<UsersPage />);
