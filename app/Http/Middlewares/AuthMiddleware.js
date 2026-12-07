import jwt from "jsonwebtoken";

/**
 * Middleware para autenticação via cookie (auth_token).
 *
 * Verifica o JWT no cookie httpOnly `auth_token`.
 * Em sucesso: armazena request.userId = decoded.id e chama next().
 */
export default function AuthMiddleware(request, response, next) {
    const token = request.cookies && request.cookies.auth_token;

    if (!token) {
        return response.status(401).json({ error: "Token ausente" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "petshop-dev-secret");
        request.userId = decoded.id;
        request.userRole = decoded.role;
        // backward-compat: existing middlewares read request.user.id / request.user.role
        request.user = { id: decoded.id, role: decoded.role };
        return next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return response.status(401).json({ error: "Token expirado" });
        }
        if (error.name === "JsonWebTokenError") {
            return response.status(401).json({ error: "Token inválido" });
        }
        return response.status(401).json({ error: "Token inválido" });
    }
}
