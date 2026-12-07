import amqplib from "amqplib";
import { jobsDispatchedTotal } from "../Http/Middlewares/MetricsMiddleware.js";
// Mutable connection state encapsulated in a closure (B3: no module-level let)
const state = { connection: null, channel: null };
async function getChannel() {
    if (state.channel) return state.channel;
    try {
        state.connection = await amqplib.connect(process.env.RABBITMQ_URL || "amqp://localhost");
        state.channel = await state.connection.createChannel();
        return state.channel;
    } catch (err) {
        state.connection = null;
        state.channel = null;
        throw new Error(`QueueService: failed to connect to RabbitMQ — ${err.message}`);
    }
}
export default class QueueService {
    static async dispatch(queue, payload) {
        try {
            const ch = await getChannel();
            await ch.assertQueue(queue, { durable: true });
            ch.sendToQueue(queue, Buffer.from(JSON.stringify(payload)), {
                persistent: true
            });
            jobsDispatchedTotal.inc({ queue });
        } catch (err) {
            // Reset channel so the next call retries the connection
            state.channel = null;
            console.error(`QueueService.dispatch error (queue=${queue}):`, err.message);
            throw err;
        }
    }
    /** Consome uma fila durável; ack em sucesso, nack sem requeue em erro. */
    static async consume(queue, handler) {
        const ch = await getChannel();
        await ch.assertQueue(queue, { durable: true });
        await ch.prefetch(1);
        await ch.consume(queue, async (msg) => {
            if (!msg) return;
            try {
                await handler(JSON.parse(msg.content.toString()));
                ch.ack(msg);
            } catch (err) {
                console.error(`QueueService.consume error (queue=${queue}):`, err.message);
                ch.nack(msg, false, false);
            }
        });
    }
    /** Publica em um exchange fanout. */
    static async publish(exchange, payload) {
        const ch = await getChannel();
        await ch.assertExchange(exchange, "fanout", { durable: false });
        ch.publish(exchange, "", Buffer.from(JSON.stringify(payload)));
    }
    /** Cria fila dinâmica exclusiva ligada ao exchange fanout e entrega cada mensagem ao handler. */
    static async subscribe(exchange, handler) {
        const ch = await getChannel();
        await ch.assertExchange(exchange, "fanout", { durable: false });
        const { queue } = await ch.assertQueue("", { exclusive: true });
        await ch.bindQueue(queue, exchange, "");
        await ch.consume(queue, (msg) => {
            if (!msg) return;
            handler(JSON.parse(msg.content.toString()));
            ch.ack(msg);
        });
    }
}
