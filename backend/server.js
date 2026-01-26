const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const db = new sqlite3.Database("./pos.db");

/* ================= TABLES ================= */

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      price REAL,
      stock INTEGER
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS bills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sub_total REAL,
      tax REAL,
      total REAL,
      items TEXT,
      created_at TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    )
  `);
});

/* ================= PRODUCTS ================= */

app.get("/products", (req, res) => {
  db.all("SELECT * FROM products", [], (err, rows) => {
    res.json(rows);
  });
});

app.post("/products", (req, res) => {
  const { name, price, stock } = req.body;
  db.run(
    "INSERT INTO products (name, price, stock) VALUES (?, ?, ?)",
    [name, price, stock],
    () => res.json({ success: true })
  );
});

/* ================= SETTINGS ================= */

app.get("/settings", (req, res) => {
  db.all("SELECT * FROM settings", [], (err, rows) => {
    const result = {};
    rows.forEach(r => (result[r.key] = r.value));
    res.json(result);
  });
});

app.post("/settings", (req, res) => {
  const settings = req.body;
  Object.keys(settings).forEach(key => {
    db.run(
      "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
      [key, settings[key]]
    );
  });
  res.json({ success: true });
});

/* ================= CHECKOUT (FIXED) ================= */

app.post("/checkout", (req, res) => {
  const { cart, subTotal, tax, total } = req.body;

  if (!Array.isArray(cart) || cart.length === 0) {
    return res.status(400).json({ success: false });
  }

  db.serialize(() => {
    db.run("BEGIN TRANSACTION");

    db.run(
      `INSERT INTO bills (sub_total, tax, total, items, created_at)
       VALUES (?, ?, ?, ?, datetime('now'))`,
      [subTotal, tax, total, JSON.stringify(cart)],
      function (err) {
        if (err) {
          db.run("ROLLBACK");
          return res.json({ success: false });
        }

        const stmt = db.prepare(
          "UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?"
        );

        let failed = false;

        for (const item of cart) {
          if (!item.id || !item.qty) {
            failed = true;
            break;
          }

          stmt.run([item.qty, item.id, item.qty], function (err) {
            if (err || this.changes === 0) {
              failed = true;
            }
          });
        }

        stmt.finalize(err => {
          if (failed || err) {
            db.run("ROLLBACK");
            return res.json({ success: false });
          }

          db.run("COMMIT");
          res.json({ success: true, billId: this.lastID });
        });
      }
    );
  });
});

/* ================= RECENT BILLS ================= */

app.get("/bills/recent", (req, res) => {
  db.all(
    "SELECT * FROM bills ORDER BY id DESC LIMIT 5",
    [],
    (err, rows) => res.json(rows)
  );
});

app.listen(4000, () => {
  console.log("POS backend running on http://localhost:4000");
});
