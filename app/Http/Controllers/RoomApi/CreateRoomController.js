import RoomService from "../../../Services/RoomService.js";

export default async function CreateRoomController(request, response) {
    try {
        const { name, description } = request.body;
        const errors = [];
        if (!name) errors.push("name obrigatório!");
        if (errors.length > 0) {
            return response.status(400).json({ error: errors });
        }
        const room = await RoomService.create({ name, description: description || null });
        return response.status(201).json(room);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
