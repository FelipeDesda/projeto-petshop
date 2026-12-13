import PetModel from "../../../Models/PetModel.js";

export default async function UpdateMePetController(request, response) {
    try {
        const userId = request.userId;
        const petId = Number(request.params.id);
        const pet = await PetModel.findOne({ where: { id: petId, id_user: userId } });
        if (!pet) {
            return response.status(404).json({ error: "Pet not found" });
        }
        const { name, species, breed, birth_date } = request.body;
        if (name !== undefined) pet.name = name;
        if (species !== undefined) pet.species = species;
        if (breed !== undefined) pet.breed = breed || null;
        if (birth_date !== undefined) pet.birth_date = birth_date || null;
        await pet.save();
        return response.json(pet);
    } catch (error) {
        console.error(error);
        return response.status(500).json({ error: "Internal server error" });
    }
}
