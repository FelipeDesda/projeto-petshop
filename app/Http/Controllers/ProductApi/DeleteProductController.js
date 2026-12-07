import ProductService from "../../../Services/ProductService.js";
export default async function DeleteProductController(request, response) {
    try {
        const count = await ProductService.delete(request.params.id);
        if (!count) {
            return response.status(404).json({ error: "Product not found" });
        }
        return response.status(204).send();
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
