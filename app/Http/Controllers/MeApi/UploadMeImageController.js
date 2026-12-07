import path from "path";
import fs from "fs";
import UserModel from "../../../Models/UserModel.js";

export default async function UploadMeImageController(request, response) {
    try {
        if (!request.files || !request.files.image) {
            return response.status(400).json({ error: "image obrigatório!" });
        }
        const image = request.files.image;
        const storagePath = path.resolve(process.cwd(), "storage", "users");
        if (!fs.existsSync(storagePath)) {
            fs.mkdirSync(storagePath, { recursive: true });
        }
        const fileName = `${Date.now()}_${image.name}`;
        const filePath = path.join(storagePath, fileName);
        await image.mv(filePath);
        const user = await UserModel.findByPk(request.userId);
        if (!user) {
            return response.status(404).json({ error: "User not found" });
        }
        user.picture = fileName;
        await user.save();
        return response.status(200).json({ message: "Image uploaded successfully", picture: fileName });
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
