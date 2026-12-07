import { DataTypes } from "sequelize";
import sequelize from "../../database/connections/sequelize.js";

const RoomModel = sequelize.define(
    "RoomModel",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    },
    {
        tableName: "rooms",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at"
    }
);

export default RoomModel;
