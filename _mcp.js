import express from "express";
import path from "path";
import chalk from "chalk";
import { fileURLToPath } from "url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import app from "./bootstrap/app.js";
import { loadTools } from "./utils/loadTools.js";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app();
const tools = await loadTools(path.join(__dirname, "app/Tools"));
const port = Number(process.env.MCP_PORT) || 3010;
function buildServer() {
    const server = new McpServer({ name: "petshop-mcp", version: "1.0.0" });
    for (const tool of tools) {
        server.registerTool(
            tool.name,
            { description: tool.description, inputSchema: tool.parameters },
            async (args) => {
                try {
                    const result = await tool.handle(args);
                    return { content: [{ type: "text", text: JSON.stringify(result) }] };
                } catch (err) {
                    console.error(`[mcp] ${tool.name} error:`, err.message);
                    return { isError: true, content: [{ type: "text", text: "Erro ao executar a ferramenta" }] };
                }
            }
        );
    }
    return server;
}
const web = express();
web.use(express.json());
/** Transporte Streamable HTTP stateless: um servidor/transporte por requisição */
web.post("/mcp", async (req, res) => {
    const server = buildServer();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on("close", () => {
        transport.close();
        server.close();
    });
    try {
        await server.connect(transport);
        await transport.handleRequest(req, res, req.body);
    } catch (err) {
        console.error("[mcp] request error:", err.message);
        if (res.headersSent) return;
        res.status(500).json({ jsonrpc: "2.0", error: { code: -32603, message: "Internal server error" }, id: null });
    }
});
const methodNotAllowed = (req, res) => {
    res.status(405).json({ jsonrpc: "2.0", error: { code: -32000, message: "Method not allowed." }, id: null });
};
web.get("/mcp", methodNotAllowed);
web.delete("/mcp", methodNotAllowed);
web.listen(port, "0.0.0.0", () => {
    console.log(chalk.green(`MCP rodando na porta ${port} (${tools.length} tools)`));
});
