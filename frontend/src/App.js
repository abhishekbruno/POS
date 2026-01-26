import { Routes, Route } from "react-router-dom";
import MainPOS from "./MainPOS";
import BillDetails from "./BillDetails";

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainPOS />} />
      <Route path="/bill/:id" element={<BillDetails />} />
    </Routes>
  );
}

export default App;
