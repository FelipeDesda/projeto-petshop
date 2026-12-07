import RoomService from "../../../Services/RoomService.js";

export default async function ListRoomsController(request, response) {
    try {
        const page = Number(request.query.page) || 1;
        const limit = Number(request.query.limit) || 10;
        const result = await RoomService.list(page, limit);
        return response.json(result);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
