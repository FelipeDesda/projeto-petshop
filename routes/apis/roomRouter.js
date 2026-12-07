import { Router } from "express";
import ListRoomsController from "../../app/Http/Controllers/RoomApi/ListRoomsController.js";
import GetRoomController from "../../app/Http/Controllers/RoomApi/GetRoomController.js";
import CreateRoomController from "../../app/Http/Controllers/RoomApi/CreateRoomController.js";
import UpdateRoomController from "../../app/Http/Controllers/RoomApi/UpdateRoomController.js";
import DeleteRoomController from "../../app/Http/Controllers/RoomApi/DeleteRoomController.js";
import JoinRoomController from "../../app/Http/Controllers/RoomApi/JoinRoomController.js";
import LeaveRoomController from "../../app/Http/Controllers/RoomApi/LeaveRoomController.js";
import ListMessageController from "../../app/Http/Controllers/RoomApi/ListMessageController.js";
import CreateMessageController from "../../app/Http/Controllers/RoomApi/CreateMessageController.js";
import DeleteMessageController from "../../app/Http/Controllers/RoomApi/DeleteMessageController.js";
import CheckAdminMiddleware from "../../app/Http/Middlewares/CheckAdminMiddleware.js";

export default (() => {
    const router = Router();

    // CRUD salas
    router.get("/", ListRoomsController);
    router.get("/:id", GetRoomController);
    router.post("/", CheckAdminMiddleware, CreateRoomController);
    router.put("/:id", CheckAdminMiddleware, UpdateRoomController);
    router.delete("/:id", CheckAdminMiddleware, DeleteRoomController);

    // Membership
    router.post("/:id/join", JoinRoomController);
    router.delete("/:id/join", LeaveRoomController);

    // Mensagens
    router.get("/:id/messages", ListMessageController);
    router.post("/:id/messages", CreateMessageController);
    router.delete("/:id/messages/:messageId", DeleteMessageController);

    return router;
})();
