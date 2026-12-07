import path from "path";
import chalk from "chalk";
import { fileURLToPath } from "url";
import app from "./bootstrap/app.js";
import { loadJobs } from "./utils/loadJobs.js";
import QueueService from "./app/Services/QueueService.js";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app();
const queueArg = process.argv.find((arg) => arg.startsWith("--queue="));
const queue = queueArg ? queueArg.split("=")[1] : "";
if (!queue) {
    console.error("Uso: node _worker.js --queue=<fila>");
    process.exit(1);
}
const jobs = await loadJobs(path.join(__dirname, "app/Jobs"));
const job = jobs.find((j) => j.name === queue);
if (!job) {
    console.error(`Job para a fila '${queue}' não encontrado.`);
    process.exit(1);
}
await QueueService.consume(queue, async (payload) => {
    console.log(chalk.blue(`[worker:${queue}] processando`), JSON.stringify(payload));
    await job.handle(payload);
    console.log(chalk.green(`[worker:${queue}] concluído`));
});
console.log(chalk.green(`Worker consumindo a fila ${queue}`));
