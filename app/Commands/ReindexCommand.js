import chalk from "chalk";
import { createCommand } from "../../utils/createCommand.js";
import initRelations from "../../database/relations.js";
import sequelize from "../../database/connections/sequelize.js";
import ProductModel from "../Models/ProductModel.js";
import UserModel from "../Models/UserModel.js";
import QueueService from "../Services/QueueService.js";

export default createCommand({
    name: "reindex",
    async handle() {
        initRelations();
        await sequelize.authenticate();

        const products = await ProductModel.findAll();
        for (const product of products) {
            await QueueService.dispatch("sync-elastic", {
                type: "product",
                action: "index",
                payload: product.toJSON()
            });
        }
        console.log(chalk.green(`${products.length} produtos enfileirados para reindexação.`));

        const users = await UserModel.findAll({ attributes: { exclude: ["password"] } });
        for (const user of users) {
            await QueueService.dispatch("sync-elastic", {
                type: "user",
                action: "index",
                payload: user.toJSON()
            });
        }
        console.log(chalk.green(`${users.length} usuários enfileirados para reindexação.`));

        await sequelize.close();
    }
});
