#!/usr/bin/env python3
"""Tool 3 - Performance Optimization Suite [ADVANCED].

Runs a multi-stage pass: disk cleanup, startup-item audit, memory pressure
check and a CPU load reading. This is the "run everything sensible" option;
individual tools (4, 5, 6) let the user apply the same categories on their own.
"""
import platform
import tempfile
from pathlib import Path

from common import Report, base_arg_parser, clean_directory, get_system_snapshot

try:
    import psutil  # type: ignore
except ImportError:
    psutil = None


def audit_startup_items(report: Report):
    """Read-only: lists processes that look like common auto-starting apps.
    We never disable anything automatically - that's surfaced to the user
    to action manually since it can break workflows if done blindly.
    """
    if psutil is None:
        report.step("Startup item audit", "skipped", "psutil not installed")
        return
    noisy_names = {"onedrive", "dropbox", "spotify", "discord", "steam", "teams", "slack"}
    found = []
    for proc in psutil.process_iter(["name"]):
        name = (proc.info.get("name") or "").lower()
        if any(n in name for n in noisy_names):
            found.append(name)
    detail = f"{len(found)} known auto-start apps currently running" if found else "No common auto-start apps detected running"
    report.step("Startup item audit", "ok", detail, {"found": sorted(set(found))})


def main():
    args = base_arg_parser("Performance Optimization Suite").parse_args()
    report = Report("Performance Optimization Suite [ADVANCED]", args.dry_run)

    # Stage 1: disk cleanup (temp only, kept conservative for the "suite")
    clean_directory(report, "Temp files", Path(tempfile.gettempdir()), args.dry_run)

    # Stage 2: startup audit (read-only, informational)
    audit_startup_items(report)

    # Stage 3: memory/CPU pressure snapshot
    if psutil:
        vm = psutil.virtual_memory()
        cpu = psutil.cpu_percent(interval=0.5)
        report.step(
            "Memory & CPU pressure",
            "ok",
            f"CPU {cpu}% | RAM {vm.percent}% used",
            {"cpuPercent": cpu, "memoryPercent": vm.percent},
        )
    else:
        report.step("Memory & CPU pressure", "skipped", "psutil not installed")

    # Stage 4: platform-specific note
    report.step(
        "Visual effects & registry",
        "skipped" if platform.system() != "Windows" else "ok",
        "Run tools 6 and 7 directly for visual-effects and registry tweaks",
    )

    report.step("Final snapshot", "ok", "System state after optimization pass", get_system_snapshot())
    report.finish(args.json)


if __name__ == "__main__":
    main()
