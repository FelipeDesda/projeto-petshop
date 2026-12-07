import AddressModel from "../app/Models/AddressModel.js";
import UserModel from "../app/Models/UserModel.js";
import ProductModel from "../app/Models/ProductModel.js";
import PetModel from "../app/Models/PetModel.js";
import OrderModel from "../app/Models/OrderModel.js";
import OrderItemModel from "../app/Models/OrderItemModel.js";
import RoomModel from "../app/Models/RoomModel.js";
import UserRoomModel from "../app/Models/UserRoomModel.js";
import ChatMessageModel from "../app/Models/ChatMessageModel.js";

export default function initRelations() {
    UserModel.hasMany(AddressModel, {
        foreignKey: "id_user",
        as: "addresses"
    });

    AddressModel.belongsTo(UserModel, {
        foreignKey: "id_user",
        as: "user"
    });

    UserModel.hasMany(PetModel, {
        foreignKey: "id_user",
        as: "pets"
    });

    PetModel.belongsTo(UserModel, {
        foreignKey: "id_user",
        as: "owner"
    });

    UserModel.hasMany(OrderModel, {
        foreignKey: "id_user",
        as: "orders"
    });

    OrderModel.belongsTo(UserModel, {
        foreignKey: "id_user",
        as: "customer"
    });

    OrderModel.hasMany(OrderItemModel, {
        foreignKey: "id_order",
        as: "items",
        onDelete: "CASCADE"
    });

    OrderItemModel.belongsTo(OrderModel, {
        foreignKey: "id_order",
        as: "order"
    });

    ProductModel.hasMany(OrderItemModel, {
        foreignKey: "id_product",
        as: "orderItems"
    });

    OrderItemModel.belongsTo(ProductModel, {
        foreignKey: "id_product",
        as: "product"
    });

    UserModel.belongsToMany(RoomModel, {
        through: UserRoomModel,
        foreignKey: "id_user",
        as: "rooms"
    });
    RoomModel.belongsToMany(UserModel, {
        through: UserRoomModel,
        foreignKey: "id_room",
        as: "members"
    });
    RoomModel.hasMany(ChatMessageModel, {
        foreignKey: "id_room",
        as: "messages"
    });
    ChatMessageModel.belongsTo(RoomModel, {
        foreignKey: "id_room",
        as: "room"
    });
    UserModel.hasMany(ChatMessageModel, {
        foreignKey: "id_user",
        as: "chatMessages"
    });
    ChatMessageModel.belongsTo(UserModel, {
        foreignKey: "id_user",
        as: "author"
    });
    UserRoomModel.belongsTo(RoomModel, {
        foreignKey: "id_room",
        as: "room"
    });
    UserRoomModel.belongsTo(UserModel, {
        foreignKey: "id_user",
        as: "user"
    });
}
