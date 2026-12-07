import MessageService from "../../../Services/MessageService.js";

export default async function ListMessageController(request, response) {
    try {
        const roomId = Number(request.params.id);
        const page = Number(request.query.page) || 1;
        const limit = Number(request.query.limit) || 20;
        const result = await MessageService.listByRoom(roomId, page, limit);
        return response.json(result);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
