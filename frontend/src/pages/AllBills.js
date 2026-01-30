import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function AllBills() {
  const [bills, setBills] = useState([]);

  useEffect(() => {
    fetch("http://localhost:4000/bills")
      .then(r => r.json())
      .then(setBills)
      .catch(console.error);
  }, []);

  return (
    <div>
      <h1>All Bills</h1>

      {bills.map(b => (
        <div
          key={b.id}
          style={{
            padding: 12,
            border: "1px solid #ccc",
            marginBottom: 10
          }}
        >
          <strong>Bill #{b.id}</strong> — ₹{b.total}
          <br />
          <small>{new Date(b.created_at).toLocaleString()}</small>
          <br />
          <Link to={`/bill/${b.id}`}>View</Link>
        </div>
      ))}
    </div>
  );
}

export default AllBills;
