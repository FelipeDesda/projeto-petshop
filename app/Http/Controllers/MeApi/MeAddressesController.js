import AddressModel from "../../../Models/AddressModel.js";

export default async function MeAddressesController(request, response) {
    try {
        const userId = request.userId;
        const page = Number(request.query.page) || 1;
        const limit = Number(request.query.limit) || 10;
        const offset = (page - 1) * limit;
        const { rows, count: total } = await AddressModel.findAndCountAll({
            where: { id_user: userId },
            order: [["id", "ASC"]],
            limit,
            offset
        });
        const next = rows.length === limit ? page + 1 : null;
        return response.json({ page, limit, total, next, data: rows });
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
