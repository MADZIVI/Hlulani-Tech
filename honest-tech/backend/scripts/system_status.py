#!/usr/bin/env python3
"""Tool 10 - View Current System Status: live snapshot for the dashboard widget."""
from common import Report, base_arg_parser, get_system_snapshot


def main():
    args = base_arg_parser("View Current System Status").parse_args()
    report = Report("View Current System Status", args.dry_run)

    snapshot = get_system_snapshot()
    report.step("Snapshot", "ok", "Live system metrics captured", snapshot)
    report.finish(args.json)


if __name__ == "__main__":
    main()
