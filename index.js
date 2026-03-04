import express from "express";
import cors from "cors";
import pkg from "pg";

const { Pool } = pkg;

const app = express();

/* ===============================
   DATABASE CONNECTION (SMARTDINE)
================================= */

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "smartdine",  
  password: "Wish4688",    
  port: 5432,
});

pool.connect()
  .then(() => console.log(" Database connected successfully"))
  .catch(err => console.error(" Database connection error", err));

/* ===============================
   MIDDLEWARE
================================= */

app.use(cors());
app.use(express.json());

/* ===============================
   TEST ROUTE
================================= */

app.get("/", (req, res) => {
  res.send("Backend is Ready!");
});

/* ===============================
   TABLE ROUTES
================================= */

app.get("/api/tables", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM tables ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch tables" });
  }
});

/* ===============================
   MENU ROUTES
================================= */

app.get("/api/menu", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM menu_items");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch menu" });
  }
});

/* ===============================
   CREATE ORDER (WITH ITEMS)
================================= */

app.post("/api/orders", async (req, res) => {
  const { order_number, table_id, items } = req.body;

  try {
    //  Insert order
    const orderResult = await pool.query(
      "INSERT INTO orders (order_number, table_id) VALUES ($1, $2) RETURNING id",
      [order_number, table_id]
    );

    const orderId = orderResult.rows[0].id;

    //  Insert order items
    for (let item of items) {
      await pool.query(
        "INSERT INTO order_items (order_id, menu_item_id, quantity) VALUES ($1, $2, $3)",
        [orderId, item.id, item.quantity]
      );
    }

    res.json({ message: " Order created successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create order" });
  }
});

/* ===============================
   START SERVER
================================= */

const PORT = 3000;

app.listen(PORT, () => {
  console.log(` Server running at http://localhost:${PORT}`);
});