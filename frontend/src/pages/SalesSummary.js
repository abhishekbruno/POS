import { useEffect, useState } from "react";

function SalesSummary() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch("http://localhost:4000/sales/summary")
      .then(res => res.json())
      .then(setData)
      .catch(err => console.error(err));
  }, []);

  if (!data) return <p style={{ padding: 20 }}>Loading sales summary...</p>;

  return (
    <div style={{ padding: 20 }}>
      <h2>Sales Summary</h2>

      <p><strong>Total Bills:</strong> {data.totalBills}</p>
      <p><strong>Total Sales:</strong> ₹{data.totalSales}</p>
      <p><strong>Items Sold:</strong> {data.totalItemsSold}</p>

      <h3>Top Products</h3>
      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>Item</th>
            <th>Sold</th>
          </tr>
        </thead>
        <tbody>
          {data.topProducts.map(p => (
            <tr key={p.name}>
              <td>{p.name}</td>
              <td>{p.sold}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default SalesSummary;
