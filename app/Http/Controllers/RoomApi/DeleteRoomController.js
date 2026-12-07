import RoomService from "../../../Services/RoomService.js";
export default async function DeleteRoomController(request, response) {
    try {
        const room = await RoomService.delete(request.params.id);
        if (!room) {
            return response.status(404).json({ error: "Room not found" });
        }
        return response.status(204).send();
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
