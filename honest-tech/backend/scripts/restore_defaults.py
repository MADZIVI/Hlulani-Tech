#!/usr/bin/env python3
"""Tool 8 - Restore All Settings to Default.

Reverts registry values changed by tool 7 using the backup file it wrote,
and resets the visual-effects profile back to the Windows default
("Let Windows choose what's best for my computer").
"""
import json
import platform
from pathlib import Path

from common import Report, base_arg_parser

BACKUP_FILE = Path(__file__).parent / ".registry_backup.json"


def restore_registry(report: Report, dry_run: bool):
    if platform.system() != "Windows":
        report.step("Restore registry tweaks", "skipped", "Not applicable on this OS")
        return
    if not BACKUP_FILE.exists():
        report.step("Restore registry tweaks", "skipped", "No backup found - nothing to restore")
        return

    backup = json.loads(BACKUP_FILE.read_text())
    if dry_run:
        report.step("Restore registry tweaks", "ok", f"Would restore {len(backup)} value(s) from backup")
        return

    try:
        import winreg  # type: ignore
    except ImportError:
        report.step("Restore registry tweaks", "error", "winreg unavailable on this system")
        return

    restored, failed = 0, 0
    for path, entry in backup.items():
        try:
            hive_name, subkey, value_name = path.split("\\", 1)[0], "\\".join(path.split("\\")[1:-1]), path.split("\\")[-1]
            hive = winreg.HKEY_CURRENT_USER if hive_name == "HKEY_CURRENT_USER" else None
            if hive is None:
                failed += 1
                continue
            with winreg.OpenKey(hive, subkey, 0, winreg.KEY_ALL_ACCESS) as key:
                if entry["value"] is None:
                    try:
                        winreg.DeleteValue(key, value_name)
                    except FileNotFoundError:
                        pass
                else:
                    winreg.SetValueEx(key, value_name, 0, entry["type"], entry["value"])
            restored += 1
        except OSError:
            failed += 1

    report.step("Restore registry tweaks", "ok" if failed == 0 else "error", f"Restored {restored}, failed {failed}")
    BACKUP_FILE.unlink(missing_ok=True)


def restore_visual_effects(report: Report, dry_run: bool):
    if platform.system() != "Windows":
        report.step("Restore visual effects", "skipped", "Not applicable on this OS")
        return
    if dry_run:
        report.step("Restore visual effects", "ok", "Would reset UserPreferencesMask to Windows default")
        return
    try:
        import winreg  # type: ignore

        default_mask = bytes([0x9E, 0x1E, 0x07, 0x80, 0x12, 0x00, 0x00, 0x00])
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Control Panel\Desktop", 0, winreg.KEY_SET_VALUE) as key:
            winreg.SetValueEx(key, "UserPreferencesMask", 0, winreg.REG_BINARY, default_mask)
        report.step("Restore visual effects", "ok", "Visual effects reset to Windows default")
    except ImportError:
        report.step("Restore visual effects", "skipped", "winreg unavailable")
    except OSError as e:
        report.step("Restore visual effects", "error", str(e))


def main():
    args = base_arg_parser("Restore All Settings to Default").parse_args()
    report = Report("Restore All Settings to Default", args.dry_run)

    restore_registry(report, args.dry_run)
    restore_visual_effects(report, args.dry_run)

    report.step(
        "Note",
        "ok",
        "Cleanup actions (deleted temp/cache/log files) cannot be undone - "
        "only setting changes are reversible",
    )
    report.finish(args.json)


if __name__ == "__main__":
    main()
