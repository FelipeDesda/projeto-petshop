import { z } from "zod";
import { createTool } from "../../utils/createTool.js";
import ProductService from "../Services/ProductService.js";
export default createTool({
    name: "buscar_produto",
    description: "Busca produtos do catálogo do petshop por texto livre (nome, descrição ou categoria), tolerando erros de digitação. Use quando o usuário perguntar por um produto, ração, brinquedo ou preço. Não use para listar salas de chat ou mensagens.",
    parameters: {
        query: z.string().min(1).describe("Texto da busca, por exemplo: \"ração para cachorro\""),
        limit: z.number().int().min(1).max(20).optional().describe("Quantidade máxima de resultados (1 a 20, padrão 5)")
    },
    async handle({ query, limit }) {
        const result = await ProductService.search(query, 1, limit || 5);
        return { total: result.total, data: result.data };
    }
});
