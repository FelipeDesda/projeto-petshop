import { createEvent } from "../../../utils/createEvent.js";
import QueueService from "../../Services/QueueService.js";
export default createEvent({
    name: "chat:message",
    async handle({ socket, notify }, data) {
        const roomId = Number(data && data.roomId);
        const text = data && typeof data.text === "string" ? data.text.trim() : "";
        if (!roomId || !text) return socket.emit("chat:error", { error: "roomId e text obrigatórios" });
        if (!socket.rooms.has(`room:${roomId}`)) return socket.emit("chat:error", { error: "Entre na sala primeiro" });
        const userId = socket.data.userId;
        await notify({ type: "message", roomId, userId, text, sent_at: new Date().toISOString() });
        await QueueService.dispatch("save-message", { id_room: roomId, id_user: userId, text });
    }
});
