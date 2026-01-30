import { useEffect, useState } from "react";

function ProfitDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch("http://localhost:4000/profit/summary")
      .then(r => r.json())
      .then(setData);
  }, []);

  if (!data) return <p>Loading profit summary...</p>;

  const { totals } = data;

  return (
    <div>
      <h2>Profit Summary</h2>

      <p><strong>Total Investment:</strong> ₹{totals.totalInvestment}</p>
      <p><strong>Total Revenue:</strong> ₹{totals.totalRevenue}</p>
      <p><strong>Total Profit:</strong> ₹{totals.totalProfit}</p>
    </div>
  );
}

export default ProfitDashboard;
