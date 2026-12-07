import { z } from "zod";
import { createTool } from "../../utils/createTool.js";
import RoomService from "../Services/RoomService.js";
import MessageService from "../Services/MessageService.js";
export default createTool({
    name: "ultimas_mensagens_da_sala",
    description: "Retorna as últimas mensagens de uma sala de chat, da mais antiga para a mais recente, com o nome do autor. Use quando precisar do histórico recente de uma sala cujo id já é conhecido. Não use para descobrir salas (use listar_salas) nem para buscar produtos.",
    parameters: {
        room_id: z.number().int().min(1).describe("Id da sala de chat"),
        limit: z.number().int().min(1).max(50).optional().describe("Quantidade de mensagens (1 a 50, padrão 10)")
    },
    async handle({ room_id, limit }) {
        const room = await RoomService.findById(room_id);
        if (!room) return { error: "Sala não encontrada" };
        const messages = await MessageService.listLatest(room_id, limit || 10);
        return {
            room: { id: room.id, name: room.name },
            data: messages.map((m) => ({
                id: m.id,
                text: m.text,
                created_at: m.created_at,
                author: m.author ? { id: m.author.id, name: m.author.name } : null
            }))
        };
    }
});
