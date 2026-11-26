import express from "express";
import pg from "pg";

const router = express.Router();

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

// Auto-initialize support_tickets table if not exists
(async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS support_tickets (
        id SERIAL PRIMARY KEY,
        request_id VARCHAR(50) UNIQUE NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        pnr VARCHAR(100),
        category VARCHAR(100),
        description TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'OPEN',
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log("[DB SUCCESS] support_tickets table verified/created in Neon DB");
  } catch (err) {
    console.error("[DB ERROR] Error creating support_tickets table:", err.message);
  }
})();

/**
 * POST /api/support/request
 * Saves customer support ticket directly to Neon PostgreSQL database
 */
router.post("/request", async (req, res) => {
  try {
    const { fullName, email, pnr, category, description } = req.body;

    if (!fullName || !email || !description) {
      return res.status(400).json({
        success: false,
        message: "Full Name, Email, and Query Description are required.",
      });
    }

    const requestId = `SR-${Math.floor(100000 + Math.random() * 900000)}`;

    const query = `
      INSERT INTO support_tickets (request_id, full_name, email, pnr, category, description, status, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, 'OPEN', NOW())
      RETURNING *;
    `;

    const result = await pool.query(query, [
      requestId,
      fullName.trim(),
      email.trim().toLowerCase(),
      pnr ? pnr.trim().toUpperCase() : null,
      category || "General Inquiry",
      description.trim(),
    ]);

    const ticket = result.rows[0];
    console.log(`[DB SUCCESS] Support ticket created with id=${ticket.id}, request_id=${ticket.request_id} for ${ticket.email}`);

    res.status(201).json({
      success: true,
      requestId: ticket.request_id,
      ticket,
      message: `Support Request #${ticket.request_id} logged into database successfully! Our team will respond to ${ticket.email} within 4-6 hours.`,
    });
  } catch (err) {
    console.error("[DB ERROR] Error saving support request:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Failed to submit support request.",
    });
  }
});

/**
 * GET /api/support/requests
 * Fetches recent support requests (or filtered by email)
 */
router.get("/requests", async (req, res) => {
  try {
    const { email } = req.query;
    let query = "SELECT * FROM support_tickets ORDER BY id DESC LIMIT 50;";
    let values = [];

    if (email) {
      query = "SELECT * FROM support_tickets WHERE LOWER(email) = LOWER($1) ORDER BY id DESC LIMIT 50;";
      values = [email];
    }

    const result = await pool.query(query, values);
    res.json({
      success: true,
      count: result.rowCount,
      tickets: result.rows,
    });
  } catch (err) {
    console.error("[DB ERROR] Error fetching support tickets:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
