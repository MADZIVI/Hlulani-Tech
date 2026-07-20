#!/usr/bin/env python3
"""Tool 5 - Network Performance Boost: flush DNS cache, report adapter health."""
import platform
import subprocess

from common import Report, base_arg_parser

try:
    import psutil  # type: ignore
except ImportError:
    psutil = None


def flush_dns(report: Report, dry_run: bool):
    system = platform.system()
    cmd = None
    if system == "Windows":
        cmd = ["ipconfig", "/flushdns"]
    elif system == "Darwin":
        cmd = ["dscacheutil", "-flushcache"]
    else:
        cmd = ["resolvectl", "flush-caches"]

    if dry_run:
        report.step("Flush DNS cache", "ok", f"Would run: {' '.join(cmd)}")
        return
    try:
        subprocess.run(cmd, check=True, capture_output=True, timeout=15)
        report.step("Flush DNS cache", "ok", "DNS cache flushed")
    except FileNotFoundError:
        report.step("Flush DNS cache", "skipped", f"Command not available on this system: {cmd[0]}")
    except subprocess.CalledProcessError as e:
        report.step("Flush DNS cache", "error", str(e))
    except subprocess.TimeoutExpired:
        report.step("Flush DNS cache", "error", "Command timed out")


def report_adapters(report: Report):
    if psutil is None:
        report.step("Network adapters", "skipped", "psutil not installed")
        return
    stats = psutil.net_if_stats()
    adapters = [{"name": name, "isUp": s.isup, "speedMbps": s.speed} for name, s in stats.items()]
    up = sum(1 for a in adapters if a["isUp"])
    report.step("Network adapters", "ok", f"{up}/{len(adapters)} adapter(s) up", adapters)


def main():
    args = base_arg_parser("Network Performance Boost").parse_args()
    report = Report("Network Performance Boost", args.dry_run)

    flush_dns(report, args.dry_run)
    report_adapters(report)

    if psutil:
        net = psutil.net_io_counters()
        report.step(
            "Throughput since boot",
            "ok",
            f"Sent {net.bytes_sent // (1024**2)}MB / Received {net.bytes_recv // (1024**2)}MB",
            {"bytesSent": net.bytes_sent, "bytesRecv": net.bytes_recv},
        )

    report.finish(args.json)


if __name__ == "__main__":
    main()
