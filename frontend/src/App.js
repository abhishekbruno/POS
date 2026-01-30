import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import AddProduct from "./pages/AddProduct";
import SalesSummary from "./pages/SalesSummary";
import ProfitDetails from "./pages/ProfitDetails";
import Reports from "./pages/Reports";



import MainPOS from "./pages/MainPOS";
import AllBills from "./pages/AllBills";
import BillDetails from "./pages/BillDetails";
import Sidebar from "./components/Sidebar";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      {/* TOP BAR */}
      <div
        style={{
          height: 50,
          background: "#020617",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          padding: "0 16px"
        }}
      >
        <button
  onClick={() => setSidebarOpen(true)}
  style={{
    fontSize: 22,
    background: "none",
    color: "#fff",
    border: "none",
    outline: "none",
    boxShadow: "none",
    cursor: "pointer",
    marginRight: 12
  }}
>
  ☰
</button>

    
        <strong>Nutonium POS</strong>
      </div>

      {/* SLIDE SIDEBAR */}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />


      {/* MAIN CONTENT — FULL WIDTH */}
      <div style={{ padding: 20 }}>
        <Routes>
         <Route path="/profit" element={<ProfitDetails />} />
         <Route path="/reports" element={<Reports />} />


         
          <Route path="/" element={<MainPOS />} />
          <Route path="/add-product" element={<AddProduct />} />
          <Route path="/sales" element={<SalesSummary />} />
          <Route path="/bills" element={<AllBills />} />
          <Route path="/bill/:id" element={<BillDetails />} />
        </Routes>
      </div>
    </>
  );
}

export default App;
