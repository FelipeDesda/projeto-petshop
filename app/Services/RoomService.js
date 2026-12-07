import RoomModel from "../Models/RoomModel.js";
import UserRoomModel from "../Models/UserRoomModel.js";
import ChatMessageModel from "../Models/ChatMessageModel.js";
import UserModel from "../Models/UserModel.js";

export default class RoomService {
    static async findById(id) {
        return RoomModel.findByPk(id);
    }

    static async list(page = 1, limit = 10) {
        const offset = (page - 1) * limit;
        const { rows, count: total } = await RoomModel.findAndCountAll({
            order: [["id", "ASC"]],
            limit,
            offset
        });
        const next = rows.length === limit ? page + 1 : null;
        return { page, limit, total, next, data: rows };
    }

    static async create(data) {
        return RoomModel.create(data);
    }

    static async addUser(userId, roomId) {
        const existing = await UserRoomModel.findOne({
            where: { id_user: userId, id_room: roomId }
        });
        if (existing) return existing;
        return UserRoomModel.create({ id_user: userId, id_room: roomId });
    }

    static async removeUser(userId, roomId) {
        return UserRoomModel.destroy({
            where: { id_user: userId, id_room: roomId }
        });
    }

    static async hasUser(userId, roomId) {
        const record = await UserRoomModel.findOne({
            where: { id_user: userId, id_room: roomId }
        });
        return record !== null;
    }

    static async listMessages(roomId, page = 1, limit = 20) {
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
}
