import chalk from "chalk";
import bcrypt from "bcrypt";
import { createCommand } from "../../utils/createCommand.js";
import initRelations from "../../database/relations.js";
import sequelize from "../../database/connections/sequelize.js";
import UserModel from "../Models/UserModel.js";

export default createCommand({
    name: "migrate",
    async handle() {
        initRelations();

        for (let attempt = 1; attempt <= 20; attempt++) {
            try {
                await sequelize.authenticate();
                break;
            } catch (error) {
                if (attempt === 20) throw error;
                console.log(chalk.yellow(`Aguardando PostgreSQL... tentativa ${attempt}/20`));
                await new Promise((resolve) => setTimeout(resolve, 1500));
            }
        }

        await sequelize.sync({ alter: true });

        const adminEmail = process.env.ADMIN_EMAIL || "admin@petshop.local";
        const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

        const [admin, created] = await UserModel.findOrCreate({
            where: { email: adminEmail },
            defaults: {
                name: "Administrador PetShop",
                email: adminEmail,
                password: await bcrypt.hash(adminPassword, 10),
                phone: "00000000000",
                role: "admin"
            }
        });

        if (!created && !admin.password) {
            admin.password = await bcrypt.hash(adminPassword, 10);
            admin.role = "admin";
            await admin.save();
        }

        if (!created && admin.role !== "admin") {
            admin.role = "admin";
            await admin.save();
        }

        console.log(chalk.green("Migrations executadas com sucesso."));
        console.log(chalk.blue(`Usuário inicial: ${adminEmail}`));

        await sequelize.close();
    }
});
