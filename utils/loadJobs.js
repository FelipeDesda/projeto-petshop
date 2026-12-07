import fs from 'fs';
import path from 'path';

export async function loadJobs(dir) {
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

    const jobs = [];
    for (const filePath of results) {
        const module = await import(filePath);
        const job = module.default;
        if (job && typeof job.name === 'string' && typeof job.handle === 'function') {
            jobs.push(job);
        }
    }
    return jobs;
}
