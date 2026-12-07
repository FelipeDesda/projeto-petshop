import ProductModel from "../Models/ProductModel.js";
import ElasticService from "./ElasticService.js";

export default class ProductService {
    static async findById(id) {
        return ProductModel.findByPk(id);
    }

    static async list(page = 1, limit = 10) {
        const offset = (page - 1) * limit;
        const { rows, count: total } = await ProductModel.findAndCountAll({
            order: [["id", "ASC"]],
            limit,
            offset
        });
        const next = rows.length === limit ? page + 1 : null;
        return { page, limit, total, next, data: rows };
    }

    static async create(data) {
        return ProductModel.create(data);
    }

    static async update(id, data) {
        await ProductModel.update(data, { where: { id } });
        return ProductService.findById(id);
    }

    static async delete(id) {
        return ProductModel.destroy({ where: { id } });
    }

    static async search(query, page = 1, limit = 10) {
        return ElasticService.search("products", query, page, limit);
    }
}
