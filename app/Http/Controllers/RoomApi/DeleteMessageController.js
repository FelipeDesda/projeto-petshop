import ChatMessageModel from "../../../Models/ChatMessageModel.js";

export default async function DeleteMessageController(request, response) {
    try {
        const userId = request.userId;
        const userRole = request.userRole;
        const { messageId } = request.params;

        const message = await ChatMessageModel.findByPk(messageId);
        if (!message) {
            return response.status(404).json({ error: "Message not found" });
        }

        if (message.id_user !== userId && userRole !== "admin") {
            return response.status(403).json({ error: "Access denied" });
        }

        await message.destroy();
        return response.status(204).send();
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
