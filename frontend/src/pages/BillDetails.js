import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

const th = { padding: 6, border: "1px solid #ccc", background: "#f3f3f3" };
const td = { padding: 6, border: "1px solid #ccc" };

export default function BillDetails() {
  const { id } = useParams();
  const [bill, setBill] = useState(null);

  useEffect(() => {
    fetch("http://localhost:4000/bills")
      .then(r => r.json())
      .then(data => {
        const found = data.find(b => b.id === Number(id));
        setBill(found);
      });
  }, [id]);

  if (!bill) return <h2 style={{ padding: 20 }}>Loading bill...</h2>;

  const items = JSON.parse(bill.items);

  return (
    <div style={{ padding: 20, fontFamily: "Arial" }}>
      <Link to="/">⬅ Back to POS</Link>

      <h1>Bill #{bill.id}</h1>
      <p>{new Date(bill.created_at).toLocaleString()}</p>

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

      <p>Sub Total: ₹{bill.sub_total}</p>
      <p>GST (5%): ₹{bill.tax}</p>
      <h2>Grand Total: ₹{bill.total}</h2>

      <button onClick={() => window.print()}>🖨 Print Bill</button>
    </div>
  );
}
