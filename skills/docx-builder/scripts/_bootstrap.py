"""Shared dependency bootstrap for the docx-builder scripts.

The sandbox can be recreated and lose installed packages, so every script
ensures its own dependencies on each run. `--user` fails inside a virtualenv
("User site-packages are not visible") and a PEP 668 system Python refuses a
plain install, so the three modes are tried in order and the real pip error is
surfaced when all of them fail.
"""
from __future__ import annotations

import subprocess
import sys


def _pip_install(packages: list[str]) -> None:
    attempts = [
        [sys.executable, "-m", "pip", "install", "--quiet", *packages],
        [sys.executable, "-m", "pip", "install", "--quiet", "--user", *packages],
        [sys.executable, "-m", "pip", "install", "--quiet", "--break-system-packages", *packages],
    ]
    last = None
    for command in attempts:
        result = subprocess.run(command, capture_output=True, text=True)
        if result.returncode == 0:
            return
        last = result
    detail = ((last.stderr or last.stdout) if last else "").strip().splitlines()
    raise SystemExit("pip install failed: " + (detail[-1] if detail else "unknown error"))


def ensure(*requirements: tuple[str, str]) -> None:
    """Ensure every (module, requirement) pair is importable.

    Safe to run twice; does nothing when everything is already installed.
    """
    missing = []
    for module, package in requirements:
        try:
            __import__(module)
        except ImportError:
            missing.append(package)
    if not missing:
        return
    print("installing: " + " ".join(missing), file=sys.stderr)
    _pip_install(missing)
    for module, package in requirements:
        try:
            __import__(module)
        except ImportError as error:
            raise SystemExit(
                f"{module} is still unavailable after installing {package} ({error}). "
                "Install it manually and run again."
            )
