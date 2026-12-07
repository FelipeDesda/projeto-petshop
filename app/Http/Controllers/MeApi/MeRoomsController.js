import UserRoomModel from "../../../Models/UserRoomModel.js";
import RoomModel from "../../../Models/RoomModel.js";

export default async function MeRoomsController(request, response) {
    try {
        const userId = request.userId;
        const memberships = await UserRoomModel.findAll({
            where: { id_user: userId },
            include: [{ model: RoomModel, as: "room" }]
        });
        const rooms = memberships.map((m) => m.room);
        return response.json({ data: rooms });
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
