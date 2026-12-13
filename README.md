# Аудио спектрограма

Спектрограма в реално време от микрофон, от звуков файл или от картинка. Картинката се превръща в звук и се вижда върху спектрограмата.

Има версия за телефон и версия за Windows. Текущата версия е **1.6**.

## Какво е новото в 1.6

- Бутоните за записване са по-къси: **Запази** с колонка записва звука, а **Запази** с екран записва спектрограмата като картинка.
- Бутоните се побират на телефона и когато е изправен, и когато е легнал.
- В „Скрий в звук“ прегледът показва точно какво ще излезе и докато клавиатурата е отворена.

## Какво е новото в 1.5

- Нов бутон **Скрий в звук**. Пишеш текст или избираш картинка и програмата ги превръща в звук. На ухо е странно съскане, а на спектрограмата се вижда посланието ти.
- Избираш къде ще се гледа. **В тази програма** е за нашата логаритмична скала, а **В други програми** е за програми с линейна скала.
- Преди да пуснеш звука, виждаш как ще излезе. Като свърши, спектрограмата спира и посланието остава на екрана.
- **Запази звука** го записва като `.wav`. Името на файла не издава какво е скрито.

## Какво е новото в 1.4

- Когато отвориш картинка, бутонът „Запис“ става „Запази звука“. С него записваш звука от картинката като `.wav`. Щом спреш или пуснеш нещо друго, „Запис“ се връща.
- На изправен телефон долният ред е по-чист: няма „48000 Hz“, а честотата е с по-малки букви и екранът не подскача, когато текстът стане по-дълъг.

## Какво е новото в 1.3

- Приложението за телефон е подписано с ключа на Dr. Baysinger и има ново име на пакета: `com.drbaysinger.spectrogram`. Android го вижда като ново приложение. Ако имаш старата версия, изтрий я и инсталирай тази.

## Какво е новото в 1.2

- Езикът се сменя с едно флагче непосредствено преди **by Dr. Baysinger**. Натискането го сменя с другото: българско или британско.
- При изправен телефон лентата за възпроизвеждане е на цялата ширина. Плей бутонът е триъгълник, а менюто за скорост остава на екрана.

## Какво е новото в 1.1

- **Запази екран** снима само спектрограмата. Вълната отгоре и числата с херцовете не влизат в снимката, затова звукът от нея се чува силно и се разбира.
- На Windows файловете не отиват в Downloads. Снимките са в `picture`, записът от микрофона е в `record`, а звукът от картинка е в `sound`.
- На телефона и трите неща остават в `Documents/Spectrogram`.

## Телефон

Свали **Spectrogram.apk** от [Releases](https://github.com/smouky577/audio-spectrogram/releases/latest) и го инсталирай. Ако Android попита, разреши инсталация от този файл.

Кодът за телефона е в папката `android`. Записите, звуците от картинки и снимките на екрана се пазят в `Documents/Spectrogram` на телефона.

## Windows

Вземи папката на проекта и цъкни два пъти върху `Audio spectrogram.bat`. Той пуска локален адрес и отваря браузъра. Нужен е Python.

Файловете на програмата са в папката `www`.

---

# Audio spectrogram (English)

A live spectrogram from the microphone, an audio file, or a picture. A picture is turned into sound and shows up on the spectrogram.

There is a phone app and a Windows app. The current version is **1.6**.

## What is new in 1.6

- The save buttons are shorter: **Save** with a speaker saves the sound, and **Save** with a screen saves the spectrogram as a picture.
- The buttons fit on the phone both upright and on its side.
- In "Hide in sound" the preview shows exactly what you will get, even while the keyboard is open.

## What is new in 1.5

- A new **Hide in sound** button. Type some text or choose a picture and the app turns it into sound. To the ear it is a strange hiss, but the spectrogram shows your message.
- You choose where it will be viewed. **In this app** is for our logarithmic scale, and **In other apps** is for programs with a linear scale.
- You see how it will look before you play it. When the sound ends, the spectrogram stops and the message stays on the screen.
- **Save sound** stores it as a `.wav` file. The file name does not give away what is hidden.

## What is new in 1.4

- When you open a picture, the "Record" button becomes "Save sound". It saves the sound from the picture as a `.wav` file. When you stop or play something else, "Record" comes back.
- On an upright phone the bottom line is cleaner: "48000 Hz" is gone, and the frequency is in smaller letters, so the screen no longer jumps when the text gets longer.

## What is new in 1.3

- The phone app is signed with the Dr. Baysinger key and has a new package name: `com.drbaysinger.spectrogram`. Android treats it as a new app. If you have the old version, uninstall it and install this one.

## What is new in 1.2

- The language switches with one flag placed immediately before **by Dr. Baysinger**. A tap swaps it for the other flag: Bulgarian or British.
- On an upright phone the playback bar uses the full width. The play button is a triangle, and the speed menu stays on the screen.

## What is new in 1.1

- **Save screen** stores only the spectrogram. The waveform on top and the hertz labels are left out, so the sound played from that picture stays loud and intelligible.
- On Windows the files no longer go to Downloads. Pictures go to `picture`, microphone recordings go to `record`, and sound made from a picture goes to `sound`.
- On the phone all three still go to `Documents/Spectrogram`.

## Phone

Download **Spectrogram.apk** from [Releases](https://github.com/smouky577/audio-spectrogram/releases/latest) and install it. Allow installation from this file if Android asks.

The phone source is in the `android` folder. Recordings, sounds made from pictures, and screen pictures are saved in `Documents/Spectrogram` on the phone.

## Windows

Open the project folder and double-click `Audio spectrogram.bat`. It starts a local address and opens the browser. Python is required.

The app files are in the `www` folder.
