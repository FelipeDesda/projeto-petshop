import express from 'express';
import chalk from 'chalk';
import cookieParser from 'cookie-parser';
import router from './routes/router.js';
import app from "./bootstrap/app.js";
import MetricsMiddleware from './app/Http/Middlewares/MetricsMiddleware.js';

/** Inicializador */
app();

/** Iniciar roteador */
const web = express();

/** Cookie parser */
web.use(cookieParser());

/** Métricas HTTP */
web.use(MetricsMiddleware);

/** Registrar as Rotas */
web.use('/', router);

const port = process.env.NODE_WEB_PORT;
web.listen(port, () => {
    console.log(chalk.green(`Servidor node web rodando na porta ${port}`));
});
