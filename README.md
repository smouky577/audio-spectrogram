# Аудио спектрограма

Спектрограма в реално време от микрофон, от звуков файл или от картинка. Може и да скрие текст или картинка в звук.

Има версия за телефон и версия за Windows. Текущата версия е **1.9**. Промените във всяка версия са описани в [Releases](https://github.com/smouky577/audio-spectrogram/releases).

## Какво може

- **Микрофон** показва звука около теб в реално време, а **Запис** го записва като `.wav`.
- **Файл** отваря звук, видео или картинка. Картинката се превръща в звук и се вижда върху спектрограмата. Паузата е на лентата за възпроизвеждане или с клавиша „интервал“ и спира звука и картината заедно.
- **Скрий в звук** превръща текст или картинка в звук. На ухо е странно съскане, а на спектрограмата се вижда посланието ти. Преди да го пуснеш, виждаш как ще изглежда.
- **Запази** с колонка записва звука от картинката или посланието като `.wav`. **Запази** с екран записва спектрограмата като картинка, без вълната и надписите с херцовете.
- В **Настройки** избираш скала, честота, цветове, скорост и яркост.
- Езикът се сменя с флагчето преди **by Dr. Baysinger**: български или английски.

## Скрито послание

- **В тази програма** е за нашата логаритмична скала. **В други програми** е за програми с линейна скала.
- **Ярко, независимо от настройките** показва посланието ярко, без да променя твоите настройки.
- Името на записания файл не издава какво е скрито. Като го отвориш с **Файл**, програмата сама избира правилната скала и яркост.
- Ако го пращаш през чат, прати го като файл, а не като гласово съобщение. Иначе чатът може да развали звука.

## Телефон

Свали **Spectrogram.apk** от [последната версия](https://github.com/smouky577/audio-spectrogram/releases/latest) и го инсталирай. Ако Android попита, разреши инсталация от този файл.

Ако имаш версия 1.2 или по-стара, първо я изтрий. От 1.3 нататък новата версия се инсталира направо върху старата.

Записите, звуците и снимките на екрана се пазят в `Documents/Spectrogram` на телефона. Кодът за телефона е в папката `android`.

## Windows

Свали **Audio-spectrogram-Windows.zip** от [последната версия](https://github.com/smouky577/audio-spectrogram/releases/latest), разархивирай го и цъкни два пъти върху `Audio spectrogram.exe`. Програмата се отваря в свой прозорец, без браузър и без Python. Дръж `.exe` файла заедно с папката `_internal` до него.

Снимките са в папката `picture`, записите от микрофона са в `record`, а звуците от картинки и послания са в `sound`. Трите папки се появяват до `.exe` файла.

Който иска да го пусне от кода: `Audio spectrogram.bat` отваря програмата в браузъра (нужен е Python), а `build-exe.bat` прави `.exe` файла (нужни са Python, PySide6 и PyInstaller).

---

# Audio spectrogram (English)

A live spectrogram from the microphone, an audio file, or a picture. It can also hide text or a picture in sound.

There is a phone app and a Windows app. The current version is **1.9**. The changes in each version are listed in [Releases](https://github.com/smouky577/audio-spectrogram/releases).

## What it does

- **Microphone** shows the sound around you live, and **Record** saves it as a `.wav` file.
- **File** opens a sound, a video, or a picture. A picture is turned into sound and shows up on the spectrogram. Pause is on the playback bar or the Space key, and it stops the sound and the picture together.
- **Hide in sound** turns text or a picture into sound. To the ear it is a strange hiss, but the spectrogram shows your message. You see how it will look before you play it.
- **Save** with a speaker saves the sound from the picture or the message as a `.wav` file. **Save** with a screen saves the spectrogram as a picture, without the waveform and the hertz labels.
- In **Settings** you choose the scale, frequency, colors, speed, and brightness.
- The flag before **by Dr. Baysinger** switches the language: Bulgarian or English.

## Hidden message

- **In this app** is for our logarithmic scale. **In other apps** is for programs with a linear scale.
- **Bright, whatever the settings are** shows the message brightly without changing your settings.
- The name of the saved file does not give away what is hidden. When you open it with **File**, the app picks the right scale and brightness by itself.
- If you send it through a chat, send it as a file and not as a voice message. Otherwise the chat may spoil the sound.

## Phone

Download **Spectrogram.apk** from the [latest version](https://github.com/smouky577/audio-spectrogram/releases/latest) and install it. Allow installation from this file if Android asks.

If you have version 1.2 or older, uninstall it first. From 1.3 on, a new version installs straight over the old one.

Recordings, sounds, and screen pictures are saved in `Documents/Spectrogram` on the phone. The phone source is in the `android` folder.

## Windows

Download **Audio-spectrogram-Windows.zip** from the [latest version](https://github.com/smouky577/audio-spectrogram/releases/latest), unzip it, and double-click `Audio spectrogram.exe`. The app opens in its own window, with no browser and no Python. Keep the `.exe` file together with the `_internal` folder next to it.

Pictures go to the `picture` folder, microphone recordings go to `record`, and sounds made from pictures and messages go to `sound`. The three folders appear next to the `.exe` file.

To run it from the source: `Audio spectrogram.bat` opens the app in the browser (Python is required), and `build-exe.bat` builds the `.exe` file (Python, PySide6, and PyInstaller are required).
