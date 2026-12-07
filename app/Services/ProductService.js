import ProductModel from "../Models/ProductModel.js";
import ElasticService from "./ElasticService.js";
import CacheService from "./CacheService.js";
import QueueService from "./QueueService.js";
import { cacheHitsTotal, cacheMissesTotal } from "../Http/Middlewares/MetricsMiddleware.js";
const SEARCH_FIELDS = ["name^2", "description", "category"];
async function syncIndex(action, payload) {
    await CacheService.delPattern("products:*");
    try {
        await QueueService.dispatch("sync-elastic", { type: "product", action, payload });
    } catch (err) {
        console.error(`ProductService: failed to dispatch sync-elastic (${action}):`, err.message);
    }
}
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
        const next = offset + rows.length < total ? page + 1 : null;
        return { page, limit, total, next, data: rows };
    }
    /** Cache-aside da listagem. Retorna { hit, result }. */
    static async listCached(page = 1, limit = 10) {
        const key = `products:list:${page}:${limit}`;
        const cached = await CacheService.get(key);
        if (cached) {
            cacheHitsTotal.inc();
            return { hit: true, result: cached };
        }
        cacheMissesTotal.inc();
        const result = await ProductService.list(page, limit);
        await CacheService.set(key, result, 60);
        return { hit: false, result };
    }
    static async create(data) {
        const product = await ProductModel.create(data);
        await syncIndex("index", product.toJSON());
        return product;
    }
    static async update(id, data) {
        await ProductModel.update(data, { where: { id } });
        const product = await ProductService.findById(id);
        if (!product) return product;
        await syncIndex("index", product.toJSON());
        return product;
    }
    static async delete(id) {
        const count = await ProductModel.destroy({ where: { id } });
        if (count > 0) await syncIndex("delete", { id });
        return count;
    }
    static async search(query, page = 1, limit = 10) {
        return ElasticService.search("products", query, page, limit, SEARCH_FIELDS);
    }
}
