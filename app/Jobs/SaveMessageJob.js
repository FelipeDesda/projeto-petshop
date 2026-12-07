import { createJob } from "../../utils/createJob.js";
import MessageService from "../Services/MessageService.js";
export default createJob({
    name: "save-message",
    async handle({ id_room, id_user, text }) {
        await MessageService.create({ id_room, id_user, text });
    }
});
