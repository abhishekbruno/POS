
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
      cost_price REAL,
      price REAL,
      stock INTEGER, 
      sold INTEGER DEFAULT 0  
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
/* ================= ADD MIN STOCK COLUMN ================= */

db.run(
  `ALTER TABLE products ADD COLUMN min_stock INTEGER DEFAULT 5`,
  (err) => {
    // Ignore error if column already exists
  }
);


/* ================= PRODUCTS ================= */

app.get("/products", (req, res) => {
  db.all("SELECT * FROM products", [], (err, rows) => {
    res.json(rows);
  });
});

app.post("/products", (req, res) => {
  const { name, cost_price, price, stock } = req.body;
  db.run(
    "INSERT INTO products (name,cost_price, price, stock) VALUES (?, ?, ?, ?)",
    [name, cost_price, price, stock],
    () => res.json({ success: true })
  );
});

/* ===== NEW: UPDATE PRODUCT ===== */
app.put("/products/:id", (req, res) => {
  const { stock, price } = req.body;
  const { id } = req.params;

  db.run(
    "UPDATE products SET stock = ?, price = ? WHERE id = ?",
    [stock, price, id],
    () => res.json({ success: true })
  );
});

/* ===== NEW: DELETE PRODUCT ===== */
app.delete("/products/:id", (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM products WHERE id = ?", [id], () =>
    res.json({ success: true })
  );
});
/* ================= LOW STOCK ALERT ================= */

app.get("/inventory/low-stock", (req, res) => {
  db.all(
    `SELECT * FROM products WHERE stock <= min_stock`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json(err);
      }
      res.json(rows);
    }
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

/* ================= CHECKOUT ================= */

app.post("/checkout", (req, res) => {
  const { cart, subTotal, tax, total } = req.body;

  db.serialize(() => {
    db.run("BEGIN TRANSACTION");

    db.run(
      `INSERT INTO bills (sub_total, tax, total, items, created_at)
       VALUES (?, ?, ?, ?, datetime('now'))`,
      [subTotal, tax, total, JSON.stringify(cart)],
      function () {
        const billId = this.lastID;
        
        const stmt = db.prepare(
        "UPDATE products SET stock = stock - ?, sold = sold + ? WHERE id = ? AND stock >= ?"
);
        let failed = false;

        cart.forEach(item => {
          stmt.run(
  [item.qty, item.qty, item.id, item.qty],
  function () {
    if (this.changes === 0) failed = true;
  }
);

        });

        stmt.finalize(() => {
          if (failed) {
            db.run("ROLLBACK");
            return res.json({ success: false });
          }
          db.run("COMMIT");
          res.json({ success: true, billId });
        });
      }
    );
  });
});




/* ================= DAILY REPORT ================= */

app.get("/reports/daily", (req, res) => {
  const { date } = req.query; // format: YYYY-MM-DD

  if (!date) {
    return res.status(400).json({ error: "Date is required" });
  }

  const query = `
    SELECT * FROM bills
    WHERE DATE(created_at) = DATE(?)
  `;

  db.all(query, [date], (err, bills) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    let totalSales = 0;
    let totalBills = bills.length;
    let itemsSold = 0;

    bills.forEach(bill => {
      totalSales += bill.total;

      const items = JSON.parse(bill.items);
      items.forEach(item => {
        itemsSold += item.qty;
      });
    });

    res.json({
      date,
      totalBills,
      totalSales,
      itemsSold
    });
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

/* ================= ALL BILLS ================= */

app.get("/bills", (req, res) => {
  db.all(
    "SELECT * FROM bills ORDER BY id DESC",
    [],
    (err, rows) => res.json(rows)
  );
});
/* ================= SALES SUMMARY ================= */

app.get("/sales/summary", (req, res) => {
  db.serialize(() => {
    db.get(
      "SELECT COUNT(*) as totalBills, SUM(total) as totalSales FROM bills",
      [],
      (err, billsRow) => {
        db.get(
          "SELECT SUM(sold) as totalItemsSold FROM products",
          [],
          (err, soldRow) => {
            db.all(
              "SELECT name, sold FROM products ORDER BY sold DESC LIMIT 5",
              [],
              (err, topProducts) => {
                res.json({
                  totalBills: billsRow.totalBills || 0,
                  totalSales: billsRow.totalSales || 0,
                  totalItemsSold: soldRow.totalItemsSold || 0,
                  topProducts
                });
              }
            );
          }
        );
      }
    );
  });
});
/* ================= PROFIT SUMMARY ================= */

app.get("/profit/summary", (req, res) => {
  db.all(
    `
    SELECT 
      name,
      cost_price,
      price,
      sold,
      (cost_price * sold) AS investment,
      (price * sold) AS revenue,
      ((price - cost_price) * sold) AS profit
    FROM products
    `,
    [],
    (err, rows) => {
      if (err) return res.status(500).json(err);

      const totals = rows.reduce(
        (acc, p) => {
          acc.totalInvestment += p.investment || 0;
          acc.totalRevenue += p.revenue || 0;
          acc.totalProfit += p.profit || 0;
          return acc;
        },
        { totalInvestment: 0, totalRevenue: 0, totalProfit: 0 }
      );

      res.json({
        totals,
        products: rows
      });
    }
  );
});



app.listen(4000, () => {
  console.log("POS backend running on http://localhost:4000");
});