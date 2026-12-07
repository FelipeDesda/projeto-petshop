import ProductService from "../../../Services/ProductService.js";
export default async function SearchProductController(request, response) {
    try {
        const q = typeof request.query.q === "string" ? request.query.q.trim() : "";
        if (!q) {
            return response.status(400).json({ error: "q obrigatório!" });
        }
        const pageRequest = Number(request.query.page) || 1;
        const limitRequest = Number(request.query.limit) || 10;
        const page = pageRequest < 1 ? 1 : pageRequest;
        const limit = limitRequest > 20 ? 20 : (limitRequest < 1 ? 10 : limitRequest);
        const result = await ProductService.search(q, page, limit);
        return response.json(result);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
