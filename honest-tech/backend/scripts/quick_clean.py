#!/usr/bin/env python3
"""Tool 2 - Quick System Clean: fast pass over just the essentials (temp + recycle/trash)."""
import platform
import tempfile
from pathlib import Path

from common import Report, base_arg_parser, clean_directory


def essential_targets():
    system = platform.system()
    home = Path.home()
    targets = {"Temp files": Path(tempfile.gettempdir())}

    if system == "Windows":
        targets["Recent items"] = home / "AppData/Roaming/Microsoft/Windows/Recent"
    elif system == "Darwin":
        targets["Trash"] = home / ".Trash"
    else:
        targets["Trash"] = home / ".local/share/Trash/files"

    return targets


def main():
    args = base_arg_parser("Quick System Clean").parse_args()
    report = Report("Quick System Clean", args.dry_run)

    for label, path in essential_targets().items():
        clean_directory(report, label, path, args.dry_run)

    report.step("Summary", "ok", "Essential cleanup pass complete - run Deep Clean for a thorough pass")
    report.finish(args.json)


if __name__ == "__main__":
    main()
