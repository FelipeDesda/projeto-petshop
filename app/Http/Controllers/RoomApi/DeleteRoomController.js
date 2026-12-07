import RoomModel from "../../../Models/RoomModel.js";

export default async function DeleteRoomController(request, response) {
    try {
        const { id } = request.params;
        const room = await RoomModel.findByPk(id);
        if (!room) {
            return response.status(404).json({ error: "Room not found" });
        }
        await room.destroy();
        return response.status(204).send();
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
