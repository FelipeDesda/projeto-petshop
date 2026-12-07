import RoomService from "../../../Services/RoomService.js";

export default async function GetRoomController(request, response) {
    try {
        const { id } = request.params;
        const room = await RoomService.findById(id);
        if (!room) {
            return response.status(404).json({ error: "Room not found" });
        }
        return response.json(room);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
