import { register } from "../Middlewares/MetricsMiddleware.js";

export default async function MetricsController(req, res) {
    res.set("Content-Type", register.contentType);
    res.end(await register.metrics());
}
