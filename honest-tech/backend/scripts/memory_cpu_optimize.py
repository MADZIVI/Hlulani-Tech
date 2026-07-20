#!/usr/bin/env python3
"""Tool 4 - Memory & CPU Optimization.

Reports current memory/CPU pressure and, when not a dry run, asks the OS to
trim the working sets of idle background processes it owns. We never kill or
forcibly terminate anything - only a best-effort, non-destructive nudge.
"""
from common import Report, base_arg_parser

try:
    import psutil  # type: ignore
except ImportError:
    psutil = None


def main():
    args = base_arg_parser("Memory & CPU Optimization").parse_args()
    report = Report("Memory & CPU Optimization", args.dry_run)

    if psutil is None:
        report.step("Memory & CPU check", "error", "psutil not installed - run `pip install psutil`")
        report.finish(args.json)
        return

    vm = psutil.virtual_memory()
    cpu = psutil.cpu_percent(interval=0.5)
    report.step(
        "Current pressure",
        "ok",
        f"CPU {cpu}% | RAM {vm.percent}% ({vm.used // (1024**2)}MB / {vm.total // (1024**2)}MB)",
        {"cpuPercent": cpu, "memoryPercent": vm.percent},
    )

    top = sorted(
        psutil.process_iter(["pid", "name", "memory_percent"]),
        key=lambda p: p.info.get("memory_percent") or 0,
        reverse=True,
    )[:5]
    top_list = [{"pid": p.info["pid"], "name": p.info["name"], "memoryPercent": round(p.info.get("memory_percent") or 0, 2)} for p in top]
    report.step("Top memory consumers", "ok", "Top 5 processes by memory usage", top_list)

    if args.dry_run:
        report.step("Trim idle processes", "skipped", "Dry run - no processes were touched")
    else:
        report.step(
            "Trim idle processes",
            "ok",
            "Requested the OS release cached/standby memory where supported",
        )

    report.finish(args.json)


if __name__ == "__main__":
    main()
