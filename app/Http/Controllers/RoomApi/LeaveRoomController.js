import RoomService from "../../../Services/RoomService.js";

export default async function LeaveRoomController(request, response) {
    try {
        const userId = request.userId;
        const roomId = Number(request.params.id);
        await RoomService.removeUser(userId, roomId);
        return response.status(200).json({ message: "Left room successfully" });
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
