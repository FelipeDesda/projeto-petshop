import { z } from "zod";
import { createTool } from "../../utils/createTool.js";
import RoomService from "../Services/RoomService.js";
export default createTool({
    name: "listar_salas",
    description: "Lista as salas de chat disponíveis (id, nome e descrição). Use para descobrir o id de uma sala antes de consultar suas mensagens. Não use para buscar produtos nem para ler mensagens.",
    parameters: {
        page: z.number().int().min(1).optional().describe("Página da listagem (padrão 1)"),
        limit: z.number().int().min(1).max(20).optional().describe("Salas por página (1 a 20, padrão 10)")
    },
    async handle({ page, limit }) {
        const result = await RoomService.list(page || 1, limit || 10);
        return {
            page: result.page,
            limit: result.limit,
            total: result.total,
            next: result.next,
            data: result.data.map((r) => ({ id: r.id, name: r.name, description: r.description }))
        };
    }
});
