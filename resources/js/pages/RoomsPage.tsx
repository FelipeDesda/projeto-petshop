import { useState } from "react";
import { getErrorMessage, joinRoom, leaveRoom, listMeRooms, roomsApi } from "../api/_clientApi";
import { AsyncState } from "../components/AsyncState";
import { Page } from "../components/Page";
import { mount } from "../components/mount";
import { useAxios } from "../hooks/useAxios";
import type { Room } from "../types";

interface RoomsData {
    rooms: Room[];
    memberIds: number[];
}

const loadRooms = async (signal: AbortSignal): Promise<RoomsData> => {
    const [all, mine] = await Promise.all([
        roomsApi.list(1, 20, { signal }),
        listMeRooms({ signal }),
    ]);
    return { rooms: all.page.data, memberIds: mine.map(({ id }) => id) };
};

interface RoomsFormProps {
    rooms: Room[];
    memberIds: number[];
    onSaved: () => void;
}

const RoomsForm = ({ rooms, memberIds, onSaved }: RoomsFormProps) => {
    const [selected, setSelected] = useState<ReadonlySet<number>>(new Set(memberIds));
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    const toggle = (roomId: number): void => {
        setSelected((current) => {
            const next = new Set(current);
            if (next.has(roomId)) {
                next.delete(roomId);
                return next;
            }
            next.add(roomId);
            return next;
        });
    };

    const handleSave = async (): Promise<void> => {
        const toJoin  = rooms.filter(({ id }) =>  selected.has(id) && !memberIds.includes(id));
        const toLeave = rooms.filter(({ id }) => !selected.has(id) &&  memberIds.includes(id));
        setIsSaving(true);
        setError(null);
        setMessage(null);
        try {
            await Promise.all([
                ...toJoin.map(({ id }) => joinRoom(id)),
                ...toLeave.map(({ id }) => leaveRoom(id)),
            ]);
            setMessage("Salas atualizadas.");
            onSaved();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <>
            <ul className="check-list">
                {rooms.map(({ id, name, description }) => (
                    <li key={id} className="check-item" onClick={() => toggle(id)}>
                        <input
                            type="checkbox"
                            checked={selected.has(id)}
                            onChange={() => toggle(id)}
                            onClick={(e) => e.stopPropagation()}
                        />
                        <div>
                            <div className="check-item-label">💬 {name}</div>
                            {description && <div className="check-item-desc">{description}</div>}
                        </div>
                        {memberIds.includes(id) && (
                            <span className="badge badge-teal" style={{ marginLeft: "auto" }}>Membro</span>
                        )}
                    </li>
                ))}
            </ul>
            {rooms.length === 0 && (
                <div className="empty-state">
                    <span className="empty-state-icon">💬</span>
                    <span>Nenhuma sala disponível.</span>
                </div>
            )}
            <div style={{ marginTop: "1.25rem", display: "flex", gap: "0.75rem", alignItems: "center" }}>
                <button type="button" onClick={handleSave} disabled={isSaving}>
                    {isSaving ? "Salvando…" : "Salvar seleção"}
                </button>
            </div>
            {error   && <div className="alert alert-error"   role="alert"  style={{ marginTop: "0.75rem" }}>⚠ {error}</div>}
            {message && <div className="alert alert-success" role="status" style={{ marginTop: "0.75rem" }}>✓ {message}</div>}
        </>
    );
};

const RoomsContent = () => {
    const { data, error, isLoading, reload } = useAxios(loadRooms);
    return (
        <AsyncState isLoading={isLoading} error={error} onRetry={reload}>
            {data && (
                <RoomsForm
                    key={data.memberIds.join(",")}
                    rooms={data.rooms}
                    memberIds={data.memberIds}
                    onSaved={reload}
                />
            )}
        </AsyncState>
    );
};

const RoomsPage = () => (
    <Page title="Minhas salas">
        <div className="card">
            <RoomsContent />
        </div>
    </Page>
);

mount(<RoomsPage />);
