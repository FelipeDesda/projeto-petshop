import chalk from "chalk";
import bcrypt from "bcrypt";
import { createCommand } from "../../utils/createCommand.js";
import initRelations from "../../database/relations.js";
import sequelize from "../../database/connections/sequelize.js";
import UserModel from "../Models/UserModel.js";
import AddressModel from "../Models/AddressModel.js";
import PetModel from "../Models/PetModel.js";
import ProductModel from "../Models/ProductModel.js";
import OrderModel from "../Models/OrderModel.js";
import OrderItemModel from "../Models/OrderItemModel.js";
import RoomModel from "../Models/RoomModel.js";
import UserRoomModel from "../Models/UserRoomModel.js";

export default createCommand({
    name: "seed",
    async handle() {
        initRelations();
        await sequelize.authenticate();

        const hashedPassword = await bcrypt.hash("senha123", 10);

        // Usuários
        const users = [];
        for (let i = 1; i <= 3; i++) {
            const [user] = await UserModel.findOrCreate({
                where: { email: `user${i}@seed.com` },
                defaults: {
                    name: `Usuário Seed ${i}`,
                    email: `user${i}@seed.com`,
                    password: hashedPassword,
                    phone: `1199999000${i}`,
                    role: "user"
                }
            });
            users.push(user);
        }

        // Endereços e pets por usuário
        for (const user of users) {
            for (let j = 1; j <= 2; j++) {
                await AddressModel.findOrCreate({
                    where: { id_user: user.id, street: `Rua Seed ${j}` },
                    defaults: {
                        id_user: user.id,
                        street: `Rua Seed ${j}`,
                        city: "Cidade Seed",
                        state: "SP",
                        zip: `1300000${j}`,
                        number: `${j * 10}`
                    }
                });
                await PetModel.findOrCreate({
                    where: { id_user: user.id, name: `Pet ${j}` },
                    defaults: {
                        id_user: user.id,
                        name: `Pet ${j}`,
                        species: j % 2 === 0 ? "cat" : "dog",
                        breed: "SRD",
                        age: j
                    }
                });
            }
        }

        // Produtos
        const products = [];
        const categories = ["Alimentação", "Higiene", "Brinquedo", "Acessório", "Saúde"];
        for (let i = 1; i <= 5; i++) {
            const [product] = await ProductModel.findOrCreate({
                where: { name: `Produto Seed ${i}` },
                defaults: {
                    name: `Produto Seed ${i}`,
                    description: `Descrição do produto seed ${i}`,
                    category: categories[i - 1],
                    price: 10 * i,
                    stock: 100
                }
            });
            products.push(product);
        }

        // Pedidos e itens
        for (const user of users) {
            const [order] = await OrderModel.findOrCreate({
                where: { id_user: user.id },
                defaults: { id_user: user.id, status: "pending", total: 50 }
            });
            await OrderItemModel.findOrCreate({
                where: { id_order: order.id, id_product: products[0].id },
                defaults: {
                    id_order: order.id,
                    id_product: products[0].id,
                    quantity: 1,
                    unit_price: products[0].price
                }
            });
        }

        // Salas
        const rooms = [];
        for (let i = 1; i <= 3; i++) {
            const [room] = await RoomModel.findOrCreate({
                where: { name: `Sala Seed ${i}` },
                defaults: { name: `Sala Seed ${i}`, description: `Sala de seed número ${i}` }
            });
            rooms.push(room);
        }

        // Memberships
        for (const user of users) {
            for (const room of rooms) {
                await UserRoomModel.findOrCreate({
                    where: { id_user: user.id, id_room: room.id },
                    defaults: { id_user: user.id, id_room: room.id }
                });
            }
        }

        console.log(chalk.green("Seed executado com sucesso."));
        await sequelize.close();
    }
});
