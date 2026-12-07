import { createEvent } from "../../../utils/createEvent.js";
import RoomService from "../../Services/RoomService.js";
export default createEvent({
    name: "chat:join",
    async handle({ socket, notify }, data) {
        const roomId = Number(data && data.roomId);
        if (!roomId) return socket.emit("chat:error", { error: "roomId obrigatório" });
        const allowed = await RoomService.hasUser(socket.data.userId, roomId);
        if (!allowed) return socket.emit("chat:error", { error: "Usuário não pertence à sala" });
        socket.join(`room:${roomId}`);
        await notify({ type: "presence", roomId });
    }
});
