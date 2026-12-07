import ChatMessageModel from "../Models/ChatMessageModel.js";
import UserModel from "../Models/UserModel.js";

export default class MessageService {
    static async create({ id_room, id_user, text }) {
        return ChatMessageModel.create({ id_room, id_user, text });
    }

    static async listByRoom(roomId, page = 1, limit = 20) {
        const offset = (page - 1) * limit;
        const { rows, count: total } = await ChatMessageModel.findAndCountAll({
            where: { id_room: roomId },
            include: [{ model: UserModel, as: "author", attributes: { exclude: ["password"] } }],
            order: [["id", "ASC"]],
            limit,
            offset
        });
        const next = rows.length === limit ? page + 1 : null;
        return { page, limit, total, next, data: rows };
    }
    static async listLatest(roomId, limit = 10) {
        const rows = await ChatMessageModel.findAll({
            where: { id_room: roomId },
            include: [{ model: UserModel, as: "author", attributes: { exclude: ["password"] } }],
            order: [["id", "DESC"]],
            limit
        });
        return rows.reverse();
    }
}
