import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { parseCookie } from "cookie";
import chalk from "chalk";
import path from "path";
import { randomUUID } from "crypto";
import { fileURLToPath } from "url";
import app from "./bootstrap/app.js";
import { loadEvents } from "./utils/loadEvents.js";
import QueueService from "./app/Services/QueueService.js";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
/** Inicializador */
app();
const exchangeArg = process.argv.find((arg) => arg.startsWith("--exchange="));
const exchange = exchangeArg ? exchangeArg.split("=")[1] : "notifications";
const port = Number(process.env.WEBSOCKET_PORT) || 3001;
const serverId = randomUUID();
const io = new Server(port);
/** Presença: usuários online por sala em cada servidor (serverId -> userIds) */
const remotePresence = new Map();
/** Autenticação: JWT do cookie auth_token */
io.use((socket, next) => {
    const cookies = parseCookie(socket.handshake.headers.cookie || "");
    const token = cookies.auth_token;
    if (!token) return next(new Error("Token ausente"));
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "petshop-dev-secret");
        socket.data.userId = decoded.id;
        return next();
    } catch {
        return next(new Error("Token inválido"));
    }
});
async function localOnline(roomId) {
    const sockets = await io.in(`room:${roomId}`).fetchSockets();
    return [...new Set(sockets.map((s) => s.data.userId))];
}
/** Publica no exchange fanout; presença é enriquecida com a lista local deste servidor */
async function notify(payload) {
    if (payload.type !== "presence") return QueueService.publish(exchange, payload);
    const userIds = await localOnline(payload.roomId);
    return QueueService.publish(exchange, { ...payload, serverId, userIds, reply: payload.reply !== false });
}
async function deliverPresence(payload) {
    const byServer = remotePresence.get(payload.roomId) || new Map();
    byServer.set(payload.serverId, payload.userIds);
    remotePresence.set(payload.roomId, byServer);
    if (payload.serverId !== serverId && payload.reply) {
        await notify({ type: "presence", roomId: payload.roomId, reply: false });
    }
    const users = [...new Set([...byServer.values()].flat())];
    io.to(`room:${payload.roomId}`).emit("chat:online", { roomId: payload.roomId, users });
}
/** Entrega local das mensagens vindas da fila dinâmica do exchange */
async function deliver(payload) {
    if (payload.type === "presence") return deliverPresence(payload);
    const eventName = payload.type === "message" ? "chat:message" : "chat:typing";
    const sockets = await io.in(`room:${payload.roomId}`).fetchSockets();
    for (const s of sockets) {
        if (payload.type === "typing" && s.data.userId === payload.userId) continue;
        s.emit(eventName, payload);
    }
}
const events = await loadEvents(path.join(__dirname, "app/Events"));
io.on("connection", (socket) => {
    for (const event of events) {
        socket.on(event.name, async (data) => {
            try {
                await event.handle({ socket, notify }, data);
            } catch (err) {
                console.error(`[ws] ${event.name} error:`, err.message);
                socket.emit("chat:error", { error: "Internal server error" });
            }
        });
    }
    socket.on("disconnecting", () => {
        const roomIds = [...socket.rooms].filter((r) => r.startsWith("room:")).map((r) => Number(r.slice(5)));
        setImmediate(() => {
            for (const roomId of roomIds) {
                notify({ type: "presence", roomId, reply: false }).catch((err) => console.error("[ws] presence error:", err.message));
            }
        });
    });
});
await QueueService.subscribe(exchange, (payload) => {
    deliver(payload).catch((err) => console.error("[ws] deliver error:", err.message));
});
console.log(chalk.green(`WebSocket rodando na porta ${port} (exchange=${exchange})`));
