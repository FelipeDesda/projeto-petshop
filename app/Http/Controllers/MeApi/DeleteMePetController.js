import PetModel from "../../../Models/PetModel.js";

export default async function DeleteMePetController(request, response) {
    try {
        const userId = request.userId;
        const petId = Number(request.params.id);
        const count = await PetModel.destroy({ where: { id: petId, id_user: userId } });
        if (count === 0) {
            return response.status(404).json({ error: "Pet not found" });
        }
        return response.status(204).send();
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
