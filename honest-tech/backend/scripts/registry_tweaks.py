#!/usr/bin/env python3
"""Tool 7 - Registry Performance Tweaks (Windows only).

Applies a small, deliberately conservative set of well-known, reversible
performance tweaks. We do NOT touch security settings (firewall, defender,
UAC, etc). Before changing a value we back up the previous value to
backend/scripts/.registry_backup.json so tool 8 (Restore All Settings to
Default) can put everything back exactly as it was.
"""
import json
import platform
from pathlib import Path

from common import Report, base_arg_parser

BACKUP_FILE = Path(__file__).parent / ".registry_backup.json"

# Each tweak: (friendly name, hive, subkey, value name, new value, value type)
TWEAKS = [
    (
        "Reduce menu show delay",
        "HKEY_CURRENT_USER",
        "Control Panel\\Desktop",
        "MenuShowDelay",
        "0",
        "REG_SZ",
    ),
    (
        "Disable unneeded startup delay for tray apps",
        "HKEY_CURRENT_USER",
        "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Serialize",
        "StartupDelayInMSec",
        0,
        "REG_DWORD",
    ),
]


def load_backup():
    if BACKUP_FILE.exists():
        return json.loads(BACKUP_FILE.read_text())
    return {}


def save_backup(data):
    BACKUP_FILE.write_text(json.dumps(data, indent=2))


def main():
    args = base_arg_parser("Registry Performance Tweaks").parse_args()
    report = Report("Registry Performance Tweaks", args.dry_run)

    if platform.system() != "Windows":
        report.step("Registry tweaks", "skipped", "Registry tweaks only apply to Windows")
        report.finish(args.json)
        return

    if args.dry_run:
        for name, hive, subkey, value_name, new_value, vtype in TWEAKS:
            report.step(name, "ok", f"Would set {hive}\\{subkey}\\{value_name} = {new_value} ({vtype})")
        report.finish(args.json)
        return

    try:
        import winreg  # type: ignore
    except ImportError:
        report.step("Registry tweaks", "error", "winreg unavailable on this system")
        report.finish(args.json)
        return

    hive_map = {"HKEY_CURRENT_USER": winreg.HKEY_CURRENT_USER}
    type_map = {"REG_SZ": winreg.REG_SZ, "REG_DWORD": winreg.REG_DWORD}

    backup = load_backup()
    for name, hive_name, subkey, value_name, new_value, vtype in TWEAKS:
        try:
            hive = hive_map[hive_name]
            with winreg.OpenKey(hive, subkey, 0, winreg.KEY_ALL_ACCESS) as key:
                # Back up old value first (if present) so we can restore later
                try:
                    old_value, old_type = winreg.QueryValueEx(key, value_name)
                except FileNotFoundError:
                    old_value, old_type = None, None
                backup[f"{hive_name}\\{subkey}\\{value_name}"] = {"value": old_value, "type": old_type}

                winreg.SetValueEx(key, value_name, 0, type_map[vtype], new_value)
            report.step(name, "ok", f"Set {value_name} = {new_value}")
        except PermissionError:
            report.step(name, "error", "Permission denied - try running with elevated privileges")
        except OSError as e:
            report.step(name, "error", str(e))

    save_backup(backup)
    report.finish(args.json)


if __name__ == "__main__":
    main()
