
const pool = require("./config/db");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const seedDatabase = async () => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Create a demo user
    const name = process.env.SEED_USER_NAME || "Demo User";
    const email = process.env.SEED_USER_EMAIL || "demo@sweety.com";
    const password = process.env.SEED_USER_PASSWORD || "Demo@12345";

    if (password.length < 8) {
      throw new Error("Seed password must contain at least 8 characters.");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const userResult = await client.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       ON CONFLICT (email)
       DO UPDATE SET
         name = EXCLUDED.name,
         password = EXCLUDED.password
       RETURNING id, name, email`,
      [name, email, hashedPassword]
    );

    const userId = userResult.rows[0].id;

    // 2. Insert sample glucose readings
    const readings = [
      {
        daysAgo: 0,
        slot: "Morning (fasting)",
        value: 105,
      },
      {
        daysAgo: 0,
        slot: "After breakfast",
        value: 145,
      },
      {
        daysAgo: 0,
        slot: "After lunch",
        value: 135,
      },
      {
        daysAgo: 1,
        slot: "Morning (fasting)",
        value: 98,
      },
      {
        daysAgo: 1,
        slot: "After dinner",
        value: 128,
      },
    ];

    for (const reading of readings) {
      await client.query(
        `INSERT INTO readings
          (user_id, reading_date, slot, glucose_value)
         VALUES
          ($1, CURRENT_DATE - $2::integer, $3, $4)
         ON CONFLICT (user_id, reading_date, slot)
         DO NOTHING`,
        [
          userId,
          reading.daysAgo,
          reading.slot,
          reading.value,
        ]
      );
    }

    await client.query("COMMIT");

    console.log("Database seeded successfully!");
    console.log("Demo user:", email);
    console.log("Sample readings inserted.");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Seeding failed:", error.message);
  } finally {
    client.release();
    await pool.end();
  }
};

seedDatabase();
