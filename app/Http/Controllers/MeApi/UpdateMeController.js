import UserModel from "../../../Models/UserModel.js";
import bcrypt from "bcrypt";

export default async function UpdateMeController(request, response) {
    try {
        const { name, email, phone, password } = request.body;
        const user = await UserModel.findByPk(request.userId);
        if (!user) {
            return response.status(404).json({ error: "User not found" });
        }
        if (name !== undefined) user.name = name;
        if (email !== undefined) user.email = email;
        if (phone !== undefined) user.phone = phone;
        if (password) user.password = await bcrypt.hash(password, 10);
        await user.save();
        const { password: _, ...safe } = user.toJSON();
        return response.json(safe);
    } catch (error) {
        console.error(error);
        if (error.name === "SequelizeUniqueConstraintError") {
            return response.status(409).json({ error: "Email already exists" });
        }
        return response.status(500).json({ error: "Internal server error" });
    }
}
