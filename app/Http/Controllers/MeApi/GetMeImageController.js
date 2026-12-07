import path from "path";
import fs from "fs";
import UserModel from "../../../Models/UserModel.js";

export default async function GetMeImageController(request, response) {
    try {
        const user = await UserModel.findByPk(request.userId, {
            attributes: ["picture"]
        });
        if (!user || !user.picture) {
            return response.status(404).json({ error: "No profile image found" });
        }
        const filePath = path.resolve(process.cwd(), "storage", "users", user.picture);
        if (!fs.existsSync(filePath)) {
            return response.status(404).json({ error: "Image file not found" });
        }
        return response.sendFile(filePath);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
