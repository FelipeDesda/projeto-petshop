import { DataTypes } from "sequelize";
import sequelize from "../../database/connections/sequelize.js";

const ChatMessageModel = sequelize.define(
    "ChatMessageModel",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        id_room: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        id_user: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        text: {
            type: DataTypes.TEXT,
            allowNull: false
        }
    },
    {
        tableName: "chat_messages",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at"
    }
);

export default ChatMessageModel;
