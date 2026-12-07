import RoomModel from "../../../Models/RoomModel.js";

export default async function UpdateRoomController(request, response) {
    try {
        const { id } = request.params;
        const { name, description } = request.body;
        const room = await RoomModel.findByPk(id);
        if (!room) {
            return response.status(404).json({ error: "Room not found" });
        }
        if (name !== undefined) room.name = name;
        if (description !== undefined) room.description = description;
        await room.save();
        return response.json(room);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
