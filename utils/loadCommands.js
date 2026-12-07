import fs from 'fs';
import path from 'path';

export async function loadCommands(dir) {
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

    const commands = [];
    for (const filePath of results) {
        const module = await import(filePath);
        const command = module.default;
        if (command && typeof command.name === 'string' && typeof command.handle === 'function') {
            commands.push(command);
        }
    }
    return commands;
}
