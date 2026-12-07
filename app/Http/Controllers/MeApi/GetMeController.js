import UserService from "../../../Services/UserService.js";

export default async function GetMeController(request, response) {
    try {
        const user = await UserService.findById(request.userId);
        if (!user) {
            return response.status(404).json({ error: "User not found" });
        }
        return response.json(user);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
