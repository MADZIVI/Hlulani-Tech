import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar.jsx";
import { Table, Modal, IconButton } from "../components/AdminTable.jsx";
import { Button, ErrorBanner, Field } from "../components/FormControls.jsx";
import client from "../api/client";
import { useAuth } from "../context/AuthContext.jsx";

const emptyForm = { name: "", email: "", password: "", role: "user" };

export default function UsersAdmin() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // "create" | user object | null
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    load();
  }, []);

  function load() {
    setLoading(true);
    client
      .get("/users")
      .then((res) => setUsers(res.data.users))
      .finally(() => setLoading(false));
  }

  function openCreate() {
    setForm(emptyForm);
    setError("");
    setModal("create");
  }

  function openEdit(u) {
    setForm({ name: u.name, email: u.email, password: "", role: u.role });
    setError("");
    setModal(u);
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      if (modal === "create") {
        await client.post("/users", form);
      } else {
        const patch = { ...form };
        if (!patch.password) delete patch.password;
        await client.put(`/users/${modal.id}`, patch);
      }
      setModal(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save this user.");
    }
  }

  async function remove(u) {
    if (!confirm(`Delete ${u.email}? This cannot be undone.`)) return;
    await client.delete(`/users/${u.id}`);
    load();
  }

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <main style={{ flex: 1, padding: "32px 40px", maxWidth: 1100 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 22 }}>
          <div>
            <h1 style={{ fontFamily: "var(--ht-font-display)", fontSize: 26, margin: "0 0 6px" }}>Users</h1>
            <p style={{ color: "var(--ht-text-dim)", margin: 0, fontSize: 14 }}>Manage who can sign in and their access level.</p>
          </div>
          <Button full={false} onClick={openCreate}>
            + New user
          </Button>
        </div>

        {loading ? (
          <div style={{ color: "var(--ht-text-dim)" }}>Loading…</div>
        ) : (
          <Table
            columns={[
              { key: "name", label: "Name" },
              { key: "email", label: "Email" },
              {
                key: "role",
                label: "Role",
                render: (u) => (
                  <span style={{ color: u.role === "admin" ? "var(--ht-signal)" : "var(--ht-text-dim)", fontWeight: 600, fontSize: 12 }}>
                    {u.role.toUpperCase()}
                  </span>
                ),
              },
              { key: "createdAt", label: "Created", render: (u) => new Date(u.createdAt).toLocaleDateString() },
            ]}
            rows={users}
            renderActions={(u) => (
              <>
                <IconButton onClick={() => openEdit(u)}>Edit</IconButton>
                <IconButton onClick={() => remove(u)} disabled={u.id === me.id} style={{ color: "var(--ht-error)" }}>
                  Delete
                </IconButton>
              </>
            )}
          />
        )}
      </main>

      {modal && (
        <Modal title={modal === "create" ? "New user" : `Edit ${modal.email}`} onClose={() => setModal(null)}>
          <form onSubmit={submit}>
            <ErrorBanner message={error} />
            <Field label="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Field label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Field
              label={modal === "create" ? "Password" : "New password (leave blank to keep current)"}
              type="password"
              required={modal === "create"}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <label style={{ display: "block", marginBottom: 16 }}>
              <span style={{ display: "block", fontSize: 13, color: "var(--ht-text-dim)", marginBottom: 6 }}>Role</span>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                style={{
                  width: "100%",
                  padding: "11px 13px",
                  background: "var(--ht-panel)",
                  border: "1px solid var(--ht-border)",
                  borderRadius: "var(--ht-radius-sm)",
                  color: "var(--ht-text)",
                  fontSize: 14,
                }}
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <Button type="submit">{modal === "create" ? "Create user" : "Save changes"}</Button>
          </form>
        </Modal>
      )}
    </div>
  );
}
