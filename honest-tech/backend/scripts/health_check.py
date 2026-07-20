#!/usr/bin/env python3
"""Tool 9 - System Health Check: full read-only diagnostic pass."""
from common import Report, base_arg_parser, get_system_snapshot, human_bytes

try:
    import psutil  # type: ignore
except ImportError:
    psutil = None


def main():
    args = base_arg_parser("System Health Check").parse_args()
    report = Report("System Health Check", args.dry_run)

    snapshot = get_system_snapshot()
    report.step("Platform", "ok", snapshot.get("platform", "unknown"))

    if psutil is None:
        report.step("Full diagnostics", "error", "psutil not installed - run `pip install psutil`")
        report.finish(args.json)
        return

    cpu = snapshot["cpu"]
    report.step(
        "CPU",
        "ok" if cpu["percent"] < 85 else "error",
        f"{cpu['percent']}% used across {cpu['cores_logical']} logical cores",
        cpu,
    )

    mem = snapshot["memory"]
    report.step(
        "Memory",
        "ok" if mem["percent"] < 90 else "error",
        f"{mem['percent']}% used ({human_bytes(mem['usedBytes'])} / {human_bytes(mem['totalBytes'])})",
        mem,
    )

    disk = snapshot["disk"]
    report.step(
        "Disk",
        "ok" if disk["percent"] < 90 else "error",
        f"{disk['percent']}% used ({human_bytes(disk['usedBytes'])} / {human_bytes(disk['totalBytes'])})",
        disk,
    )

    try:
        battery = psutil.sensors_battery()
        if battery:
            report.step(
                "Battery",
                "ok" if battery.percent > 15 or battery.power_plugged else "error",
                f"{battery.percent}%{' (plugged in)' if battery.power_plugged else ''}",
            )
        else:
            report.step("Battery", "skipped", "No battery detected (desktop system)")
    except Exception:
        report.step("Battery", "skipped", "Battery info unavailable on this system")

    uptime_s = None
    if "bootTimeSeconds" in snapshot:
        import time

        uptime_s = time.time() - snapshot["bootTimeSeconds"]
        hours = uptime_s / 3600
        report.step("Uptime", "ok", f"{hours:.1f} hours since last boot")

    proc_count = len(psutil.pids())
    report.step("Processes", "ok", f"{proc_count} processes running")

    report.finish(args.json)


if __name__ == "__main__":
    main()
