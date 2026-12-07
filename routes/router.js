/**
 * Arquivo principal de rotas da aplicação.
 * Define todas as rotas da API REST e servindo de arquivos estáticos.
 */
import { Router } from 'express';
import express from 'express';
import path from 'path';
import CONSTANTS from '../bootstrap/config.js';
import ListFilesController from '../app/Http/Controllers/ListFilesController.js';
import GetFileController from '../app/Http/Controllers/GetFileController.js';
import Return404Controller from '../app/Http/Controllers/Return404Controller.js';
import userRouter from './apis/userRouter.js';
import addressRouter from './apis/addressRouter.js';
import productRouter from './apis/productRouter.js';
import petRouter from './apis/petRouter.js';
import orderRouter from './apis/orderRouter.js';
import roomRouter from './apis/roomRouter.js';
import meRouter from './apis/meRouter.js';
import fileUpload from 'express-fileupload';
import swaggerUi from 'swagger-ui-express';
import LoginController from '../app/Http/Controllers/LoginController.js';
import LogoutController from '../app/Http/Controllers/LogoutController.js';
import SearchProductController from "../app/Http/Controllers/ProductApi/SearchProductController.js";
import MetricsController from '../app/Http/Controllers/MetricsController.js';
import AuthMiddleware from '../app/Http/Middlewares/AuthMiddleware.js';
import SwaggerDoc from '../app/Http/SwaggerDoc.js';

const router = Router();

/**
 * Middleware para parsear requisições com Content-Type: application/json
 */
router.use(express.json());

/**
 * Middleware para parsear requisições com Content-Type: application/x-www-form-urlencoded
 */
router.use(express.urlencoded({ extended: true }));

/**
 * Middleware para upload de arquivos
 */
router.use(fileUpload());

/**
 * Rota para obter um arquivo específico
 * GET /arquivo?file=nome_do_arquivo
 */
router.get("/arquivo", GetFileController);

/**
 * Rota raiz que lista todos os arquivos disponíveis na pasta 'public'
 * GET /
 */
router.get('/', ListFilesController);

/**
 * Middleware para servir arquivos estáticos da pasta 'public'
 */
router.use(express.static(path.join(CONSTANTS.DIR, 'public')));

/**
 * Rota de documentação Swagger
 */
router.use('/docs', swaggerUi.serve, swaggerUi.setup(SwaggerDoc()));

/**
 * ========================================
 * ROTAS DE API REST
 * ========================================
 */

/** Login */
router.post('/login', LoginController);

/** Logout */
router.get('/logout', LogoutController);

/** Métricas Prometheus */
router.get('/metrics', MetricsController);

/** Busca de produtos (Elasticsearch) */
router.get("/search/products", AuthMiddleware, SearchProductController);
/** Router para usuários (POST /users é público para cadastro) */
router.use("/users", userRouter);

/** Router para endereços */
router.use("/addresses", AuthMiddleware, addressRouter);

/** Router para produtos */
router.use("/products", AuthMiddleware, productRouter);

/** Router para pets */
router.use("/pets", AuthMiddleware, petRouter);

/** Router para pedidos */
router.use("/orders", AuthMiddleware, orderRouter);

/** Router para salas de chat */
router.use("/rooms", AuthMiddleware, roomRouter);

/** Router contextual do usuário autenticado */
router.use("/me", AuthMiddleware, meRouter);

/**
 * Fallback 404
 */
router.use(Return404Controller);

export default router;
