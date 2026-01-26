
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";


const GST_RATE = 0.05;

/* ===== STYLES ===== */
const th = { padding: 6, border: "1px solid #ccc", background: "#f3f3f3" };
const td = { padding: 6, border: "1px solid #ccc" };

const parseItems = (items) => {
  try {
    return JSON.parse(items);
  } catch {
    return [];
  }
};

function MainPOS() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [cartQty, setCartQty] = useState({});
  const [recentBills, setRecentBills] = useState([]);
  const [showAllBills, setShowAllBills] = useState(false);
  const [allBills, setAllBills] = useState([]);
  const [search, setSearch] = useState("");
  const [shop, setShop] = useState({
    shopName: "",
    address1: "",
    address2: "",
    city: ""
  });
  const [name, setName] = useState("");
  const [stock, setStock] = useState("");
  const [price, setPrice] = useState("");
  const [edit, setEdit] = useState({});

  /* ===== LOADERS ===== */
  const loadProducts = () => {
    fetch("http://localhost:4000/products")
      .then(r => r.json())
      .then(d => {
        setProducts(d);
        const q = {};
        d.forEach(p => (q[p.id] = 1));
        setCartQty(q);
      })
      .catch(err => console.error("Error loading products:", err));
  };

  const loadShop = () => {
    fetch("http://localhost:4000/settings")
      .then(r => r.json())
      .then(d => setShop(s => ({ ...s, ...d })))
      .catch(err => console.error("Error loading shop:", err));
  };

  const loadRecentBills = () => {
    fetch("http://localhost:4000/bills/recent")
      .then(r => r.json())
      .then(setRecentBills)
      .catch(err => console.error("Error loading recent bills:", err));
  };

  const loadAllBills = () => {
    fetch("http://localhost:4000/bills")
      .then(r => r.json())
      .then(setAllBills)
      .catch(err => console.error("Error loading all bills:", err));
  };

  useEffect(() => {
    loadProducts();
    loadShop();
    loadRecentBills();
  }, []);

  /* ===== INVENTORY ADD ===== */
  const addInventoryItem = () => {
    if (!name || !stock || !price) {
      alert("Please fill all fields");
      return;
    }
    fetch("http://localhost:4000/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, stock: +stock, price: +price })
    })
      .then(r => r.json())
      .then(() => {
        setName("");
        setStock("");
        setPrice("");
        loadProducts();
      })
      .catch(err => console.error("Error adding product:", err));
  };

  const updateProduct = (id) => {
    if (!edit[id]) return;
    fetch(`http://localhost:4000/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(edit[id])
    })
      .then(r => r.json())
      .then(() => {
        loadProducts();
        setEdit(e => {
          const newEdit = { ...e };
          delete newEdit[id];
          return newEdit;
        });
      })
      .catch(err => console.error("Error updating product:", err));
  };

  const deleteProduct = (id) => {
    if (!window.confirm("Delete this item?")) return;
    fetch(`http://localhost:4000/products/${id}`, {
      method: "DELETE"
    })
      .then(r => r.json())
      .then(loadProducts)
      .catch(err => console.error("Error deleting product:", err));
  };

  const changeInvQty = (id, val) => {
    if (val < 1) return;
    setCartQty(q => ({ ...q, [id]: val }));
  };

  const handleEditChange = (id, field, value) => {
    setEdit(e => ({
      ...e,
      [id]: { ...e[id], [field]: value }
    }));
  };

  /* ===== CART LOGIC ===== */
  const addToCart = (p) => {
    const qty = cartQty[p.id] || 1;
    if (qty > p.stock) return alert("Not enough stock");
    setCart(c => {
      const e = c.find(i => i.id === p.id);
      if (e) {
        if (e.qty + qty > p.stock) return c;
        return c.map(i =>
          i.id === p.id ? { ...i, qty: i.qty + qty } : i
        );
      }
      return [...c, { id: p.id, name: p.name, price: p.price, qty }];
    });
  };

  const inc = id =>
    setCart(c => c.map(i => (i.id === id ? { ...i, qty: i.qty + 1 } : i)));

  const dec = id =>
    setCart(c =>
      c.map(i => (i.id === id ? { ...i, qty: i.qty - 1 } : i)).filter(i => i.qty > 0)
    );

  const remove = id => setCart(c => c.filter(i => i.id !== id));

  /* ===== TOTALS ===== */
  const subTotal = cart.reduce((s, i) => s + i.qty * i.price, 0);
  const tax = +(subTotal * GST_RATE).toFixed(2);
  const total = +(subTotal + tax).toFixed(2);

  /* ===== INVENTORY SEARCH ===== */
  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  /* ===== CHECKOUT + RECEIPT ===== */
  const checkout = async () => {
    if (!cart.length) return;
    try {
      const res = await fetch("http://localhost:4000/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart, subTotal, tax, total })
      });
      const data = await res.json();
      if (data.success) {
        printBill(data.billId);
        setCart([]);
        loadProducts();
        loadRecentBills();
      } else {
        alert("Checkout failed - insufficient stock");
      }
    } catch (err) {
      console.error("Error during checkout:", err);
      alert("Checkout failed");
    }
  };

  const printBill = (billId) => {
    const w = window.open("", "Bill");
    w.document.write(`
      <html>
        <body>
          <pre>
${shop.shopName}
${shop.address1}
${shop.address2}
${shop.city}
---------------------
Bill No: ${billId}
${new Date().toLocaleString()}
---------------------
${cart.map(i => `${i.name}  ${i.qty} x ${i.price} = ${i.qty * i.price}`).join("\n")}
---------------------
Sub Total: ${subTotal}
GST: ${tax}
TOTAL: ${total}
---------------------
Thank You
Visit Again
          </pre>
        </body>
      </html>
    `);
    w.document.close();
  };

  return (
    <div style={{ padding: 20, fontFamily: "Arial" }}>
      <h1>Nutonium POS</h1>

      {/* SHOP DETAILS */}
      <div style={{ marginBottom: 30 }}>
        <h2>Shop Details</h2>
        <input
          placeholder="Shop Name"
          value={shop.shopName}
          onChange={e => setShop({ ...shop, shopName: e.target.value })}
        />
        <input
          placeholder="Address Line 1"
          value={shop.address1}
          onChange={e => setShop({ ...shop, address1: e.target.value })}
        />
        <input
          placeholder="Address Line 2"
          value={shop.address2}
          onChange={e => setShop({ ...shop, address2: e.target.value })}
        />
        <input
          placeholder="City"
          value={shop.city}
          onChange={e => setShop({ ...shop, city: e.target.value })}
        />
        <button
          onClick={() =>
            fetch("http://localhost:4000/settings", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(shop)
            })
          }
        >
          Save Shop
        </button>
      </div>

      {/* ADD PRODUCT */}
      <div style={{ marginBottom: 30 }}>
        <h2>Add New Product</h2>
        <input
          placeholder="Name"
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <input
          placeholder="Stock"
          type="number"
          value={stock}
          onChange={e => setStock(e.target.value)}
        />
        <input
          placeholder="Price"
          type="number"
          value={price}
          onChange={e => setPrice(e.target.value)}
        />
        <button onClick={addInventoryItem}>Add</button>
      </div>

      {/* INVENTORY */}
      <div style={{ marginBottom: 30 }}>
        <h2>Inventory</h2>
        <input
          placeholder="Search..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ marginBottom: 10, padding: 6, width: 250 }}
        />
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th style={th}>Item</th>
              <th style={th}>Stock</th>
              <th style={th}>Price</th>
              <th style={th}>Qty</th>
              <th style={th}>Action</th>
              <th style={th}>Manage</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map(p => (
              <tr key={p.id}>
                <td style={td}>
                  {edit[p.id] ? (
                    <input
                      value={edit[p.id].name || p.name}
                      onChange={e => handleEditChange(p.id, "name", e.target.value)}
                    />
                  ) : (
                    p.name
                  )}
                </td>
                <td style={td}>
                  {edit[p.id] ? (
                    <input
                      type="number"
                      value={edit[p.id].stock ?? p.stock}
                      onChange={e => handleEditChange(p.id, "stock", +e.target.value)}
                    />
                  ) : (
                    p.stock
                  )}
                </td>
                <td style={td}>
                  {edit[p.id] ? (
                    <input
                      type="number"
                      value={edit[p.id].price ?? p.price}
                      onChange={e => handleEditChange(p.id, "price", +e.target.value)}
                    />
                  ) : (
                    `₹${p.price}`
                  )}
                </td>
                <td style={td}>
                  <button onClick={() => changeInvQty(p.id, cartQty[p.id] - 1)}>-</button>
                  <input
                    type="number"
                    value={cartQty[p.id] || 1}
                    onChange={e => changeInvQty(p.id, +e.target.value)}
                    style={{ width: 50, textAlign: "center" }}
                  />
                  <button onClick={() => changeInvQty(p.id, cartQty[p.id] + 1)}>+</button>
                </td>
                <td style={td}>
                  <button onClick={() => addToCart(p)}>Add</button>
                </td>
                <td style={td}>
                  {edit[p.id] ? (
                    <button onClick={() => updateProduct(p.id)}>💾</button>
                  ) : (
                    <button onClick={() => setEdit({ ...edit, [p.id]: { ...p } })}>✏️</button>
                  )}
                  <button onClick={() => deleteProduct(p.id)}>🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* CART */}
      <div style={{ marginBottom: 30 }}>
        <h2>Cart</h2>
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th style={th}>Item</th>
              <th style={th}>Price</th>
              <th style={th}>Qty</th>
              <th style={th}>Total</th>
              <th style={th}>Remove</th>
            </tr>
          </thead>
          <tbody>
            {cart.map(i => (
              <tr key={i.id}>
                <td style={td}>{i.name}</td>
                <td style={td}>₹{i.price}</td>
                <td style={td}>
                  <button onClick={() => dec(i.id)}>-</button>
                  {i.qty}
                  <button onClick={() => inc(i.id)}>+</button>
                </td>
                <td style={td}>₹{i.qty * i.price}</td>
                <td style={td}>
                  <button onClick={() => remove(i.id)}>❌</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>Total: ₹{total}</h3>
        <button onClick={checkout}>Checkout</button>
      </div>

      {/* RECENT BILLS */}
      <div style={{ marginBottom: 30 }}>
        <h2>Recent Bills</h2>
        {recentBills.map(b => (
          <div key={b.id} style={{ marginBottom: 10 }}>
            Bill #{b.id} ₹{b.total} <Link to={`/bill/${b.id}`}>View</Link>
          </div>
        ))}
      </div>

      {/* VIEW ALL BILLS BUTTON */}
      <button
        onClick={() => {
          if (!showAllBills) loadAllBills();
          setShowAllBills(!showAllBills);
        }}
      >
        {showAllBills ? "Hide All Bills" : "View All Bills"}
      </button>

      {/* ALL BILLS LIST */}
      {showAllBills && (
        <div style={{ marginTop: 20 }}>
          {allBills.map(b => {
            const items = parseItems(b.items);
            return (
              <div key={b.id} style={{ marginBottom: 20, border: "1px solid #ccc", padding: 10 }}>
                <h3>Bill #{b.id} ₹{b.total}</h3>
                <p>{new Date(b.created_at).toLocaleString()}</p>
                <details>
                  <summary>View Items</summary>
                  <table style={{ borderCollapse: "collapse", width: "100%" }}>
                    <thead>
                      <tr>
                        <th style={th}>Item</th>
                        <th style={th}>Price</th>
                        <th style={th}>Qty</th>
                        <th style={th}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((i, idx) => (
                        <tr key={idx}>
                          <td style={td}>{i.name}</td>
                          <td style={td}>₹{i.price}</td>
                          <td style={td}>{i.qty}</td>
                          <td style={td}>₹{i.price * i.qty}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p>Sub Total: ₹{b.sub_total}</p>
                  <p>GST (5%): ₹{b.tax}</p>
                  <p>Grand Total: ₹{b.total}</p>
                </details>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MainPOS;