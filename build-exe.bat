@echo off
rem Builds the Windows app: dist\Audio spectrogram\Audio spectrogram.exe
cd /d "%~dp0"
if not exist build mkdir build
python -c "from PIL import Image; Image.open('www/icons/icon-512.png').save('build/icon.ico', sizes=[(16,16),(32,32),(48,48),(64,64),(128,128),(256,256)])" || exit /b 1
python -m PyInstaller --noconfirm --windowed --name "Audio spectrogram" ^
  --icon "%~dp0build\icon.ico" --add-data "%~dp0www;www" ^
  --distpath dist --workpath build\pyi --specpath build ^
  desktop.py || exit /b 1
python trim-exe.py "dist\Audio spectrogram" || exit /b 1
echo.
echo Done: dist\Audio spectrogram\Audio spectrogram.exe
