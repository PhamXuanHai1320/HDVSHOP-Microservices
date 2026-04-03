const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/database");

const handleError = (error, res, statusCode = 500) => {
    console.error("Error:", {
        message: error.message,
        code: error.code,
        timestamp: new Date().toISOString()
    });

    const errorMessage = error.code === "23505" ? "Email da ton tai trong he thong." : error.message;

    return res.status(statusCode).json({
        success: false,
        error: errorMessage
    });
};

const generateToken = (user) =>
    jwt.sign(
        {
            id: user.id,
            email: user.email,
            role: user.role || "user"
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "24h" }
    );

const getUsers = async (req, res) => {
    try {
        if (req.user?.role !== "admin") {
            return res.status(403).json({ success: false, error: "Ban khong co quyen truy cap danh sach nay" });
        }

        const result = await db.query(
            "SELECT id, name, email, role, created_at FROM users ORDER BY id DESC LIMIT 100"
        );
        return res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        return handleError(error, res);
    }
};

const getMe = async (req, res) => {
    try {
        const id = Number(req.user?.id);
        const result = await db.query(
            "SELECT id, name, email, role, created_at FROM users WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: "Nguoi dung khong ton tai" });
        }

        return res.json({ success: true, data: result.rows[0] });
    } catch (error) {
        return handleError(error, res);
    }
};

const registerUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, error: "Vui long dien day du name, email va password" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const userResult = await db.query(
            "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role",
            [name, email, hashedPassword, role || "user"]
        );

        const newUser = userResult.rows[0];
        return res.status(201).json({
            success: true,
            message: "Dang ky thanh cong",
            data: {
                user: newUser,
                token: generateToken(newUser)
            }
        });
    } catch (error) {
        return handleError(error, res, 400);
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, error: "Vui long nhap email va mat khau" });
        }

        const result = await db.query("SELECT * FROM users WHERE email = $1", [email]);
        if (result.rows.length === 0) {
            return res.status(401).json({ success: false, error: "Email khong ton tai" });
        }

        const user = result.rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, error: "Mat khau khong chinh xac" });
        }

        const userData = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role || "user"
        };

        return res.json({
            success: true,
            message: "Dang nhap thanh cong",
            data: {
                user: userData,
                token: generateToken(userData)
            }
        });
    } catch (error) {
        return handleError(error, res);
    }
};

module.exports = {
    getUsers,
    getMe,
    registerUser,
    loginUser
};
