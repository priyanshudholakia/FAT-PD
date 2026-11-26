import express from "express";
import pg from "pg";

const router = express.Router();

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

/**
 * POST /api/auth/signup
 * Creates or updates user in PostgreSQL 'users' table
 * Accepts: firstName, lastName, email (required), phone
 */
router.post("/signup", async (req, res) => {
  try {
    const { name, firstName: reqFirstName, lastName: reqLastName, phone, email, accountType } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: "Email address is required" });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone ? phone.replace(/\s+/g, "") : null;

    let firstName = reqFirstName || "";
    let lastName = reqLastName || "";

    if (!firstName && name) {
      if (name.includes(" ")) {
        const parts = name.trim().split(" ");
        firstName = parts[0];
        lastName = parts.slice(1).join(" ");
      } else {
        firstName = name.trim();
      }
    }

    if (!firstName) {
      firstName = cleanEmail.split("@")[0];
    }

    const userType = accountType === "BUSINESS" ? "B2B" : "B2C";

    const query = `
      INSERT INTO users (email, phone, first_name, last_name, user_type, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
      ON CONFLICT (email)
      DO UPDATE SET
        phone = COALESCE(EXCLUDED.phone, users.phone),
        first_name = COALESCE(EXCLUDED.first_name, users.first_name),
        last_name = COALESCE(EXCLUDED.last_name, users.last_name),
        updated_at = NOW()
      RETURNING *;
    `;

    const result = await pool.query(query, [cleanEmail, cleanPhone, firstName, lastName, userType]);
    const user = result.rows[0];

    console.log(`[DB SUCCESS] User registered/updated with id=${user.id}:`, user.email, `(${user.first_name} ${user.last_name})`);

    res.status(200).json({
      success: true,
      message: "Account created and saved to database successfully",
      user,
    });
  } catch (err) {
    console.error("[DB ERROR] Error saving user to database:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/auth/login
 * Logs in user via email address
 */
router.post("/login", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: "Email address is required to login" });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if user exists
    const query = "SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1;";
    const result = await pool.query(query, [cleanEmail]);

    if (result.rows.length > 0) {
      const user = result.rows[0];
      console.log(`[DB SUCCESS] User logged in: id=${user.id}, email=${user.email}`);
      return res.status(200).json({
        success: true,
        message: "Logged in successfully",
        user,
      });
    }

    // If new user logging in via email, auto-create account
    const firstName = cleanEmail.split("@")[0];
    const insertQuery = `
      INSERT INTO users (email, first_name, last_name, user_type, created_at, updated_at)
      VALUES ($1, $2, '', 'B2C', NOW(), NOW())
      RETURNING *;
    `;
    const insertResult = await pool.query(insertQuery, [cleanEmail, firstName]);
    const newUser = insertResult.rows[0];

    console.log(`[DB SUCCESS] New user registered on login: id=${newUser.id}, email=${newUser.email}`);

    res.status(200).json({
      success: true,
      message: "Logged in successfully",
      user: newUser,
    });
  } catch (err) {
    console.error("[DB ERROR] Error logging in user:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * GET /api/auth/users
 * Fetches recent users from PostgreSQL database
 */
router.get("/users", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM users ORDER BY id DESC LIMIT 10;");
    res.json({
      success: true,
      count: result.rowCount,
      users: result.rows,
    });
  } catch (err) {
    console.error("[DB ERROR] Error fetching users:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
