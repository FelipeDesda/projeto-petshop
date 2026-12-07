import MessageService from "../../../Services/MessageService.js";
import RoomService from "../../../Services/RoomService.js";

export default async function CreateMessageController(request, response) {
    try {
        const userId = request.userId;
        const roomId = Number(request.params.id);
        const { text } = request.body;

        if (!text) {
            return response.status(400).json({ error: "text obrigatório!" });
        }

        const isMember = await RoomService.hasUser(userId, roomId);
        if (!isMember) {
            return response.status(403).json({ error: "Você não é membro desta sala" });
        }

        const message = await MessageService.create({ id_room: roomId, id_user: userId, text });
        return response.status(201).json(message);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
