import { useAuth } from "../../context/AuthContext";

export default function Topbar({ title }) {
  const { user } = useAuth();
  
  return (
    <header style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: "32px",
    }}>
      <h1 style={{ margin: 0, fontSize: "1.6rem", fontWeight: 700, color: "#1e293b" }}>
        {title}
      </h1>
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
      }}>
        <span style={{ color: "#64748b", fontSize: "0.9rem", textTransform: 'capitalize' }}>
          {user?.role || "Pharmacist"}
        </span>
        <div style={{
          width: "38px",
          height: "38px",
          borderRadius: "50%",
          background: "linear-gradient(135deg, #38bdf8, #6366f1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#fff",
          fontWeight: 700,
          fontSize: "1rem",
        }}>
          {user?.name?.[0]?.toUpperCase() || "P"}
        </div>
      </div>
    </header>
  );
}
