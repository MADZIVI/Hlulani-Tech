import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";
import StatusStrip from "../components/StatusStrip.jsx";
import ToolCard from "../components/ToolCard.jsx";
import RunResultPanel from "../components/RunResultPanel.jsx";
import client from "../api/client";
import { useAuth } from "../context/AuthContext.jsx";

export default function Dashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [tools, setTools] = useState([]);
  const [snapshot, setSnapshot] = useState(null);
  const [snapshotLoading, setSnapshotLoading] = useState(true);
  const [runningId, setRunningId] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    client.get("/tools").then((res) => setTools(res.data.tools));
    refreshStatus();
  }, []);

  async function refreshStatus() {
    setSnapshotLoading(true);
    try {
      const res = await client.post("/tools/10/run");
      setSnapshot(res.data.result?.steps?.[0]?.data || null);
    } catch {
      setSnapshot(null);
    } finally {
      setSnapshotLoading(false);
    }
  }

  async function runTool(tool) {
    if (tool.id === 11) {
      logout();
      navigate("/login");
      return;
    }
    setRunningId(tool.id);
    try {
      const res = await client.post(`/tools/${tool.id}/run`);
      setResult({ toolName: tool.name, dryRun: res.data.dryRun, data: res.data });
      if (tool.id === 10) {
        setSnapshot(res.data.result?.steps?.[0]?.data || null);
      } else {
        refreshStatus();
      }
    } catch (err) {
      setResult({
        toolName: tool.name,
        error: err.response?.data?.message || "The tool run failed. Check the activity logs for detail.",
      });
    } finally {
      setRunningId(null);
    }
  }

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <main style={{ flex: 1, padding: "32px 40px", maxWidth: 1200 }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: "var(--ht-font-display)", fontSize: 26, margin: "0 0 6px" }}>System Dashboard</h1>
          <p style={{ color: "var(--ht-text-dim)", margin: 0, fontSize: 14 }}>
            Run diagnostics and optimizations, and see exactly what each tool changed.
          </p>
        </div>

        <StatusStrip snapshot={snapshot} loading={snapshotLoading} />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: 16,
          }}
        >
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} onRun={runTool} running={runningId === tool.id} />
          ))}
        </div>
      </main>
      <RunResultPanel result={result} onClose={() => setResult(null)} />
    </div>
  );
}
