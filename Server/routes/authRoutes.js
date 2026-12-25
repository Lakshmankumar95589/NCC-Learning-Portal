
const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

// ===================================
// STUDENT REGISTRATION API
// ===================================

router.post("/register", async (req, res) => {
    try {
        const {
            full_name,
            email,
            mobile,
            password,
            certificate_type
        } = req.body;

        if (!full_name || !email || !mobile ||
            !password || !certificate_type) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (!["A", "B", "C"].includes(certificate_type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid certificate type"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        db.query(
            "SELECT id FROM students WHERE email = ?",
            [email],
            async (err, results) => {

                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: "Database error"
                    });
                }

                if (results.length > 0) {
                    return res.status(409).json({
                        success: false,
                        message: "Email already registered"
                    });
                }

                try {
                    const hashedPassword =
                        await bcrypt.hash(password, 10);

                    db.query(
                        `INSERT INTO students
                        (full_name, email, mobile, password, certificate_type)
                        VALUES (?, ?, ?, ?, ?)`,
                        [
                            full_name,
                            email,
                            mobile,
                            hashedPassword,
                            certificate_type
                        ],
                        (insertError) => {

                            if (insertError) {
                                return res.status(500).json({
                                    success: false,
                                    message: "Registration failed"
                                });
                            }

                            res.status(201).json({
                                success: true,
                                message: "Registration successful!"
                            });
                        }
                    );

                } catch (error) {
                    res.status(500).json({
                        success: false,
                        message: "Password hashing failed"
                    });
                }
            }
        );

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});


 // ===================================
 // ADMIN & STUDENT LOGIN API
 // ===================================

router.post("/login", (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required"
        });
    }

    db.query(
        "SELECT * FROM students WHERE email = ?",
        [email],
        async (err, results) => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Database error"
                });
            }

            if (results.length === 0) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password"
                });
            }

            const student = results[0];

            try {
                const isMatch = await bcrypt.compare(
                    password,
                    student.password
                );

                if (!isMatch) {
                    return res.status(401).json({
                        success: false,
                        message: "Invalid email or password"
                    });
                }

                // Secure role from database
                const userRole = student.role;

                const token = jwt.sign(
                    {
                        id: student.id,
                        email: student.email,
                        certificate_type: student.certificate_type,
                        role: userRole
                    },
                    process.env.JWT_SECRET,
                    { expiresIn: "1d" }
                );

                res.status(200).json({
                    success: true,
                    message: "Login successful!",
                    token: token,
                    student: {
                        id: student.id,
                        full_name: student.full_name,
                        email: student.email,
                        certificate_type: student.certificate_type,
                        role: userRole
                    },
                    redirect:
                        userRole === "Admin"
                            ? "admin-dashboard.html"
                            : "dashboard.html"
                });

            } catch (error) {
                console.log("Login Error:", error);

                res.status(500).json({
                    success: false,
                    message: "Login failed"
                });
            }
        }
    );
});


      
// ===================================
// PROTECTED STUDENT PROFILE API
// ===================================

router.get("/profile", verifyToken, (req, res) => {

    const studentId = req.student.id;

    db.query(
        `SELECT id, full_name, email, mobile,
        certificate_type, created_at
        FROM students
        WHERE id = ?`,
        [studentId],
        (err, results) => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Database error"
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Student not found"
                });
            }

            res.status(200).json({
                success: true,
                message: "Profile fetched successfully!",
                student: results[0]
            });
        }
    );

});

// ===================================
// EXPORT ROUTER
// ===================================

module.exports = router;
