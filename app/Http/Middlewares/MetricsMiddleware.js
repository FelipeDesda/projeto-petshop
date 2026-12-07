import client from "prom-client";

const { Registry, Histogram, Counter } = client;

export const register = new Registry();

client.collectDefaultMetrics({ register });

export const httpRequestDuration = new Histogram({
    name: "http_request_duration_seconds",
    help: "Duration of HTTP requests in seconds",
    labelNames: ["method", "route", "status_code"],
    buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
    registers: [register]
});

export const cacheHitsTotal = new Counter({
    name: "cache_hits_total",
    help: "Total number of cache hits",
    registers: [register]
});

export const cacheMissesTotal = new Counter({
    name: "cache_misses_total",
    help: "Total number of cache misses",
    registers: [register]
});

export const jobsDispatchedTotal = new Counter({
    name: "jobs_dispatched_total",
    help: "Total number of jobs dispatched",
    labelNames: ["queue"],
    registers: [register]
});

export default function MetricsMiddleware(req, res, next) {
    const end = httpRequestDuration.startTimer();
    res.on("finish", () => {
        end({
            method: req.method,
            route: req.route ? req.route.path : req.path,
            status_code: res.statusCode
        });
    });
    next();
}
