import { Link } from "react-router-dom";

function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Overlay */}
      {open && (
        <div
          onClick={onClose}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.3)",
            zIndex: 998
          }}
        />
      )}

      {/* Sidebar */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          height: "100vh",
          width: 260,
          background: "#020617",
          color: "#fff",
          padding: 20,
          boxSizing: "border-box",
          transform: open ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.25s ease",
          zIndex: 999
        }}
      >
        <h3 style={{ marginTop: 0 }}>Menu</h3>

        <nav style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Link to="/" onClick={onClose} style={linkStyle}>
            POS
          </Link>
          <Link to="/profit" onClick={onClose} style={linkStyle}>
          Profit Summary
          </Link>
          <Link to="/reports">Daily Report</Link>
          <Link to="/add-product" onClick={onClose} style={linkStyle}>
          Add Product
          </Link>
          <Link to="/bills" onClick={onClose} style={linkStyle}>
            All Bills
          </Link>
          <Link to="/sales" onClick={onClose} style={linkStyle}>
          Sales Summary
          </Link>


        </nav>
      </div>
    </>
  );
}

const linkStyle = {
  color: "#fff",
  textDecoration: "none",
  padding: "8px 0"
};

export default Sidebar;
