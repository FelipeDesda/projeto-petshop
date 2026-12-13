import path from "path";

const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif", ".webp"];

/**
 * Valida o arquivo de imagem enviado em POST /me/image.
 * Não recebe :id na URL — o usuário vem do cookie (request.userId).
 */
export default function VerifyMeImageMiddleware(request, response, next) {
    if (!request.files || !request.files.image) {
        return response.status(400).json({ error: "image obrigatório!" });
    }

    const image = request.files.image;

    if (Array.isArray(image)) {
        return response.status(400).json({ error: "Envie apenas um arquivo." });
    }

    const ext = path.extname(image.name).toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(ext)) {
        return response.status(400).json({
            error: `Extensão inválida. Permitidas: ${ALLOWED_EXTENSIONS.join(", ")}`
        });
    }

    return next();
}
