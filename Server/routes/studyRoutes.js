
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

// ===================================
// GET CERTIFICATE-WISE STUDY MATERIAL
// ===================================

router.get("/", verifyToken, (req, res) => {

    // Certificate type comes from verified JWT
    const certificateType = req.student.certificate_type;

    db.query(
        `SELECT id, certificate_type, chapter_number,
         chapter_title, chapter_content, created_at
         FROM study_materials
         WHERE certificate_type = ?
         ORDER BY chapter_number ASC`,
        [certificateType],
        (err, results) => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Database error"
                });
            }

            res.status(200).json({
                success: true,
                certificate_type: certificateType,
                total_chapters: results.length,
                materials: results
            });
        }
    );

});


// ===================================
// GET SINGLE CHAPTER BY ID
// ===================================

router.get("/:id", verifyToken, (req, res) => {

    const chapterId = req.params.id;
    const certificateType = req.student.certificate_type;

    if (!/^\d+$/.test(chapterId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid chapter ID"
        });
    }

    db.query(
        `SELECT id, certificate_type, chapter_number,
         chapter_title, chapter_content
         FROM study_materials
         WHERE id = ? AND certificate_type = ?`,
        [chapterId, certificateType],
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
                    message: "Chapter not found"
                });
            }

            res.status(200).json({
                success: true,
                material: results[0]
            });
        }
    );

});
router.get("/test", (req, res) => {
    res.json({
        success: true,
        message: "Study Routes File Loaded Successfully!"
    });
});
module.exports = router;
