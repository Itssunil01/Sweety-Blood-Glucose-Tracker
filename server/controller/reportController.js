const pool = require("../config/db");

// Get daily report
const getDailyReport = async (req, res) => {
  try {
    const { date } = req.query;

    // Check date
    if (!date) {
      return res.status(400).json({
        message: "Please provide a date",
      });
    }

    // Validate date format and actual calendar date
    const dateRegex = /^(\d{4})-(\d{2})-(\d{2})$/;
    const match = date.match(dateRegex);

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

    const userId = req.user.id;

    // Get daily statistics
   const stats = await pool.query(
  `SELECT
      COUNT(*)::int AS total_readings,
      MAX(glucose_value) AS highest,
      MIN(glucose_value) AS lowest,
      ROUND(AVG(glucose_value)::numeric, 1) AS average
   FROM readings
   WHERE user_id = 2
   AND reading_date = DATE '2026-11-30'`
);

console.log("TEST REPORT:", stats.rows[0]);

console.log("Report user ID:", userId);
console.log("Selected date:", date);

const check = await pool.query(
  `SELECT
      id,
      user_id,
      reading_date::text AS reading_date,
      glucose_value
   FROM readings
   WHERE user_id = $1`,
  [userId]
);

console.log("All user readings:", check.rows);

    // Get all readings for the selected date
    const readings = await pool.query(
  `SELECT
      id,
      reading_date::text AS reading_date,
      slot,
      glucose_value
   FROM readings
   WHERE user_id = $1
   AND reading_date = $2::date
   ORDER BY
     CASE slot
       WHEN 'Morning (fasting)' THEN 1
       WHEN 'After breakfast' THEN 2
       WHEN 'After lunch' THEN 3
       WHEN 'After dinner' THEN 4
     END`,
  [userId, date]
);

    return res.status(200).json({
      message: "Daily report generated successfully",
      date: date,
      statistics: stats.rows[0],
      readings: readings.rows,
    });

  } catch (error) {
    console.error("Daily report error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// Get Month-to-Date report
const getMonthToDateReport = async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        message: "Please provide a date",
      });
    }

    // Validate date
    const dateRegex = /^(\d{4})-(\d{2})-(\d{2})$/;
    const match = typeof date === "string"
      ? date.match(dateRegex)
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

    // First day of selected month
    const startDate = `${year}-${String(month).padStart(2, "0")}-01`;

    const userId = req.user.id;

    // Get MTD statistics
    const stats = await pool.query(
  `SELECT
     COUNT(*)::int AS total_readings,
     MAX(glucose_value) AS highest,
     MIN(glucose_value) AS lowest,
     ROUND(AVG(glucose_value)::numeric, 1) AS average
   FROM readings
   WHERE user_id = $1
   AND reading_date BETWEEN $2::date AND $3::date`,
  [userId, startDate, date]
);
    // Get all readings within the selected period
    const readings = await pool.query(
  `SELECT
      id,
      reading_date::text AS reading_date,
      slot,
      glucose_value
   FROM readings
   WHERE user_id = $1
   AND reading_date BETWEEN $2::date AND $3::date
   ORDER BY reading_date DESC,
     CASE slot
       WHEN 'Morning (fasting)' THEN 1
       WHEN 'After breakfast' THEN 2
       WHEN 'After lunch' THEN 3
       WHEN 'After dinner' THEN 4
     END`,
  [userId, startDate, date]
);

    return res.status(200).json({
      message: "Month-to-date report generated successfully",
      start_date: startDate,
      end_date: date,
      statistics: stats.rows[0],
      readings: readings.rows,
    });

  } catch (error) {
    console.error("MTD report error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// Get Previous Full Month Report
const getPreviousMonthReport = async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        message: "Please provide a date",
      });
    }

    // Validate date
    const dateRegex = /^(\d{4})-(\d{2})-(\d{2})$/;
    const match = typeof date === "string"
      ? date.match(dateRegex)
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

    // Calculate previous month
    const previousMonthDate = new Date(Date.UTC(year, month - 2, 1));

    const previousYear = previousMonthDate.getUTCFullYear();
    const previousMonth = previousMonthDate.getUTCMonth() + 1;

    const startDate =
      `${previousYear}-${String(previousMonth).padStart(2, "0")}-01`;

    const lastDay = new Date(
      Date.UTC(previousYear, previousMonth, 0)
    ).getUTCDate();

    const endDate =
      `${previousYear}-${String(previousMonth).padStart(2, "0")}-${lastDay}`;

    const userId = req.user.id;

    // Get previous month statistics
    const stats = await pool.query(
  `SELECT
     COUNT(*)::int AS total_readings,
     MAX(glucose_value) AS highest,
     MIN(glucose_value) AS lowest,
     ROUND(AVG(glucose_value)::numeric, 1) AS average
   FROM readings
   WHERE user_id = $1
   AND reading_date BETWEEN $2::date AND $3::date`,
  [userId, startDate, endDate]
);

    // Get previous month readings
   const readings = await pool.query(
  `SELECT
      id,
      reading_date::text AS reading_date,
      slot,
      glucose_value
   FROM readings
   WHERE user_id = $1
   AND reading_date BETWEEN $2::date AND $3::date
   ORDER BY reading_date DESC,
     CASE slot
       WHEN 'Morning (fasting)' THEN 1
       WHEN 'After breakfast' THEN 2
       WHEN 'After lunch' THEN 3
       WHEN 'After dinner' THEN 4
     END`,
  [userId, startDate, endDate]
);

    return res.status(200).json({
      message: "Previous month report generated successfully",
      start_date: startDate,
      end_date: endDate,
      statistics: stats.rows[0],
      readings: readings.rows,
    });

  } catch (error) {
    console.error("Previous month report error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

module.exports = { getDailyReport , getMonthToDateReport , getPreviousMonthReport };