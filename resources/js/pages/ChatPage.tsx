import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { io } from "socket.io-client";
import { listMessages, listMeRooms } from "../api/_clientApi";
import { AsyncState } from "../components/AsyncState";
import { Page } from "../components/Page";
import { mount } from "../components/mount";
import { useAxios } from "../hooks/useAxios";
import type { ChatSocket } from "../types";

const TYPING_IDLE_MS = 2000;
const HISTORY_LIMIT = 20;

interface DisplayMessage {
    key: string;
    userId: number;
    userName: string;
    text: string;
}

interface ChatRoomProps {
    roomId: number;
}

const ChatRoom = ({ roomId }: ChatRoomProps) => {
    const socketRef = useRef<ChatSocket | null>(null);
    const bottomRef = useRef<HTMLDivElement>(null);
    const typingTimerRef = useRef<number | null>(null);
    const [live, setLive] = useState<DisplayMessage[]>([]);
    const [names, setNames] = useState<Record<number, string>>({});
    const [typingIds, setTypingIds] = useState<ReadonlyArray<number>>([]);
    const [socketError, setSocketError] = useState<string | null>(null);
    const [text, setText] = useState<string>("");

    const history = useAxios(async (signal) => {
        const { page: first } = await listMessages(roomId, 1, HISTORY_LIMIT, { signal });
        const lastPage = Math.max(1, Math.ceil(first.total / HISTORY_LIMIT));
        if (lastPage === 1) return first.data;
        const { page: last } = await listMessages(roomId, lastPage, HISTORY_LIMIT, { signal });
        return last.data;
    }, [roomId]);

    const historyMessages: DisplayMessage[] = (history.data ?? []).map(
        ({ id, id_user, text: messageText, author }) => ({
            key: `h${id}`,
            userId: id_user,
            userName: author?.name ?? `Usuário ${id_user}`,
            text: messageText,
        })
    );
    const messages = [...historyMessages, ...live];

    const knownNames: Record<number, string> = { ...names };
    historyMessages.forEach(({ userId, userName }) => { knownNames[userId] = userName; });
    const typingLabel = typingIds
        .map((userId) => knownNames[userId] ?? `Usuário ${userId}`)
        .join(", ");

    useEffect(() => {
        const socket: ChatSocket = io({ withCredentials: true });
        socketRef.current = socket;

        const handleConnectError = (error: Error): void => { setSocketError(error.message); };
        const handleServerError = ({ error }: { error: string }): void => { setSocketError(error); };

        const handleMessage = ({ roomId: eventRoomId, userId, text: messageText, sent_at }: {
            roomId: number; userId: number; text: string; sent_at: string;
        }): void => {
            if (eventRoomId !== roomId) return;
            setLive((current) => [
                ...current,
                { key: `l${sent_at}-${current.length}`, userId, userName: `Usuário ${userId}`, text: messageText },
            ]);
            setTypingIds((current) => current.filter((id) => id !== userId));
        };

        const handleTyping = ({ roomId: eventRoomId, userId, typing }: {
            roomId: number; userId: number; typing: boolean;
        }): void => {
            if (eventRoomId !== roomId) return;
            setTypingIds((current) => {
                const others = current.filter((id) => id !== userId);
                return typing ? [...others, userId] : others;
            });
        };

        socket.on("connect_error", handleConnectError);
        socket.on("chat:error", handleServerError);
        socket.on("chat:message", handleMessage);
        socket.on("chat:typing", handleTyping);
        socket.emit("chat:join", { roomId });

        return () => {
            if (typingTimerRef.current !== null) window.clearTimeout(typingTimerRef.current);
            socket.disconnect();
            socketRef.current = null;
        };
    }, [roomId]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages.length]);

    useEffect(() => {
        const authors = (history.data ?? []).reduce<Record<number, string>>(
            (acc, { id_user, author }) => (author ? { ...acc, [id_user]: author.name } : acc),
            {}
        );
        setNames(authors);
    }, [history.data]);

    const handleTextChange = (event: ChangeEvent<HTMLInputElement>): void => {
        setText(event.target.value);
        socketRef.current?.emit("chat:typing", { roomId, typing: true });
        if (typingTimerRef.current !== null) window.clearTimeout(typingTimerRef.current);
        typingTimerRef.current = window.setTimeout(() => {
            socketRef.current?.emit("chat:typing", { roomId, typing: false });
        }, TYPING_IDLE_MS);
    };

    const handleSend = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        const trimmed = text.trim();
        if (!trimmed) return;
        socketRef.current?.emit("chat:message", { roomId, text: trimmed });
        socketRef.current?.emit("chat:typing", { roomId, typing: false });
        setText("");
    };

    return (
        <AsyncState isLoading={history.isLoading} error={history.error} onRetry={history.reload}>
            <div className="chat-messages">
                {messages.map(({ key, userName, text: messageText }) => (
                    <div key={key} className="chat-bubble-wrap">
                        <span className="chat-bubble-author">{userName}</span>
                        <span className="chat-bubble incoming">{messageText}</span>
                    </div>
                ))}
                {messages.length === 0 && (
                    <div className="empty-state" style={{ padding: "1.5rem" }}>
                        <span className="empty-state-icon">💬</span>
                        <span>Nenhuma mensagem ainda. Diga olá!</span>
                    </div>
                )}
                <div ref={bottomRef} />
            </div>

            <div className="chat-typing-indicator" aria-live="polite">
                {typingLabel ? `${typingLabel} está digitando…` : ""}
            </div>

            {socketError && (
                <div className="alert alert-error" role="alert" style={{ marginBottom: "0.5rem" }}>
                    ⚠ {socketError}
                </div>
            )}

            <form onSubmit={handleSend} className="chat-input-row">
                <input
                    value={text}
                    onChange={handleTextChange}
                    placeholder="Digite uma mensagem…"
                />
                <button type="submit">Enviar</button>
            </form>
        </AsyncState>
    );
};

const ChatContent = () => {
    const { data: rooms, error, isLoading, reload } = useAxios((signal) => listMeRooms({ signal }));
    const [roomId, setRoomId] = useState<number | null>(null);

    const handleRoomChange = (event: ChangeEvent<HTMLSelectElement>): void => {
        const value = Number(event.target.value);
        setRoomId(value > 0 ? value : null);
    };

    return (
        <AsyncState isLoading={isLoading} error={error} onRetry={reload}>
            <div className="chat-room-select">
                <select value={roomId ?? 0} onChange={handleRoomChange}>
                    <option value={0}>💬 Escolha uma sala…</option>
                    {(rooms ?? []).map(({ id, name }) => (
                        <option key={id} value={id}>{name}</option>
                    ))}
                </select>
                {(rooms ?? []).length === 0 && (
                    <p style={{ marginTop: "0.75rem", fontSize: "0.875rem", color: "var(--text-muted)" }}>
                        Você não participa de nenhuma sala. <a href="/rooms.html">Entre em uma em Salas.</a>
                    </p>
                )}
            </div>
            {roomId !== null && (
                <div className="chat-layout">
                    <ChatRoom key={roomId} roomId={roomId} />
                </div>
            )}
        </AsyncState>
    );
};

const ChatPage = () => (
    <Page title="Chat">
        <div className="card">
            <ChatContent />
        </div>
    </Page>
);

mount(<ChatPage />);
