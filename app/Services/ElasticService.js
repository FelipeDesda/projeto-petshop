import { Client } from "@elastic/elasticsearch";
const client = new Client({
    node: process.env.ELASTICSEARCH_URL || "http://localhost:9200"
});
export default class ElasticService {
    static async index(indexName, id, body) {
        return client.index({
            index: indexName,
            id: String(id),
            document: body
        });
    }
    static async delete(indexName, id) {
        return client.delete({
            index: indexName,
            id: String(id)
        });
    }
    static async search(indexName, query, page = 1, limit = 10, fields = ["*"]) {
        const from = (page - 1) * limit;
        const result = await client.search({
            index: indexName,
            ignore_unavailable: true,
            from,
            size: limit,
            query: {
                multi_match: {
                    query,
                    fields,
                    fuzziness: "AUTO",
                    lenient: true
                }
            }
        });
        const hits = result.hits.hits.map((h) => h._source);
        const total = typeof result.hits.total === "object"
            ? result.hits.total.value
            : result.hits.total;
        const next = from + hits.length < total ? page + 1 : null;
        return { page, limit, total, next, data: hits };
    }
}
