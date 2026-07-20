import { NavLink } from "react-router-dom";
import { LogoMark } from "./AuthLayout.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const linkStyle = ({ isActive }) => ({
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "10px 12px",
  borderRadius: "var(--ht-radius-sm)",
  fontSize: 14,
  fontWeight: 500,
  color: isActive ? "var(--ht-text)" : "var(--ht-text-dim)",
  background: isActive ? "var(--ht-panel-raised)" : "transparent",
  border: isActive ? "1px solid var(--ht-border)" : "1px solid transparent",
  textDecoration: "none",
});

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside
      style={{
        width: 240,
        flexShrink: 0,
        borderRight: "1px solid var(--ht-border-soft)",
        display: "flex",
        flexDirection: "column",
        padding: 20,
        height: "100vh",
        position: "sticky",
        top: 0,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 32, padding: "0 4px" }}>
        <LogoMark size={22} />
        <span style={{ fontFamily: "var(--ht-font-display)", fontWeight: 700, fontSize: 17 }}>Honest Tech</span>
      </div>

      <nav style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
        <NavLink to="/dashboard" style={linkStyle}>
          ⌁ Dashboard
        </NavLink>
        {user?.role === "admin" && (
          <>
            <div style={{ fontSize: 11, color: "var(--ht-text-faint)", padding: "16px 12px 6px", letterSpacing: "0.08em" }}>
              ADMIN
            </div>
            <NavLink to="/admin/users" style={linkStyle}>
              ◈ Users
            </NavLink>
            <NavLink to="/admin/logs" style={linkStyle}>
              ▤ Activity Logs
            </NavLink>
          </>
        )}
      </nav>

      <div style={{ borderTop: "1px solid var(--ht-border-soft)", paddingTop: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{user?.name}</div>
        <div style={{ fontSize: 12, color: "var(--ht-text-dim)", marginBottom: 12 }}>
          {user?.email} · <span style={{ color: "var(--ht-signal)" }}>{user?.role}</span>
        </div>
        <button
          onClick={logout}
          style={{
            width: "100%",
            padding: "8px 10px",
            background: "transparent",
            border: "1px solid var(--ht-border)",
            borderRadius: "var(--ht-radius-sm)",
            color: "var(--ht-text-dim)",
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
