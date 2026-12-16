"""Windows app: the spectrogram in its own window, without a browser.

Runs server.py's handler inside the program on 127.0.0.1 and shows the page
in a Qt WebEngine window. Settings (localStorage) are kept in
%LOCALAPPDATA%\\AudioSpectrogram, so a fixed port is used: the page's storage
belongs to its address.
"""
import os
import sys
import threading
from http.server import ThreadingHTTPServer
from pathlib import Path

from PySide6.QtCore import QUrl
from PySide6.QtGui import QIcon
from PySide6.QtWidgets import QApplication, QMainWindow
from PySide6.QtWebEngineCore import QWebEnginePage, QWebEngineProfile
from PySide6.QtWebEngineWidgets import QWebEngineView

import server

# A windowed .exe started from a shortcut has no console: sys.stderr is None and
# the server's request log would crash every answer (empty page). Log to nowhere.
for _name in ("stdout", "stderr"):
    if getattr(sys, _name) is None:
        setattr(sys, _name, open(os.devnull, "w", encoding="utf-8"))

PORT = 47811
APP_NAME = "Аудио спектрограма"


def start_server():
    try:
        httpd = ThreadingHTTPServer(("127.0.0.1", PORT), server.Handler)
    except OSError:
        # Port taken (second copy running?): any free port, settings start fresh.
        httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd.server_address[1]


class Page(QWebEnginePage):
    def __init__(self, profile, parent=None):
        super().__init__(profile, parent)
        # Microphone and the like: the page is our own, allow it.
        self.permissionRequested.connect(lambda permission: permission.grant())


def main():
    port = start_server()
    app = QApplication(sys.argv)
    app.setApplicationName("AudioSpectrogram")
    icon = QIcon(str(server.WWW / "icons" / "icon-512.png"))
    app.setWindowIcon(icon)

    profile = QWebEngineProfile("AudioSpectrogram")
    data = Path(os.environ.get("LOCALAPPDATA", Path.home())) / "AudioSpectrogram"
    profile.setPersistentStoragePath(str(data / "storage"))
    profile.setCachePath(str(data / "cache"))
    profile.setPersistentPermissionsPolicy(
        QWebEngineProfile.PersistentPermissionsPolicy.StoreOnDisk)
    # Anything the page still downloads (other file types) goes to Downloads.
    profile.downloadRequested.connect(lambda item: item.accept())

    view = QWebEngineView()
    page = Page(profile, view)
    view.setPage(page)
    view.load(QUrl(f"http://127.0.0.1:{port}/"))

    win = QMainWindow()
    win.setWindowTitle(APP_NAME)
    win.setWindowIcon(icon)
    win.setCentralWidget(view)
    win.resize(1280, 800)
    win.showMaximized()
    code = app.exec()
    del view, page  # page must go before its profile
    sys.exit(code)


if __name__ == "__main__":
    main()
