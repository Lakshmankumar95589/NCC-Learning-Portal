
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

// GET: Available Chapters for Mock Test
router.get("/chapters", verifyToken, (req, res) => {

    const certificateType = req.student.certificate_type;

    const sql = `
        SELECT
            sm.id AS chapter_id,
            sm.chapter_number,
            sm.chapter_title,
            COUNT(mq.id) AS total_questions
        FROM study_materials sm
        LEFT JOIN mock_questions mq
            ON sm.id = mq.chapter_id
            AND sm.certificate_type = mq.certificate_type
        WHERE sm.certificate_type = ?
        GROUP BY
            sm.id,
            sm.chapter_number,
            sm.chapter_title
        ORDER BY sm.chapter_number ASC
    `;

    db.query(sql, [certificateType], (err, results) => {

        if (err) {
            console.log("Chapter List Error:", err);

            return res.status(500).json({
                success: false,
                message: "Unable to load chapters"
            });
        }

        res.json({
            success: true,
            certificate_type: certificateType,
            total_chapters: results.length,
            chapters: results
        });
    });
});
// GET: Chapter-wise Mock Test Questions
router.get("/questions/:chapterId", verifyToken, (req, res) => {
    const chapterId = Number(req.params.chapterId);

    if (!Number.isInteger(chapterId) || chapterId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid chapter ID"
        });
    }

    const certificateType = req.student.certificate_type;

    const sql = `
        SELECT
            id,
            chapter_id,
            question,
            option_a,
            option_b,
            option_c,
            option_d
        FROM mock_questions
        WHERE chapter_id = ?
        AND certificate_type = ?
        ORDER BY RAND()
    `;

    db.query(sql, [chapterId, certificateType], (err, results) => {
        if (err) {
            console.log("Mock Test Error:", err);

            return res.status(500).json({
                success: false,
                message: "Unable to load mock test questions"
            });
        }

        res.json({
            success: true,
            total_questions: results.length,
            questions: results
        });
    });
});


// POST: Submit Mock Test and Save Result
router.post("/submit", verifyToken, (req, res) => {

    const chapterId = Number(req.body.chapter_id);
    const answers = req.body.answers;

    if (
        !Number.isInteger(chapterId) ||
        chapterId <= 0 ||
        !answers ||
        typeof answers !== "object" ||
        Array.isArray(answers)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid test submission"
        });
    }

    const certificateType = req.student.certificate_type;
    const studentId = req.student.id;

    const sql = `
        SELECT id, correct_answer
        FROM mock_questions
        WHERE chapter_id = ?
        AND certificate_type = ?
        ORDER BY id ASC
    `;

    db.query(sql, [chapterId, certificateType], (err, questions) => {

        if (err) {
            console.log("Result Checking Error:", err);

            return res.status(500).json({
                success: false,
                message: "Unable to check answers"
            });
        }

        if (questions.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No questions found"
            });
        }

        let attempted = 0;
        let correct = 0;

        questions.forEach(question => {

            const selectedAnswer = answers[question.id];

            if (selectedAnswer !== undefined && selectedAnswer !== "") {

                if (!["A", "B", "C", "D"].includes(selectedAnswer)) {
                    return;
                }

                attempted++;

                if (selectedAnswer === question.correct_answer) {
                    correct++;
                }
            }
        });

        const total = questions.length;
        const wrong = attempted - correct;
        const percentage = Number(((correct / total) * 100).toFixed(2));

        const insertSQL = `
            INSERT INTO mock_results
            (
                student_id,
                certificate_type,
                chapter_id,
                total_questions,
                attempted_questions,
                correct_answers,
                wrong_answers,
                score,
                percentage
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        db.query(
            insertSQL,
            [
                studentId,
                certificateType,
                chapterId,
                total,
                attempted,
                correct,
                wrong,
                correct,
                percentage
            ],
            (insertError, result) => {

                if (insertError) {
                    console.log("Result Save Error:", insertError);

                    return res.status(500).json({
                        success: false,
                        message: "Unable to save test result"
                    });
                }

                res.json({
                    success: true,
                    message: "Mock test submitted successfully",
                    result_id: result.insertId,
                    total_questions: total,
                    attempted_questions: attempted,
                    correct_answers: correct,
                    wrong_answers: wrong,
                    unattempted_questions: total - attempted,
                    score: correct,
                    percentage: percentage
                });
            }
        );
    });
});



// GET: Student Mock Test History
router.get("/history", verifyToken, (req, res) => {

    const studentId = req.student.id;

    const sql = `
        SELECT
            id,
            certificate_type,
            chapter_id,
            total_questions,
            attempted_questions,
            correct_answers,
            wrong_answers,
            score,
            percentage,
            created_at
        FROM mock_results
        WHERE student_id = ?
        ORDER BY created_at DESC
    `;

    db.query(sql, [studentId], (err, results) => {

        if (err) {
            console.log("Mock History Error:", err);

            return res.status(500).json({
                success: false,
                message: "Unable to load mock test history"
            });
        }

        res.json({
            success: true,
            total_tests: results.length,
            history: results
        });
    });
});

module.exports = router;
