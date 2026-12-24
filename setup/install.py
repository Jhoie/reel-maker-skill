#!/usr/bin/env python3
"""Installs the reel maker for Claude Code.
1. copies this folder to ~/.claude/skills/reel-maker (so Claude can find it)
2. puts every tool it needs in a private folder inside it (.tools)
3. checks that everything works
Safe to run again: it updates the skill and keeps your my-style folder."""
import os, shutil, subprocess, sys, venv
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent
DEST = Path(os.environ.get("REEL_MAKER_DEST") or Path.home() / ".claude" / "skills" / "reel-maker")

def main():
    if sys.version_info < (3, 9): sys.exit("Python 3.9 or newer is needed. Get it free at https://www.python.org/downloads/ and run this again.")
    print("Installing the reel maker. It downloads a few hundred MB the first time, so on slow internet it can take a while.\n")
    if SRC != DEST.resolve():
        if (DEST / ".git").exists(): sys.exit(f"{DEST} is a git copy. Update it with 'git pull' in that folder, then run setup/install.py from there.")
        print("1/3  Copying the skill to", DEST)
        DEST.mkdir(parents=True, exist_ok=True)
        for old in ("engine", "skills", "references", "docs", "setup"): shutil.rmtree(DEST / old, ignore_errors=True)
        shutil.copytree(SRC, DEST, dirs_exist_ok=True, ignore=shutil.ignore_patterns(".git", ".tools", "my-style", "__pycache__", ".DS_Store"))
    else: print("1/3  The skill is already in the right place")
    box = DEST / ".tools" / "venv"; py = box / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
    print("2/3  Getting the tools (video maker, speech listener, animation drawer)")
    if not py.exists(): venv.create(box, with_pip=True)
    pip = [str(py), "-m", "pip", "install", "--disable-pip-version-check"]
    subprocess.check_call(pip + ["--quiet", "--upgrade", "pip"]); subprocess.check_call(pip + ["-r", str(DEST / "requirements.txt")])
    probe = "from playwright.sync_api import sync_playwright as s\nwith s() as p: p.chromium.launch(channel='chrome').close()"
    if subprocess.run([str(py), "-c", probe], capture_output=True).returncode:
        print("     Google Chrome not found, fetching a small browser instead"); subprocess.check_call([str(py), "-m", "playwright", "install", "chromium"])
    print("3/3  Checking everything\n")
    if subprocess.call([str(py), str(DEST / "engine" / "reel.py"), "check"]): sys.exit("\nSomething is missing, see the list above.")
    print("\nAll done! The reel-maker skill is installed.")

if __name__ == "__main__":
    try: main()
    except subprocess.CalledProcessError: sys.exit("\nA download failed. Check your internet connection and run this again.")
