import UserModel from "../Models/UserModel.js";

export default class UserService {
    static async findById(id) {
        const user = await UserModel.findByPk(id, {
            attributes: { exclude: ["password"] }
        });
        return user;
    }

    static async findByEmail(email) {
        const user = await UserModel.findOne({
            where: { email },
            attributes: { exclude: ["password"] }
        });
        return user;
    }

    static async update(id, data) {
        const { password, ...safeData } = data;
        await UserModel.update(safeData, { where: { id } });
        return UserService.findById(id);
    }

    static async create(data) {
        const user = await UserModel.create(data);
        const { password: _, ...safe } = user.toJSON();
        return safe;
    }

    static async list(page = 1, limit = 10) {
        const offset = (page - 1) * limit;
        const { rows, count: total } = await UserModel.findAndCountAll({
            attributes: { exclude: ["password"] },
            order: [["id", "ASC"]],
            limit,
            offset
        });
        const next = rows.length === limit ? page + 1 : null;
        return { page, limit, total, next, data: rows };
    }
}
