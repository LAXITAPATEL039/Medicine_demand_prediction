import Layout from "../../components/layout/Layout";

export default function License() {
  return (
    <Layout title="License">
      <div style={{
        background: "#fff",
        borderRadius: "12px",
        padding: "32px",
        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
        maxWidth: "600px",
      }}>
        <h3 style={{ margin: "0 0 24px", color: "#1e293b" }}>Pharmacy License Details</h3>

        {[
          { label: "License Number", value: "PH-2024-00421" },
          { label: "Pharmacy Name", value: "MediCare Pharmacy" },
          { label: "Owner Name", value: "Dr. A. Patel" },
          { label: "Issue Date", value: "01 Jan 2024" },
          { label: "Expiry Date", value: "31 Dec 2026" },
          { label: "Status", value: "Active" },
        ].map((row) => (
          <div key={row.label} style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "14px 0",
            borderBottom: "1px solid #f1f5f9",
            fontSize: "0.9rem",
          }}>
            <span style={{ color: "#64748b", fontWeight: 500 }}>{row.label}</span>
            <span style={{
              color: row.value === "Active" ? "#10b981" : "#1e293b",
              fontWeight: row.value === "Active" ? 700 : 500,
            }}>
              {row.value}
            </span>
          </div>
        ))}

        <button style={{
          marginTop: "28px",
          padding: "12px 28px",
          background: "linear-gradient(135deg, #38bdf8, #6366f1)",
          color: "#fff",
          border: "none",
          borderRadius: "8px",
          fontWeight: 600,
          fontSize: "0.95rem",
          cursor: "pointer",
        }}>
          Renew License
        </button>
      </div>
    </Layout>
  );
}
