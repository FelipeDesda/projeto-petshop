import { loadCommands } from './utils/loadCommands.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config({ quiet: true });

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const commandName = process.argv[2];

if (!commandName) {
    console.log('Uso: node _command.js <nome-do-comando>');
    process.exit(1);
}

const commands = await loadCommands(path.join(__dirname, 'app/Commands'));
const command = commands.find(c => c.name === commandName);

if (!command) {
    console.error(`Comando '${commandName}' não encontrado.`);
    process.exit(1);
}

try {
    await command.handle();
    process.exit(0);
} catch (err) {
    console.error(err);
    process.exit(1);
}
