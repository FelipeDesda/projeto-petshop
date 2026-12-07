import { createEvent } from "../../../utils/createEvent.js";
export default createEvent({
    name: "chat:typing",
    async handle({ socket, notify }, data) {
        const roomId = Number(data && data.roomId);
        if (!roomId) return;
        if (!socket.rooms.has(`room:${roomId}`)) return;
        await notify({ type: "typing", roomId, userId: socket.data.userId, typing: Boolean(data.typing) });
    }
});
