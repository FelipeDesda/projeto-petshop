import RoomService from "../../../Services/RoomService.js";

export default async function JoinRoomController(request, response) {
    try {
        const userId = request.userId;
        const roomId = Number(request.params.id);
        const room = await RoomService.findById(roomId);
        if (!room) {
            return response.status(404).json({ error: "Room not found" });
        }
        const membership = await RoomService.addUser(userId, roomId);
        return response.status(200).json(membership);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
