
import { useEffect, useState } from "react";

function AddProduct() {
  const [name, setName] = useState("");
  const [stock, setStock] = useState("");
  const [price, setPrice] = useState("");
  const [products, setProducts] = useState([]);
  const [costPrice, setCostPrice] = useState("");

const loadProducts = () => {
  fetch("http://localhost:4000/products")
    .then(r => r.json())
    .then(setProducts);
};

useEffect(() => {
  loadProducts();
}, []);


  const addInventoryItem = () => {
  if (!name || !stock || !price) {
    alert("Please fill all fields");
    return;
  }

  fetch("http://localhost:4000/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      cost_price: Number(costPrice),
      stock: Number(stock),
      price: Number(price)
    })
  })
    .then(() => {
      alert("Product added");
      setName("");
      setCostPrice("");
      setStock("");
      setPrice("");
      loadProducts();
    })
    .catch(() => alert("Failed to add product"));
};


  return (
  <div>
    <h2>Add New Product</h2>

    <div style={{ display: "flex", gap: 8 }}>
      <input
        placeholder="Name"
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <input
  placeholder="Cost Price"
  type="number"
  value={costPrice}
  onChange={e => setCostPrice(e.target.value)}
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

    <hr style={{ margin: "30px 0" }} />

    <h2>Inventory Summary</h2>

    <table style={{ borderCollapse: "collapse", width: "100%" }}>
      <thead>
        <tr>
          <th style={{ border: "1px solid #ccc", padding: 6 }}>Item</th>
          <th style={{ border: "1px solid #ccc", padding: 6 }}>Stock</th>
          <th style={{ border: "1px solid #ccc", padding: 6 }}>Sold</th>
        </tr>
      </thead>
      <tbody>
        {products.map(p => (
          <tr key={p.id}  style={{
    backgroundColor:
      p.stock <= (p.min_stock ?? 5) ? "#ffe6e6" : "white"
  }}
>
            <td style={{ border: "1px solid #ccc", padding: 6 }}>{p.name}</td>
            <td style={{ border: "1px solid #ccc", padding: 6 }}>
  {p.stock}
  {p.stock <= (p.min_stock ?? 5) && (
    <span style={{ color: "red", fontWeight: "bold" }}>
      {" "}⚠ Low Stock
    </span>
  )}
</td>

            <td style={{ border: "1px solid #ccc", padding: 6 }}>
              {p.sold ?? 0}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
}

export default AddProduct;
