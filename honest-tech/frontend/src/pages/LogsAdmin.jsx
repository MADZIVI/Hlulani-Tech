import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar.jsx";
import { Table, Modal, IconButton } from "../components/AdminTable.jsx";
import { Button, ErrorBanner, Field } from "../components/FormControls.jsx";
import client from "../api/client";

const statusColor = { success: "var(--ht-signal)", error: "var(--ht-error)", running: "var(--ht-info)" };

export default function LogsAdmin() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    load();
  }, []);

  function load() {
    setLoading(true);
    client
      .get("/logs")
      .then((res) => setLogs(res.data.logs))
      .finally(() => setLoading(false));
  }

  function openEdit(log) {
    setMessage(log.message);
    setError("");
    setEditing(log);
  }

  async function saveEdit(e) {
    e.preventDefault();
    try {
      await client.put(`/logs/${editing.id}`, { message });
      setEditing(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update this log entry.");
    }
  }

  async function remove(log) {
    if (!confirm("Delete this log entry?")) return;
    await client.delete(`/logs/${log.id}`);
    load();
  }

  async function clearAll() {
    if (!confirm("Clear ALL activity logs? This cannot be undone.")) return;
    await client.delete("/logs");
    load();
  }

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <main style={{ flex: 1, padding: "32px 40px", maxWidth: 1200 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 22 }}>
          <div>
            <h1 style={{ fontFamily: "var(--ht-font-display)", fontSize: 26, margin: "0 0 6px" }}>Activity Logs</h1>
            <p style={{ color: "var(--ht-text-dim)", margin: 0, fontSize: 14 }}>Every tool run, by every user, with a full result trail.</p>
          </div>
          <Button full={false} variant="danger" onClick={clearAll}>
            Clear all
          </Button>
        </div>

        {loading ? (
          <div style={{ color: "var(--ht-text-dim)" }}>Loading…</div>
        ) : (
          <Table
            columns={[
              { key: "toolName", label: "Tool" },
              { key: "userEmail", label: "Run by" },
              {
                key: "status",
                label: "Status",
                render: (l) => (
                  <span style={{ color: statusColor[l.status] || "var(--ht-text-dim)", fontWeight: 600, fontSize: 12 }}>
                    {l.status.toUpperCase()}
                  </span>
                ),
              },
              { key: "message", label: "Message" },
              { key: "createdAt", label: "When", render: (l) => new Date(l.createdAt).toLocaleString() },
            ]}
            rows={logs}
            renderActions={(l) => (
              <>
                <IconButton onClick={() => openEdit(l)}>Edit</IconButton>
                <IconButton onClick={() => remove(l)} style={{ color: "var(--ht-error)" }}>
                  Delete
                </IconButton>
              </>
            )}
          />
        )}
      </main>

      {editing && (
        <Modal title="Edit log message" onClose={() => setEditing(null)}>
          <form onSubmit={saveEdit}>
            <ErrorBanner message={error} />
            <Field label="Message" required value={message} onChange={(e) => setMessage(e.target.value)} />
            <Button type="submit">Save changes</Button>
          </form>
        </Modal>
      )}
    </div>
  );
}
