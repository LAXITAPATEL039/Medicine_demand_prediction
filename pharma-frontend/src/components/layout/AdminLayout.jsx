import AdminSidebar from "./AdminSidebar";
import Topbar from "./Topbar";

export default function AdminLayout({ children, title }) {
  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'Inter', sans-serif" }}>
      <AdminSidebar />
      <main style={{
        flex: 1,
        background: "#f1f5f9",
        padding: "32px",
        overflowY: "auto",
      }}>
        <Topbar title={title} />
        {children}
      </main>
    </div>
  );
}
