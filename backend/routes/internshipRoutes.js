
const express = require("express");
const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Apply authentication to all internship routes
router.use(authMiddleware);

// GET ALL INTERNSHIPS
router.get("/", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM internships WHERE user_id = $1 ORDER BY created_at DESC",
            [req.user.id]
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch internships" });
    }
});

// ADD INTERNSHIP
router.post("/", async (req, res) => {
    try {
        const {
            company_name,
            role,
            location,
            application_date,
            status,
            job_link,
            notes
        } = req.body;

        if (!company_name || !role) {
            return res.status(400).json({
                message: "Company name and role are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO internships
            (user_id, company_name, role, location, application_date, status, job_link, notes)
            VALUES ($1, $2, $3, $4, COALESCE($5::date, CURRENT_DATE), COALESCE($6, 'Applied'), $7, $8)
            RETURNING *`,
            [
                req.user.id,
                company_name,
                role,
                location || null,
                application_date || null,
                status || null,
                job_link || null,
                notes || null
            ]
        );

        res.status(201).json({
            message: "Internship added successfully",
            internship: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to add internship" });
    }
});

// UPDATE INTERNSHIP
router.put("/:id", async (req, res) => {
    try {
        const allowedFields = [
            "company_name",
            "role",
            "location",
            "application_date",
            "status",
            "job_link",
            "notes"
        ];

        const updates = [];
        const values = [];

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                values.push(req.body[field]);
                updates.push(`${field} = $${values.length}`);
            }
        }

        if (updates.length === 0) {
            return res.status(400).json({
                message: "No valid fields provided for update"
            });
        }

        values.push(req.params.id);
        values.push(req.user.id);

        const result = await pool.query(
            `UPDATE internships
             SET ${updates.join(", ")}
             WHERE id = $${values.length - 1}
             AND user_id = $${values.length}
             RETURNING *`,
            values
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Internship not found"
            });
        }

        res.json({
            message: "Internship updated successfully",
            internship: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to update internship" });
    }
});

// DELETE INTERNSHIP
router.delete("/:id", async (req, res) => {
    try {
        const result = await pool.query(
            "DELETE FROM internships WHERE id = $1 AND user_id = $2 RETURNING id",
            [req.params.id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Internship not found"
            });
        }

        res.json({ message: "Internship deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to delete internship" });
    }
});

module.exports = router;
