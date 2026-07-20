"""
Shared helpers for Honest Tech's system management scripts.

Design goals:
- Every script accepts --dry-run (report only, change nothing) and --json
  (machine-readable output for the Node backend).
- Destructive actions (deleting files, changing registry values) are only
  ever attempted when --dry-run is NOT passed, and each one is wrapped in
  its own try/except so one failure doesn't abort the whole run.
- Scripts must run without crashing on Windows, macOS and Linux even though
  some actions (e.g. registry tweaks) are Windows-only - on other platforms
  those actions are reported as "skipped: not applicable on this OS".
"""
import argparse
import json
import platform
import shutil
import sys
import time
from pathlib import Path

try:
    import psutil  # type: ignore
except ImportError:  # pragma: no cover
    psutil = None


def base_arg_parser(description: str) -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=description)
    parser.add_argument("--dry-run", action="store_true", help="Report actions without performing them")
    parser.add_argument("--json", action="store_true", help="Emit machine-readable JSON to stdout")
    return parser


class Report:
    """Collects a list of step results and prints them as JSON or text."""

    def __init__(self, tool_name: str, dry_run: bool):
        self.tool_name = tool_name
        self.dry_run = dry_run
        self.started_at = time.time()
        self.steps = []
        self.errors = []

    def step(self, name: str, status: str, detail: str = "", data=None):
        self.steps.append(
            {
                "name": name,
                "status": status,  # ok | skipped | error
                "detail": detail,
                "data": data,
            }
        )
        if status == "error":
            self.errors.append(f"{name}: {detail}")

    def finish(self, as_json: bool):
        payload = {
            "tool": self.tool_name,
            "dryRun": self.dry_run,
            "os": platform.system(),
            "durationMs": round((time.time() - self.started_at) * 1000, 1),
            "steps": self.steps,
            "success": len(self.errors) == 0,
        }
        if as_json:
            print(json.dumps(payload, indent=2, default=str))
        else:
            print(f"== {self.tool_name} ({'DRY RUN' if self.dry_run else 'LIVE'}) ==")
            for s in self.steps:
                print(f"[{s['status'].upper():7}] {s['name']} - {s['detail']}")
        sys.exit(0 if payload["success"] else 1)


def dir_size_bytes(path: Path) -> int:
    total = 0
    try:
        for p in path.rglob("*"):
            try:
                if p.is_file():
                    total += p.stat().st_size
            except (OSError, PermissionError):
                continue
    except (OSError, PermissionError):
        pass
    return total


def human_bytes(n: float) -> str:
    for unit in ["B", "KB", "MB", "GB", "TB"]:
        if abs(n) < 1024:
            return f"{n:.1f}{unit}"
        n /= 1024
    return f"{n:.1f}PB"


def clean_directory(report: Report, label: str, path: Path, dry_run: bool, pattern: str = "*"):
    """Remove files matching pattern inside `path`. Never deletes the directory itself."""
    if not path.exists():
        report.step(label, "skipped", f"{path} does not exist on this system")
        return
    freed = 0
    removed = 0
    failed = 0
    try:
        for item in path.glob(pattern):
            try:
                size = item.stat().st_size if item.is_file() else dir_size_bytes(item)
                if not dry_run:
                    if item.is_dir():
                        shutil.rmtree(item, ignore_errors=True)
                    else:
                        item.unlink(missing_ok=True)
                freed += size
                removed += 1
            except (PermissionError, OSError):
                failed += 1
                continue
        verb = "Would free" if dry_run else "Freed"
        detail = f"{verb} {human_bytes(freed)} across {removed} item(s)" + (
            f", {failed} skipped (in use/permission)" if failed else ""
        )
        report.step(label, "ok", detail, {"freedBytes": freed, "itemsRemoved": removed, "itemsFailed": failed})
    except (PermissionError, OSError) as e:
        report.step(label, "error", str(e))


def get_system_snapshot() -> dict:
    """Read-only snapshot of CPU/memory/disk/network - safe on every OS."""
    snapshot = {
        "platform": platform.platform(),
        "python": platform.python_version(),
    }
    if psutil is None:
        snapshot["warning"] = "psutil not installed - install with `pip install psutil` for full metrics"
        return snapshot

    snapshot["cpu"] = {
        "percent": psutil.cpu_percent(interval=0.3),
        "cores_logical": psutil.cpu_count(logical=True),
        "cores_physical": psutil.cpu_count(logical=False),
    }
    vm = psutil.virtual_memory()
    snapshot["memory"] = {
        "totalBytes": vm.total,
        "usedBytes": vm.used,
        "percent": vm.percent,
    }
    disk = psutil.disk_usage("/")
    snapshot["disk"] = {
        "totalBytes": disk.total,
        "usedBytes": disk.used,
        "percent": disk.percent,
    }
    net = psutil.net_io_counters()
    snapshot["network"] = {
        "bytesSent": net.bytes_sent,
        "bytesRecv": net.bytes_recv,
    }
    try:
        snapshot["bootTimeSeconds"] = psutil.boot_time()
    except Exception:
        pass
    return snapshot
