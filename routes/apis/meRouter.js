import { Router } from "express";
import GetMeController from "../../app/Http/Controllers/MeApi/GetMeController.js";
import UpdateMeController from "../../app/Http/Controllers/MeApi/UpdateMeController.js";
import UploadMeImageController from "../../app/Http/Controllers/MeApi/UploadMeImageController.js";
import GetMeImageController from "../../app/Http/Controllers/MeApi/GetMeImageController.js";
import MeAddressesController from "../../app/Http/Controllers/MeApi/MeAddressesController.js";
import MePetsController from "../../app/Http/Controllers/MeApi/MePetsController.js";
import MeOrdersController from "../../app/Http/Controllers/MeApi/MeOrdersController.js";
import MeRoomsController from "../../app/Http/Controllers/MeApi/MeRoomsController.js";
import JoinRoomController from "../../app/Http/Controllers/RoomApi/JoinRoomController.js";
import LeaveRoomController from "../../app/Http/Controllers/RoomApi/LeaveRoomController.js";

export default (() => {
    const router = Router();

    // Perfil do usuário autenticado
    router.get("/", GetMeController);
    router.put("/", UpdateMeController);

    // Imagem de perfil
    router.post("/image", UploadMeImageController);
    router.get("/image", GetMeImageController);

    // Recursos contextuais
    router.get("/addresses", MeAddressesController);
    router.get("/pets", MePetsController);
    router.get("/orders", MeOrdersController);

    // Salas do usuário
    router.get("/rooms", MeRoomsController);
    router.post("/rooms/:id/join", JoinRoomController);
    router.delete("/rooms/:id/join", LeaveRoomController);

    return router;
})();
