import RoomModel from "../Models/RoomModel.js";
import UserRoomModel from "../Models/UserRoomModel.js";
import ChatMessageModel from "../Models/ChatMessageModel.js";
import UserModel from "../Models/UserModel.js";
import CacheService from "./CacheService.js";
import { cacheHitsTotal, cacheMissesTotal } from "../Http/Middlewares/MetricsMiddleware.js";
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
    /** Cache-aside da listagem. Retorna { hit, result }. */
    static async listCached(page = 1, limit = 10) {
        const key = `rooms:list:${page}:${limit}`;
        const cached = await CacheService.get(key);
        if (cached) {
            cacheHitsTotal.inc();
            return { hit: true, result: cached };
        }
        cacheMissesTotal.inc();
        const result = await RoomService.list(page, limit);
        await CacheService.set(key, result, 60);
        return { hit: false, result };
    }
    static async create(data) {
        const room = await RoomModel.create(data);
        await CacheService.delPattern("rooms:*");
        return room;
    }
    static async update(id, data) {
        const room = await RoomModel.findByPk(id);
        if (!room) return null;
        if (data.name !== undefined) room.name = data.name;
        if (data.description !== undefined) room.description = data.description;
        await room.save();
        await CacheService.delPattern("rooms:*");
        return room;
    }
    static async delete(id) {
        const room = await RoomModel.findByPk(id);
        if (!room) return null;
        await room.destroy();
        await CacheService.delPattern("rooms:*");
        return room;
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
