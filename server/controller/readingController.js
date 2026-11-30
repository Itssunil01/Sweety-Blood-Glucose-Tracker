const pool = require("../config/db");

const allowedSlots = [
  "Morning (fasting)",
  "After breakfast",
  "After lunch",
  "After dinner",
];

// Add glucose reading
const addReading = async (req, res) => {
  try {
    const { reading_date, slot, glucose_value } = req.body;

    console.log("Received body:", req.body);

    // 1. Validate required fields
    if (
      !reading_date ||
      !slot ||
      glucose_value === undefined ||
      glucose_value === null ||
      glucose_value === ""
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // 2. Validate date format
    if (typeof reading_date !== "string") {
      return res.status(400).json({
        message: "Date must be a string in YYYY-MM-DD format",
      });
    }

    const dateRegex = /^(\d{4})-(\d{2})-(\d{2})$/;
    const match = reading_date.match(dateRegex);

    if (!match) {
      return res.status(400).json({
        message: "Date must be in YYYY-MM-DD format",
      });
    }

    // 3. Validate actual calendar date
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const parsedDate = new Date(
      Date.UTC(year, month - 1, day)
    );

    if (
      parsedDate.getUTCFullYear() !== year ||
      parsedDate.getUTCMonth() !== month - 1 ||
      parsedDate.getUTCDate() !== day
    ) {
      return res.status(400).json({
        message: "Please enter a valid date",
      });
    }

    // 4. Prevent future dates (India timezone)
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    if (reading_date > today) {
      return res.status(400).json({
        message: "Future dates are not allowed",
      });
    }

    // 5. Validate glucose value
    const value = Number(glucose_value);

    if (
      !Number.isInteger(value) ||
      value < 40 ||
      value > 600
    ) {
      return res.status(400).json({
        message: "Glucose value must be an integer between 40 and 600",
      });
    }

    // 6. Validate reading slot
    if (!allowedSlots.includes(slot)) {
      return res.status(400).json({
        message: "Invalid reading slot",
      });
    }

    // 7. Insert reading into PostgreSQL
    const result = await pool.query(
      `INSERT INTO readings
       (user_id, reading_date, slot, glucose_value)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        req.user.id,
        reading_date,
        slot,
        value,
      ]
    );

    return res.status(201).json({
      message: "Glucose reading added successfully",
      reading: result.rows[0],
    });

  } catch (error) {
    console.error("Add reading error:", error);

    // Duplicate date and slot
    if (error.code === "23505") {
      return res.status(409).json({
        message: "A reading already exists for this slot and date",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// Get all readings of logged-in user
const getReadings = async (req, res) => {
  try {
    console.log("Logged-in user ID:", req.user.id);

  const result = await pool.query(
  `SELECT
      id,
      user_id,
      reading_date::text AS reading_date,
      slot,
      glucose_value,
      created_at
   FROM readings
   WHERE user_id = $1
   ORDER BY reading_date DESC`,
  [req.user.id]
);

    console.log("Database result:", result.rows);

    return res.status(200).json({
      message: "Readings fetched successfully",
      count: result.rows.length,
      readings: result.rows,
    });

  } catch (error) {
    console.error("Get readings error:", error);

    return res.status(500).json({
      message: "Failed to fetch readings",
    });
  }
};



// Update an existing reading
const updateReading = async (req, res) => {
  try {
    const { id } = req.params;
    const { reading_date, slot, glucose_value } = req.body;

    // Check required fields
    if (
      !reading_date ||
      !slot ||
      glucose_value === undefined ||
      glucose_value === null ||
      glucose_value === ""
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Validate date format
    const dateRegex = /^(\d{4})-(\d{2})-(\d{2})$/;
    const match = typeof reading_date === "string"
      ? reading_date.match(dateRegex)
      : null;

    if (!match) {
      return res.status(400).json({
        message: "Date must be in YYYY-MM-DD format",
      });
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const parsedDate = new Date(Date.UTC(year, month - 1, day));

    if (
      parsedDate.getUTCFullYear() !== year ||
      parsedDate.getUTCMonth() !== month - 1 ||
      parsedDate.getUTCDate() !== day
    ) {
      return res.status(400).json({
        message: "Please enter a valid date",
      });
    }

    // Prevent future dates (India timezone)
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    if (reading_date > today) {
      return res.status(400).json({
        message: "Future dates are not allowed",
      });
    }

    // Validate glucose value
    const value = Number(glucose_value);

    if (!Number.isInteger(value) || value < 40 || value > 600) {
      return res.status(400).json({
        message: "Glucose value must be an integer between 40 and 600",
      });
    }

    // Validate slot
    const allowedSlots = [
      "Morning (fasting)",
      "After breakfast",
      "After lunch",
      "After dinner",
    ];

    if (!allowedSlots.includes(slot)) {
      return res.status(400).json({
        message: "Invalid reading slot",
      });
    }

    // Update only the logged-in user's reading
    const result = await pool.query(
      `UPDATE readings
       SET reading_date = $1,
           slot = $2,
           glucose_value = $3
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [reading_date, slot, value, id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Reading not found",
      });
    }

    return res.status(200).json({
      message: "Reading updated successfully",
      reading: result.rows[0],
    });

  } catch (error) {
    console.error("Update reading error:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        message: "A reading already exists for this date and slot",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// Delete an existing reading
const deleteReading = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM readings
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Reading not found",
      });
    }

    return res.status(200).json({
      message: "Reading deleted successfully",
      reading: result.rows[0],
    });

  } catch (error) {
    console.error("Delete reading error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

module.exports = { addReading , getReadings , updateReading , deleteReading };
