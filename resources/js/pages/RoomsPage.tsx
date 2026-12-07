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
    const [all, mine] = await Promise.all([roomsApi.list(1, 20, { signal }), listMeRooms({ signal })]);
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
            const nextSelected = new Set(current);
            if (nextSelected.has(roomId)) {
                nextSelected.delete(roomId);
                return nextSelected;
            }
            nextSelected.add(roomId);
            return nextSelected;
        });
    };

    const handleSave = async (): Promise<void> => {
        const toJoin = rooms.filter(({ id }) => selected.has(id) && !memberIds.includes(id));
        const toLeave = rooms.filter(({ id }) => !selected.has(id) && memberIds.includes(id));
        setIsSaving(true);
        setError(null);
        setMessage(null);
        try {
            await Promise.all([...toJoin.map(({ id }) => joinRoom(id)), ...toLeave.map(({ id }) => leaveRoom(id))]);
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
            <ul>
                {rooms.map(({ id, name, description }) => (
                    <li key={id}>
                        <label>
                            <input type="checkbox" checked={selected.has(id)} onChange={() => toggle(id)} /> {name}
                            {description ? ` - ${description}` : ""}
                        </label>
                    </li>
                ))}
            </ul>
            {rooms.length === 0 && <p>Nenhuma sala disponível.</p>}
            <button type="button" onClick={handleSave} disabled={isSaving}>
                {isSaving ? "Salvando…" : "Salvar"}
            </button>
            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}
        </>
    );
};

const RoomsContent = () => {
    const { data, error, isLoading, reload } = useAxios(loadRooms);

    return (
        <AsyncState isLoading={isLoading} error={error} onRetry={reload}>
            {data && <RoomsForm key={data.memberIds.join(",")} rooms={data.rooms} memberIds={data.memberIds} onSaved={reload} />}
        </AsyncState>
    );
};

const RoomsPage = () => (
    <Page title="Minhas salas">
        <RoomsContent />
    </Page>
);

mount(<RoomsPage />);
