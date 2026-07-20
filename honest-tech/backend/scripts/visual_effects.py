#!/usr/bin/env python3
"""Tool 6 - Visual Effects Optimization.

On Windows, can set the classic "Adjust for best performance" visual-effects
flag via the registry (gated behind --dry-run / live like everything else).
On macOS/Linux this is informational only, since those OSes don't expose an
equivalent single switch through a stable, safe API.
"""
import platform

from common import Report, base_arg_parser


def apply_windows_visual_effects(report: Report, dry_run: bool):
    if dry_run:
        report.step(
            "Set performance-first visual theme",
            "ok",
            "Would set HKCU\\Control Panel\\Desktop\\UserPreferencesMask to the "
            "'best performance' profile (disables animations, shadows, transparency)",
        )
        return
    try:
        import winreg  # type: ignore

        key_path = r"Control Panel\Desktop"
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, key_path, 0, winreg.KEY_SET_VALUE) as key:
            # Byte mask documented by Microsoft for "Adjust for best performance"
            best_perf_mask = bytes([0x90, 0x12, 0x03, 0x80, 0x10, 0x00, 0x00, 0x00])
            winreg.SetValueEx(key, "UserPreferencesMask", 0, winreg.REG_BINARY, best_perf_mask)
        report.step("Set performance-first visual theme", "ok", "Visual effects set to best-performance profile")
    except ImportError:
        report.step("Set performance-first visual theme", "skipped", "winreg unavailable (not Windows)")
    except PermissionError:
        report.step("Set performance-first visual theme", "error", "Permission denied - try running as the signed-in user")
    except OSError as e:
        report.step("Set performance-first visual theme", "error", str(e))


def main():
    args = base_arg_parser("Visual Effects Optimization").parse_args()
    report = Report("Visual Effects Optimization", args.dry_run)

    if platform.system() == "Windows":
        apply_windows_visual_effects(report, args.dry_run)
    else:
        report.step(
            "Visual effects",
            "skipped",
            f"No stable visual-effects toggle on {platform.system()} - "
            "consider disabling transparency/animations manually in system settings",
        )

    report.finish(args.json)


if __name__ == "__main__":
    main()
