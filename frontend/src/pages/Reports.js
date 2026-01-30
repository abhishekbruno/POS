import { useState } from "react";

export default function Reports() {
  const [date, setDate] = useState("");
  const [report, setReport] = useState(null);

  const fetchReport = async () => {
    if (!date) return;

    const res = await fetch(
      `http://localhost:4000/reports/daily?date=${date}`
    );
    const data = await res.json();
    setReport(data);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>📊 Daily Sales Report</h2>

      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />

      <button onClick={fetchReport} style={{ marginLeft: "10px" }}>
        View Report
      </button>

      {report && (
        <div style={{ marginTop: "20px" }}>
          <p><b>Date:</b> {report.date}</p>
          <p><b>Total Bills:</b> {report.totalBills}</p>
          <p><b>Total Sales:</b> ₹{report.totalSales}</p>
          <p><b>Items Sold:</b> {report.itemsSold}</p>
        </div>
      )}
    </div>
  );
}
