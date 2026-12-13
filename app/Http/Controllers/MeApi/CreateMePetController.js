import PetModel from "../../../Models/PetModel.js";

export default async function CreateMePetController(request, response) {
    try {
        const userId = request.userId;
        const { name, species, breed, birth_date } = request.body;
        const error = [];
        if (!name) error.push("name obrigatório!");
        if (!species) error.push("species obrigatório!");
        if (error.length > 0) {
            return response.status(400).json({ error });
        }
        const pet = await PetModel.create({
            id_user: userId,
            name,
            species,
            breed: breed || null,
            birth_date: birth_date || null
        });
        return response.status(201).json(pet);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
