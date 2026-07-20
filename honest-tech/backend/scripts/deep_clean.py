#!/usr/bin/env python3
"""Tool 1 - System Deep Clean: logs, temp, cache and GPU shader cache."""
import platform
import tempfile
from pathlib import Path

from common import Report, base_arg_parser, clean_directory, get_system_snapshot


def target_dirs():
    system = platform.system()
    home = Path.home()
    targets = {"Temp files": Path(tempfile.gettempdir())}

    if system == "Windows":
        targets["Windows Logs"] = Path("C:/Windows/Logs")
        targets["Prefetch"] = Path("C:/Windows/Prefetch")
        targets["Browser cache (Chrome)"] = home / "AppData/Local/Google/Chrome/User Data/Default/Cache"
        targets["GPU shader cache (NVIDIA)"] = home / "AppData/Local/NVIDIA/DXCache"
        targets["GPU shader cache (AMD)"] = home / "AppData/Local/AMD/DxCache"
    elif system == "Darwin":
        targets["User caches"] = home / "Library/Caches"
        targets["System logs"] = Path("/private/var/log")
        targets["GPU shader cache"] = home / "Library/Caches/com.apple.metal"
    else:  # Linux
        targets["User cache"] = home / ".cache"
        targets["System logs (user-readable)"] = Path("/var/log")
        targets["GPU shader cache (Mesa)"] = home / ".cache/mesa_shader_cache"

    return targets


def main():
    args = base_arg_parser("System Deep Clean").parse_args()
    report = Report("System Deep Clean", args.dry_run)

    for label, path in target_dirs().items():
        clean_directory(report, label, path, args.dry_run)

    report.step("System snapshot", "ok", "Captured post-clean system state", get_system_snapshot())
    report.finish(args.json)


if __name__ == "__main__":
    main()
