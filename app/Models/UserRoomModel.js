import { DataTypes } from "sequelize";
import sequelize from "../../database/connections/sequelize.js";

const UserRoomModel = sequelize.define(
    "UserRoomModel",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        id_user: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        id_room: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        joined_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        }
    },
    {
        tableName: "user_rooms",
        timestamps: false
    }
);

export default UserRoomModel;
