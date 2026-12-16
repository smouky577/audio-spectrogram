"""Removes the parts of Qt the Windows app does not use (called by build-exe.bat).

PyInstaller copies the whole PySide6 package. The app needs only the
WebEngine window: keep the DLLs the bundled .pyd modules really load
(found from their imports), drop QML, other languages and debug files.
"""
import os
import shutil
import sys
from pathlib import Path

from PyInstaller.depend import bindepend

qt = Path(sys.argv[1]) / "_internal" / "PySide6"
files = {f.name.lower(): f for f in qt.iterdir() if f.suffix.lower() in (".dll", ".pyd")}

keep = set()
stack = [n for n in files if n.endswith(".pyd")] + ["pyside6.abi3.dll", "opengl32sw.dll"]
while stack:
    name = stack.pop()
    if name in keep or name not in files:
        continue
    keep.add(name)
    for imp in bindepend.get_imports(str(files[name])):
        dep = os.path.basename(imp[0] if isinstance(imp, tuple) else imp).lower()
        if dep in files and dep not in keep:
            stack.append(dep)

before = sum(f.stat().st_size for f in qt.rglob("*") if f.is_file())
for name, path in files.items():
    if name not in keep:
        path.unlink()
shutil.rmtree(qt / "qml", ignore_errors=True)
translations = qt / "translations"
for f in translations.glob("*.qm"):
    f.unlink()
for f in (translations / "qtwebengine_locales").glob("*.pak"):
    if f.name not in ("en-US.pak", "bg.pak"):
        f.unlink()
for f in (qt / "resources").glob("*.debug.*"):
    f.unlink()
after = sum(f.stat().st_size for f in qt.rglob("*") if f.is_file())
print(f"Qt: {before / 2**20:.0f} MB -> {after / 2**20:.0f} MB")
