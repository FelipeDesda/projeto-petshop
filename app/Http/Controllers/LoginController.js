import UserModel from "../../Models/UserModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

/**
 * Faz login de um usuário e gera um JWT.
 *
 * Rota: POST /login
 * Body esperado (application/json ou application/x-www-form-urlencoded):
 *   - email: email do usuário
 *   - password: senha do usuário (em texto plano)
 *
 * Resposta:
 *   - Define cookie httpOnly auth_token
 *   - Retorna { token } no body
 */
export default async function LoginController(request, response) {
    try {
        const { email, password } = request.body;

        if (!email || !password) {
            return response.status(400).json({
                error: "Email and password are required"
            });
        }

        const user = await UserModel.findOne({ where: { email } });

        if (!user) {
            return response.status(401).json({
                error: "Invalid email or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return response.status(401).json({
                error: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || "petshop-dev-secret",
            { expiresIn: "24h" }
        );

        response.cookie("auth_token", token, {
            httpOnly: true,
            sameSite: "strict",
            path: "/",
            maxAge: 86400000
        });

        return response.status(200).json({ token });
    } catch (error) {
        console.error(error);
        return response.status(500).json({
            error: "Internal server error"
        });
    }
}
