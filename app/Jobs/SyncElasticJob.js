import { createJob } from "../../utils/createJob.js";
import ElasticService from "../Services/ElasticService.js";
const INDEXES = { product: "products", user: "users" };
export default createJob({
    name: "sync-elastic",
    async handle({ type, action, payload }) {
        const indexName = INDEXES[type];
        if (!indexName) throw new Error(`SyncElasticJob: unknown type ${type}`);
        if (action === "delete") {
            await ElasticService.delete(indexName, payload.id);
            return;
        }
        if (action !== "index") throw new Error(`SyncElasticJob: unknown action ${action}`);
        const { password: _password, ...safe } = payload;
        await ElasticService.index(indexName, safe.id, safe);
    }
});
