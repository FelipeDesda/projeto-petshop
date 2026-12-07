export default function LogoutController(req, res) {
    res.cookie("auth_token", "", { httpOnly: true, sameSite: "strict", path: "/", maxAge: 0 });
    return res.status(200).json({ message: "Logout realizado com sucesso" });
}
