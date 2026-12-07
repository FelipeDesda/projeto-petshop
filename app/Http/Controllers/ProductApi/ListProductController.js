import ProductService from "../../../Services/ProductService.js";
export default async function ListProductController(request, response) {
    try {
        const pageRequest = Number(request.query.page) || 1;
        const limitRequest = Number(request.query.limit) || 10;
        const page = pageRequest < 1 ? 1 : pageRequest;
        const limit = limitRequest > 20 ? 20 : (limitRequest < 1 ? 10 : limitRequest);
        const { hit, result } = await ProductService.listCached(page, limit);
        response.set("X-Cache", hit ? "HIT" : "MISS");
        return response.json(result);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
