
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

// Protect all Admin APIs
router.use(verifyToken, adminOnly);

// ===================================
// ADMIN DASHBOARD OVERVIEW
// ===================================

router.get("/overview", (req, res) => {

    const sql = `
        SELECT
            COUNT(*) AS total_students,
            SUM(certificate_type = 'A') AS a_students,
            SUM(certificate_type = 'B') AS b_students,
            SUM(certificate_type = 'C') AS c_students
        FROM students
        WHERE role = 'Student'
    `;

    db.query(sql, (err, studentResults) => {

        if (err) {
            console.log("Admin Overview Error:", err);
            return res.status(500).json({
                success: false,
                message: "Unable to load student statistics"
            });
        }

        const testSql = `
            SELECT
                COUNT(*) AS total_tests,
                COUNT(DISTINCT student_id) AS test_students
            FROM mock_results
        `;

        db.query(testSql, (testError, testResults) => {

            if (testError) {
                return res.status(500).json({
                    success: false,
                    message: "Unable to load test statistics"
                });
            }

            res.json({
                success: true,
                students: studentResults[0],
                tests: testResults[0]
            });

        });

    });

});

// ===================================
// ALL REGISTERED STUDENTS
// ===================================

router.get("/students", (req, res) => {

    const sql = `
        SELECT
            s.id,
            s.full_name,
            s.email,
            s.mobile,
            s.certificate_type,
            s.created_at,
            (
                SELECT COUNT(*)
                FROM mock_results mr
                WHERE mr.student_id = s.id
            ) AS total_tests,
            (
                SELECT MAX(mr.created_at)
                FROM mock_results mr
                WHERE mr.student_id = s.id
            ) AS last_test
        FROM students s
        WHERE s.role = 'Student'
        ORDER BY s.created_at DESC
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.log("Student List Error:", err);

            return res.status(500).json({
                success: false,
                message: "Unable to load students"
            });
        }

        res.json({
            success: true,
            total_students: results.length,
            students: results
        });

    });

});

module.exports = router;

