import fs from 'fs';
import path from 'path';

export async function loadTools(dir) {
    if (!fs.existsSync(dir)) return [];
    const results = [];

    function walkDir(currentDir) {
        const entries = fs.readdirSync(currentDir, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(currentDir, entry.name);
            if (entry.isDirectory()) {
                walkDir(fullPath);
                continue;
            }
            if (entry.isFile() && entry.name.endsWith('.js')) {
                results.push(fullPath);
            }
        }
    }

    walkDir(dir);

    const tools = [];
    for (const filePath of results) {
        const module = await import(filePath);
        const tool = module.default;
        if (
            tool &&
            typeof tool.name === 'string' &&
            typeof tool.description === 'string' &&
            typeof tool.handle === 'function'
        ) {
            tools.push(tool);
        }
    }
    return tools;
}
