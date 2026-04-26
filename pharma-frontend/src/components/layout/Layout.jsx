import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function Layout({ children, title }) {
  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'Inter', sans-serif" }}>
      <Sidebar />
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
