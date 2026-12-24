'use strict';

const $ = (id) => document.getElementById(id);

// ---------------------------------------------------------------
//   Settings
// ---------------------------------------------------------------

const STORAGE_KEY = 'spectrogram.settings';

const DEFAULTS = {
  fftSize: 4096,
  scale: 'log',
  maxFreq: 12000,
  colormap: 'magma',
  speed: 2,
  minDb: -100,
  maxDb: -30,
  imageSeconds: 0, // 0 = fit the visible spectrogram width
  hideBright: true, // show hidden messages brightly, whatever minDb and maxDb are
};

const settings = { ...DEFAULTS };
try {
  Object.assign(settings, JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
} catch { /* ignore broken storage */ }

const saveSettings = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));

const LANG_KEY = 'spectrogram.lang';
const I18N = {
  bg: {
    title: 'Аудио спектрограма',
    mic: 'Микрофон',
    stop: 'Спри',
    file: 'Файл',
    fileTitle: 'Отвори звук или картинка (картинката става звук)',
    rec: 'Запис',
    recTitle: 'Запиши звука като WAV',
    recStop: 'Стоп',
    save: 'Запази',
    saveScreen: 'Запази екран',
    saveScreenTitle: 'Запази спектрограмата като PNG картинка',
    settings: 'Настройки',
    hint: 'Натисни „Микрофон“ или отвори звук или картинка',
    https: 'Микрофонът изисква HTTPS или localhost',
    micDenied: 'Няма достъп до микрофона:',
    playError: 'Грешка при пускане:',
    stopped: 'Спряно',
    noStorage: 'Няма разрешение за запис в паметта',
    saved: 'Запазено:',
    saveError: 'Грешка при запазване:',
    emptyImage: 'Картинката е празна (няма светли части)',
    converting: 'Превръщам картинката в звук…',
    badImage: 'Не мога да отворя тази картинка',
    recError: 'Грешка при запис:',
    copied: 'Copied',
    fft: 'FFT размер',
    scale: 'Скала',
    scaleLog: 'Логаритмична',
    scaleLin: 'Линейна',
    maxFreq: 'Макс. честота',
    nyquist: 'Максимум (Nyquist)',
    colors: 'Цветове',
    gray: 'Сиво',
    imageLen: 'Дължина на звука от картинка',
    fitScreen: 'Колкото екрана',
    speed: 'Скорост',
    min: 'Минимум',
    max: 'Максимум',
    saveAudio: 'Запази звука',
    saveAudioTitle: 'Запази звука от картинката',
    close: 'Затвори',
    hide: 'Скрий в звук',
    hideBtnTitle: 'Скрий текст или картинка в звук',
    hideTitle: 'Скрито послание',
    hideText: 'Текст',
    hidePicture: 'Картинка',
    hidePlaceholder: 'Напиши текст',
    hidePick: 'Избери картинка',
    hidePreview: 'Така ще се вижда',
    hideWhere: 'Къде ще се гледа',
    hideHere: 'В тази програма',
    hideElsewhere: 'В други програми',
    hideNoteLog: 'Логаритмична скала. В програма с линейна скала посланието ще е разтеглено.',
    hideNoteLin: 'Линейна скала. „Пусни“ включва линейна скала и тук.',
    hideTooLong: 'По-дълго е от екрана и ще мине през него.',
    hideBright: 'Ярко, независимо от настройките',
    hideLength: 'Дължина',
    hidePlay: 'Пусни',
    hidden: 'Скрито послание',
  },
  en: {
    title: 'Audio spectrogram',
    mic: 'Microphone',
    stop: 'Stop',
    file: 'File',
    fileTitle: 'Open a sound or a picture (a picture becomes sound)',
    rec: 'Record',
    recTitle: 'Record the sound as WAV',
    recStop: 'Stop',
    save: 'Save',
    saveScreen: 'Save screen',
    saveScreenTitle: 'Save the spectrogram as a PNG picture',
    settings: 'Settings',
    hint: 'Press Microphone or open a sound or a picture',
    https: 'The microphone needs HTTPS or localhost',
    micDenied: 'No microphone access:',
    playError: 'Playback error:',
    stopped: 'Stopped',
    noStorage: 'No permission to save files',
    saved: 'Saved:',
    saveError: 'Save error:',
    emptyImage: 'The picture is empty (no bright parts)',
    converting: 'Turning the picture into sound…',
    badImage: 'Cannot open this picture',
    recError: 'Recording error:',
    copied: 'Copied',
    fft: 'FFT size',
    scale: 'Scale',
    scaleLog: 'Logarithmic',
    scaleLin: 'Linear',
    maxFreq: 'Max frequency',
    nyquist: 'Maximum (Nyquist)',
    colors: 'Colors',
    gray: 'Gray',
    imageLen: 'Sound length from a picture',
    fitScreen: 'Match the screen',
    speed: 'Speed',
    min: 'Minimum',
    max: 'Maximum',
    saveAudio: 'Save sound',
    saveAudioTitle: 'Save the sound from the picture',
    close: 'Close',
    hide: 'Hide in sound',
    hideBtnTitle: 'Hide text or a picture in sound',
    hideTitle: 'Hidden message',
    hideText: 'Text',
    hidePicture: 'Picture',
    hidePlaceholder: 'Type some text',
    hidePick: 'Choose a picture',
    hidePreview: 'How it will look',
    hideWhere: 'Where it will be viewed',
    hideHere: 'In this app',
    hideElsewhere: 'In other apps',
    hideNoteLog: 'Logarithmic scale. An app with a linear scale will show it stretched.',
    hideNoteLin: 'Linear scale. Play switches this app to a linear scale too.',
    hideTooLong: 'It is longer than the screen and will scroll past.',
    hideBright: 'Bright, whatever the settings are',
    hideLength: 'Length',
    hidePlay: 'Play',
    hidden: 'Hidden message',
  },
};

let lang = localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'bg';
const t = (key) => I18N[lang][key] || I18N.bg[key] || key;

let statusKey = 'hint';
let statusDetail = '';

function renderStatus() {
  if (!I18N[lang][statusKey]) {
    $('status').textContent = statusDetail || statusKey;
    return;
  }
  const text = t(statusKey);
  $('status').textContent = statusDetail ? `${text} ${statusDetail}` : text;
}

function setStatus(key, detail = '') {
  statusKey = key;
  statusDetail = detail;
  renderStatus();
  showToast(key);
}

// РЕШЕНИЕ (2026-12-24): на телефона няма ред със статуса под бутоните. Мястото на записа
// се показва за 2 s над тях. Причина: редът е излишен.
// Errors stay a little longer, so they can be read. The computer keeps the status line.
const TOAST_MS = { saved: 2000 };
for (const key of ['https', 'micDenied', 'playError', 'noStorage', 'saveError', 'emptyImage', 'badImage', 'recError']) {
  TOAST_MS[key] = 4000;
}
let toastTimer = 0;

function showToast(key) {
  if (!TOAST_MS[key]) return;
  $('toast').textContent = $('status').textContent;
  $('toast').classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('on'), TOAST_MS[key]);
}

function refreshControls() {
  $('btnMic').textContent = source === 'mic' ? t('stop') : t('mic');
  if (recNode) updateRecLabel();
  else $('btnRec').textContent = t('rec');
}

function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('title');
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of document.querySelectorAll('[data-i18n-title]')) el.title = t(el.dataset.i18nTitle);
  for (const el of document.querySelectorAll('[data-i18n-label]')) el.setAttribute('aria-label', t(el.dataset.i18nLabel));
  const flag = $('btnLang');
  const flagName = lang === 'bg' ? 'Български' : 'English';
  flag.title = flagName;
  flag.setAttribute('aria-label', flagName);
  refreshControls();
  renderStatus();
}

// ---------------------------------------------------------------
//   Colormaps
// ---------------------------------------------------------------

const COLORMAPS = {
  magma:   ['#000004', '#1c1044', '#4f127b', '#812581', '#b5367a', '#e55064', '#fb8761', '#fec287', '#fcfdbf'],
  inferno: ['#000004', '#1f0c48', '#550f6d', '#88226a', '#ba3655', '#e35933', '#f98c0a', '#f9c932', '#fcffa4'],
  viridis: ['#440154', '#472c7a', '#3b518b', '#2c718e', '#21908d', '#27ad81', '#5cc863', '#aadc32', '#fde725'],
  jet:     ['#000080', '#0000ff', '#0080ff', '#00ffff', '#80ff80', '#ffff00', '#ff8000', '#ff0000', '#800000'],
  gray:    ['#000000', '#ffffff'],
};

// Packed as 0xAABBGGRR so it can be written straight into a Uint32 view of ImageData (little-endian).
function buildLut(stops) {
  const rgb = stops.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const lut = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    const t = (i / 255) * (rgb.length - 1);
    const k = Math.min(Math.floor(t), rgb.length - 2);
    const f = t - k;
    const [r, g, b] = [0, 1, 2].map((j) => Math.round(rgb[k][j] + (rgb[k + 1][j] - rgb[k][j]) * f));
    lut[i] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  }
  return lut;
}

let lut = buildLut(COLORMAPS[settings.colormap] || COLORMAPS.magma);

// ---------------------------------------------------------------
//   Elements
// ---------------------------------------------------------------

const wave = $('wave');
const spec = $('spec');
const axis = $('axis');
const waveCtx = wave.getContext('2d');
const specCtx = spec.getContext('2d', { willReadFrequently: false });
const axisCtx = axis.getContext('2d');
const player = $('player');
const cursor = $('cursor');

let dpr = window.devicePixelRatio || 1;

// ---------------------------------------------------------------
//   Audio
// ---------------------------------------------------------------

let audioCtx = null;
let analyser = null;
let bus = null; // every source feeds this; it goes to the analyser and the recorder
let micStream = null;
let micNode = null;
let fileNode = null;
let fileUrl = null;
let source = null; // 'mic' | 'file' | null
let paused = false; // only a file or a picture's sound can be paused

let freqData = new Float32Array(0);
let timeData = new Float32Array(0);

const sampleRate = () => (audioCtx ? audioCtx.sampleRate : 48000);

function ensureContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    analyser.smoothingTimeConstant = 0;
    bus = audioCtx.createGain();
    bus.connect(analyser);
    applyFftSize();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function applyFftSize() {
  if (!analyser) return;
  analyser.fftSize = settings.fftSize;
  freqData = new Float32Array(analyser.frequencyBinCount);
  timeData = new Float32Array(analyser.fftSize);
  rebuildRowMap();
  drawAxis();
}

// While a picture's sound is loaded, "Save sound" takes the place of "Record".
// A recording already running keeps its Stop button.
function showSaveAudio(on) {
  const swap = on && !recNode;
  $('btnSaveAudio').hidden = !swap;
  $('btnRec').hidden = swap;
}

function stopSources() {
  if (micNode) {
    micNode.disconnect();
    micNode = null;
  }
  if (micStream) {
    micStream.getTracks().forEach((t) => t.stop());
    micStream = null;
  }
  if (fileNode) {
    player.pause();
    fileNode.disconnect();
  }
  source = null;
  message = null;
  showSaveAudio(false);
  $('btnMic').classList.remove('active');
  refreshControls();
}

async function startMic() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setStatus('https');
    return;
  }
  ensureContext();
  stopSources();
  try {
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
  } catch (e) {
    setStatus('micDenied', e.message || e.name);
    return;
  }
  micNode = audioCtx.createMediaStreamSource(micStream);
  micNode.connect(bus);
  source = 'mic';
  player.hidden = true;
  player.parentElement.hidden = true;
  $('btnMic').classList.add('active');
  refreshControls();
  setStatus('mic');
  start();
}

function startFile(file) {
  ensureContext();
  stopSources();
  if (!fileNode) fileNode = audioCtx.createMediaElementSource(player);
  fileNode.connect(bus);
  fileNode.connect(audioCtx.destination);
  if (fileUrl) URL.revokeObjectURL(fileUrl);
  fileUrl = URL.createObjectURL(file);
  player.src = fileUrl;
  player.hidden = false;
  player.parentElement.hidden = false;
  player.play().catch((e) => {
    if (e.name !== 'AbortError') setStatus('playError', e.message);
  });
  source = 'file';
  setStatus('fileName', file.name);
  start();
}

function start() {
  paused = false;
  refreshControls();
  keepAwake(true);
}

function setPaused(on) {
  if (!source || paused === on) return;
  paused = on;
  keepAwake(!paused);
}

// РЕШЕНИЕ (2026-12-24): бутонът „Пауза“ е махнат, „интервал“ остава само за файл и картинка.
// Причина: при файл повтаря паузата на лентата, а при микрофон „Спри“ също оставя картината.
// The sound and the picture always stop and continue together, from the Space key
// as well as from the playback bar (see the events below).
function togglePause() {
  if (source !== 'file') return;
  if (paused) {
    player.play().catch((e) => {
      if (e.name !== 'AbortError') setStatus('playError', e.message);
    });
    return; // the 'play' event continues the picture
  }
  player.pause();
  setPaused(true);
}

// The events arrive a little late, so look at what the player is doing now:
// opening another file also pauses the old one. The end of a file is handled in 'ended'.
player.addEventListener('pause', () => {
  if (source === 'file' && player.paused && !player.ended) setPaused(true);
});
player.addEventListener('play', () => {
  if (source === 'file' && !player.paused) setPaused(false);
});

// Keep the screen on while recording (mostly useful on Android).
let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!on && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch { /* not supported or denied */ }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && source && !paused) keepAwake(true);
});

function stopAll() {
  stopRecording();
  stopSources();
  keepAwake(false);
  setStatus('stopped');
}

// ---------------------------------------------------------------
//   Saving files
// ---------------------------------------------------------------

const isNative = () => !!(window.Capacitor && window.Capacitor.isNativePlatform());

function timestamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}-${p(d.getSeconds())}`;
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1]);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

const SAVE_FOLDER = 'Spectrogram';

// Desktop: normal download. Android app: WebView can't download blob: links,
// so the file is written straight into the public Documents/Spectrogram folder.
async function saveBlob(blob, name) {
  if (isNative()) {
    const { Filesystem } = window.Capacitor.Plugins;
    try {
      const perm = await Filesystem.requestPermissions();
      if (perm.publicStorage !== 'granted') {
        setStatus('noStorage');
        return;
      }
      await Filesystem.writeFile({
        path: `${SAVE_FOLDER}/${name}`,
        data: await blobToBase64(blob),
        directory: 'DOCUMENTS',
        recursive: true,
      });
      setStatus('saved', `Documents/${SAVE_FOLDER}/${name}`);
    } catch (e) {
      setStatus('saveError', e.message);
    }
    return;
  }
  // The Windows launcher stores pictures, recordings and generated sounds in project folders.
  const savable = /\.(png|wav)$/i.test(name);
  if (savable && (location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    try {
      const res = await fetch('/save', {
        method: 'POST',
        headers: { 'X-Filename': encodeURIComponent(name) },
        body: blob,
      });
      if (res.ok) {
        setStatus('saved', (await res.text()).trim());
        return;
      }
    } catch { /* opened without server.py: fall back to a browser download */ }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function encodeWav(chunks, rate) {
  const n = chunks.reduce((s, c) => s + c.length, 0);
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF');
  v.setUint32(4, 36 + n * 2, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, n * 2, true);
  let o = 44;
  for (const c of chunks) {
    for (let i = 0; i < c.length; i++, o += 2) {
      const s = Math.max(-1, Math.min(1, c[i]));
      v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
  }
  return new Blob([buf], { type: 'audio/wav' });
}

// ---------------------------------------------------------------
//   Recording
// ---------------------------------------------------------------

let recNode = null;
let recSink = null;
let recChunks = [];
let recTimer = null;
let recStarted = 0;
let recWorkletLoaded = false;

function updateRecLabel() {
  const s = Math.floor((Date.now() - recStarted) / 1000);
  $('btnRec').textContent = `${t('recStop')} ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

async function startRecording() {
  if (!source) {
    await startMic();
    if (!source) return;
  }
  if (!recWorkletLoaded) {
    await audioCtx.audioWorklet.addModule('recorder-worklet.js');
    recWorkletLoaded = true;
  }
  recChunks = [];
  recNode = new AudioWorkletNode(audioCtx, 'recorder', {
    numberOfInputs: 1,
    numberOfOutputs: 1,
    outputChannelCount: [1],
    channelCount: 1,
    channelCountMode: 'explicit',
  });
  recNode.port.onmessage = (e) => recChunks.push(e.data);
  // The worklet only runs while connected to the destination, so route it through a muted gain.
  recSink = audioCtx.createGain();
  recSink.gain.value = 0;
  bus.connect(recNode);
  recNode.connect(recSink);
  recSink.connect(audioCtx.destination);

  recStarted = Date.now();
  $('btnRec').classList.add('active');
  const tick = () => updateRecLabel();
  tick();
  recTimer = setInterval(tick, 500);
}

function stopRecording() {
  if (!recNode) return;
  clearInterval(recTimer);
  bus.disconnect(recNode);
  recNode.port.postMessage('flush');
  const node = recNode;
  const sink = recSink;
  recNode = null;
  recSink = null;
  $('btnRec').classList.remove('active');
  refreshControls();

  // Give the worklet a moment to send its last buffered samples.
  setTimeout(() => {
    node.disconnect();
    sink.disconnect();
    if (!recChunks.length) return;
    saveBlob(encodeWav(recChunks, audioCtx.sampleRate), `zapis-${timestamp()}.wav`);
    recChunks = [];
  }, 150);
}

// ---------------------------------------------------------------
//   Image -> sound
// ---------------------------------------------------------------

const IMAGE_ROWS = 360;
const IMAGE_MAX_COLS = 600;

let generatedAudio = null;
let message = null; // { scale, bright } while a hidden message is loaded; it stays on screen when its sound ends

// Evens out the loudness and returns a WAV, or null when there is nothing to hear.
function generatedWav(out, rate) {
  let peak = 0;
  for (let i = 0; i < out.length; i++) peak = Math.max(peak, Math.abs(out[i]));
  if (!peak) {
    setStatus('emptyImage');
    return null;
  }
  const gain = 0.9 / peak;
  const fade = Math.round(rate * 0.01);
  for (let i = 0; i < out.length; i++) {
    let g = gain;
    if (i < fade) g *= i / fade;
    else if (i > out.length - fade) g *= (out.length - i) / fade;
    out[i] *= g;
  }
  return encodeWav([out], rate);
}

function playGenerated(wav, name) {
  generatedAudio = wav;
  startFile(new File([generatedAudio], name, { type: 'audio/wav' }));
  $('btnSaveAudio').dataset.name = name;
  showSaveAudio(true);
}

// The spectrogram scrolls `speed` CSS pixels per 1/60 s, independent of the display's refresh rate.
const scrollPxPerSecond = () => settings.speed * dpr * 60;

const visibleSeconds = () => spec.width / scrollPxPerSecond();

const fitSeconds = () => Math.min(30, Math.max(2, visibleSeconds() * 0.85));

// Every picture row is a tone at rowFreq(row); every column is a moment in time.
function pictureTones(bright, rows, cols, rate, seconds, rangeDb, rowFreq) {
  const n = Math.round(rate * seconds);
  const out = new Float32Array(n);
  const spc = n / cols;
  const amps = new Float32Array(cols);

  for (let r = 0; r < rows; r++) {
    // Brightness is mapped to dB so grey levels land on matching colours in the spectrogram.
    let any = false;
    for (let col = 0; col < cols; col++) {
      const b = bright[r * cols + col];
      amps[col] = b > 0.04 ? Math.pow(10, ((b - 1) * rangeDb) / 20) : 0;
      if (amps[col]) any = true;
    }
    if (!any) continue;

    const f = Math.max(20, rowFreq(r));
    const w = (2 * Math.PI * f) / rate;
    const cw = Math.cos(w);
    const sw = Math.sin(w);
    const phase = Math.random() * 2 * Math.PI;
    let x = Math.cos(phase);
    let y = Math.sin(phase);

    for (let col = 0; col < cols; col++) {
      const a0 = amps[col];
      const a1 = amps[Math.min(col + 1, cols - 1)];
      if (!a0 && !a1) continue;
      const s0 = Math.round(col * spc);
      const s1 = Math.round((col + 1) * spc);
      const da = (a1 - a0) / (s1 - s0);
      let a = a0;
      for (let i = s0; i < s1; i++) {
        const nx = x * cw - y * sw;
        y = x * sw + y * cw;
        x = nx;
        out[i] += a * y;
        a += da;
      }
      const k = 1 / Math.hypot(x, y);
      x *= k;
      y *= k;
    }
  }
  return out;
}

async function imageToSound(file) {
  setStatus('converting');
  await new Promise((r) => setTimeout(r, 30));

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    setStatus('badImage');
    return;
  }

  const rows = IMAGE_ROWS;
  const cols = Math.min(IMAGE_MAX_COLS, bitmap.width);
  const c = document.createElement('canvas');
  c.width = cols;
  c.height = rows;
  const cx = c.getContext('2d');
  cx.fillStyle = '#000';
  cx.fillRect(0, 0, cols, rows);
  cx.drawImage(bitmap, 0, 0, cols, rows);
  const px = cx.getImageData(0, 0, cols, rows).data;

  const bright = new Float32Array(rows * cols);
  let mean = 0;
  for (let i = 0; i < bright.length; i++) {
    const b = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
    bright[i] = b;
    mean += b;
  }
  // Mostly-light pictures (e.g. black text on white) are inverted so the drawing, not the background, sounds.
  if (mean / bright.length > 0.5) for (let i = 0; i < bright.length; i++) bright[i] = 1 - bright[i];

  ensureContext();
  const rate = audioCtx.sampleRate;
  const seconds = settings.imageSeconds || fitSeconds();
  const out = pictureTones(bright, rows, cols, rate, seconds, settings.maxDb - settings.minDb, (r) => yToFreq(r + 0.5, rows));
  const wav = generatedWav(out, rate);
  if (wav) playGenerated(wav, `${file.name.replace(/\.[^.]+$/, '')}-zvuk.wav`);
}

// ---------------------------------------------------------------
//   Frequency <-> pixel mapping
// ---------------------------------------------------------------

function freqRange() {
  const nyquist = sampleRate() / 2;
  const fMax = Math.min(settings.maxFreq || nyquist, nyquist);
  const fMin = settings.scale === 'log' ? 20 : 0;
  return { fMin, fMax };
}

function yToFreq(y, h) {
  const { fMin, fMax } = freqRange();
  const frac = 1 - y / h;
  return settings.scale === 'log'
    ? fMin * Math.pow(fMax / fMin, frac)
    : fMin + (fMax - fMin) * frac;
}

function freqToY(f, h) {
  const { fMin, fMax } = freqRange();
  const frac = settings.scale === 'log'
    ? Math.log(f / fMin) / Math.log(fMax / fMin)
    : (f - fMin) / (fMax - fMin);
  return (1 - frac) * h;
}

// For every pixel row: either a range of FFT bins to take the max of,
// or (when the row is narrower than one bin) a fractional bin to interpolate.
let rowA = new Int32Array(0);
let rowB = new Int32Array(0);
let rowF = new Float32Array(0);

function rebuildRowMap() {
  const h = spec.height;
  const n = freqData.length;
  if (!n) return;
  const binHz = sampleRate() / settings.fftSize;
  rowA = new Int32Array(h);
  rowB = new Int32Array(h);
  rowF = new Float32Array(h);
  for (let y = 0; y < h; y++) {
    const fTop = yToFreq(y, h);
    const fBot = yToFreq(y + 1, h);
    rowA[y] = Math.ceil(fBot / binHz);
    rowB[y] = Math.min(Math.floor(fTop / binHz), n - 1);
    rowF[y] = Math.min(yToFreq(y + 0.5, h) / binHz, n - 1.001);
  }
}

// ---------------------------------------------------------------
//   Drawing
// ---------------------------------------------------------------

// Colours for a bright hidden message, used instead of the levels from the settings.
const BRIGHT_LEVELS = { minDb: -100, maxDb: -30 };

let colImage = null;

function drawSpecColumn(colW) {
  const w = spec.width;
  const h = spec.height;

  specCtx.drawImage(spec, colW, 0, w - colW, h, 0, 0, w - colW, h);

  if (!colImage || colImage.width !== colW || colImage.height !== h) {
    colImage = specCtx.createImageData(colW, h);
  }
  const px = new Uint32Array(colImage.data.buffer);
  const { minDb: lo, maxDb: hi } = message && message.bright ? BRIGHT_LEVELS : settings;
  const k = 255 / Math.max(1, hi - lo);
  const d = freqData;

  for (let y = 0; y < h; y++) {
    let v;
    const a = rowA[y];
    const b = rowB[y];
    if (b >= a) {
      v = d[a];
      for (let i = a + 1; i <= b; i++) if (d[i] > v) v = d[i];
    } else {
      const f = rowF[y];
      const i = f | 0;
      const t = f - i;
      v = d[i] * (1 - t) + d[i + 1] * t;
    }
    let c = ((v - lo) * k) | 0; // -Infinity / NaN become 0
    if (c < 0) c = 0;
    else if (c > 255) c = 255;
    const color = lut[c];
    const o = y * colW;
    for (let x = 0; x < colW; x++) px[o + x] = color;
  }
  specCtx.putImageData(colImage, w - colW, 0);
}

function drawWave() {
  const w = wave.width;
  const h = wave.height;
  const d = timeData;
  const n = d.length;
  const mid = h / 2;

  waveCtx.fillStyle = '#0b0b0e';
  waveCtx.fillRect(0, 0, w, h);
  waveCtx.fillStyle = 'rgba(255,255,255,0.08)';
  waveCtx.fillRect(0, Math.round(mid), w, 1);

  if (!n) return;
  waveCtx.fillStyle = '#4fd1c5';
  const spp = n / w;
  for (let x = 0; x < w; x++) {
    const s = Math.floor(x * spp);
    const e = Math.max(s + 1, Math.floor((x + 1) * spp));
    let mn = 1;
    let mx = -1;
    for (let i = Math.max(0, s - 1); i < e && i < n; i++) {
      const v = d[i];
      if (v < mn) mn = v;
      if (v > mx) mx = v;
    }
    const y1 = mid - mx * mid;
    const y2 = mid - mn * mid;
    waveCtx.fillRect(x, y1, 1, Math.max(1, y2 - y1));
  }
}

function niceStep(x) {
  const p = Math.pow(10, Math.floor(Math.log10(x)));
  for (const m of [1, 2, 5, 10]) if (m * p >= x) return m * p;
  return 10 * p;
}

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function noteName(f) {
  const m = 12 * Math.log2(f / 440) + 69;
  const r = Math.round(m);
  const cents = Math.round((m - r) * 100);
  return `${NOTES[((r % 12) + 12) % 12]}${Math.floor(r / 12) - 1} ${cents >= 0 ? '+' : ''}${cents}¢`;
}

const formatFreq = (f) => (f >= 1000 ? `${+(f / 1000).toFixed(f >= 10000 ? 1 : 2)} kHz` : `${Math.round(f)} Hz`);

function drawAxis() {
  const w = axis.width;
  const h = axis.height;
  axisCtx.clearRect(0, 0, w, h);

  const { fMin, fMax } = freqRange();
  let ticks;
  if (settings.scale === 'log') {
    ticks = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].filter((f) => f > fMin && f < fMax);
  } else {
    const step = niceStep(fMax / 8);
    ticks = [];
    for (let f = step; f < fMax; f += step) ticks.push(f);
  }

  axisCtx.font = `${11 * dpr}px system-ui, sans-serif`;
  axisCtx.textBaseline = 'bottom';
  for (const f of ticks) {
    const y = Math.round(freqToY(f, h)) + 0.5;
    if (y < 16 * dpr) continue;
    axisCtx.fillStyle = 'rgba(255,255,255,0.12)';
    axisCtx.fillRect(0, y, w, 1);
    axisCtx.fillStyle = 'rgba(255,255,255,0.85)';
    axisCtx.fillRect(0, y, 8 * dpr, 1);
    axisCtx.fillStyle = 'rgba(0,0,0,0.6)';
    const label = formatFreq(f);
    const tw = axisCtx.measureText(label).width;
    axisCtx.fillRect(10 * dpr, y - 14 * dpr, tw + 6 * dpr, 13 * dpr);
    axisCtx.fillStyle = '#fff';
    axisCtx.fillText(label, 13 * dpr, y - 2 * dpr);
  }
}

// ---------------------------------------------------------------
//   Main loop
// ---------------------------------------------------------------

let lastFrameTime = 0;
let scrollRemainder = 0;

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - lastFrameTime) / 1000);
  lastFrameTime = now;
  if (!source || paused || !analyser) return;
  analyser.getFloatFrequencyData(freqData);
  analyser.getFloatTimeDomainData(timeData);
  drawWave();
  scrollRemainder += scrollPxPerSecond() * dt;
  const colW = Math.floor(scrollRemainder);
  if (colW > 0) {
    scrollRemainder -= colW;
    drawSpecColumn(colW);
  }
}

// ---------------------------------------------------------------
//   Resize
// ---------------------------------------------------------------

function fitCanvas(c) {
  const r = c.getBoundingClientRect();
  const w = Math.max(1, Math.round(r.width * dpr));
  const h = Math.max(1, Math.round(r.height * dpr));
  if (c.width === w && c.height === h) return false;
  c.width = w;
  c.height = h;
  return true;
}

function resize() {
  dpr = window.devicePixelRatio || 1;

  // Keep the already drawn spectrogram, stretched to the new size.
  const old = document.createElement('canvas');
  old.width = spec.width;
  old.height = spec.height;
  old.getContext('2d').drawImage(spec, 0, 0);

  fitCanvas(wave);
  if (fitCanvas(spec)) {
    specCtx.fillStyle = '#000';
    specCtx.fillRect(0, 0, spec.width, spec.height);
    specCtx.imageSmoothingEnabled = false;
    specCtx.drawImage(old, 0, 0, spec.width, spec.height);
  }
  fitCanvas(axis);

  rebuildRowMap();
  drawAxis();
  drawWave();
}

new ResizeObserver(resize).observe($('specPane'));

// ---------------------------------------------------------------
//   Frequency cursor (mouse / touch)
// ---------------------------------------------------------------

function showCursor(e) {
  const r = $('specPane').getBoundingClientRect();
  const y = e.clientY - r.top;
  if (y < 0 || y > r.height) return;
  const f = yToFreq(y, r.height);
  cursor.hidden = false;
  cursor.style.top = `${y}px`;
  cursor.firstElementChild.textContent = `${formatFreq(f)}  ${noteName(f)}`;
}

$('specPane').addEventListener('pointermove', showCursor);
$('specPane').addEventListener('pointerdown', showCursor);
for (const ev of ['pointerleave', 'pointercancel']) {
  $('specPane').addEventListener(ev, () => { cursor.hidden = true; });
}

// ---------------------------------------------------------------
//   UI wiring
// ---------------------------------------------------------------

$('btnMic').addEventListener('click', () => {
  if (source === 'mic') stopAll();
  else startMic();
});

const isImage = (file) => file.type.startsWith('image/') || /\.(png|jpe?g|gif|webp|bmp)$/i.test(file.name);

$('fileInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    if (isImage(file)) imageToSound(file);
    else openSound(file);
  }
  e.target.value = '';
});

$('btnRec').addEventListener('click', () => {
  if (recNode) stopRecording();
  else startRecording().catch((e) => setStatus('recError', e.message));
});

$('btnSaveAudio').addEventListener('click', () => {
  if (generatedAudio) saveBlob(generatedAudio, $('btnSaveAudio').dataset.name || `kartinka-${timestamp()}.wav`);
});

$('btnSettings').addEventListener('click', () => {
  $('settings').hidden = !$('settings').hidden;
});

$('btnLang').addEventListener('click', () => {
  lang = lang === 'bg' ? 'en' : 'bg';
  localStorage.setItem(LANG_KEY, lang);
  applyLang();
});

$('credit').addEventListener('click', () => $('about').showModal());
$('aboutOk').addEventListener('click', () => $('about').close());
$('about').addEventListener('click', (e) => {
  if (e.target === $('about')) $('about').close();
});
for (const btn of document.querySelectorAll('#about .copy')) {
  btn.addEventListener('click', async () => {
    const value = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const t = document.createElement('textarea');
      t.value = value;
      document.body.append(t);
      t.select();
      document.execCommand('copy');
      t.remove();
    }
    setStatus('copied');
  });
}

$('btnSave').addEventListener('click', () => {
  // Only the spectrogram itself. The waveform and the Hz labels would become extra sound.
  spec.toBlob((blob) => saveBlob(blob, `spectrogram-${timestamp()}.png`));
});

document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || document.querySelector('dialog[open]')) return;
  if (e.code === 'Space') {
    if (e.target === player) return; // the playback bar handles Space itself
    e.preventDefault(); // also keeps Space from pressing Stop while the microphone is on
    togglePause();
  } else if (e.code === 'Escape') {
    stopAll();
  }
});

const CONTROLS = {
  fftSize: 'setFft',
  scale: 'setScale',
  maxFreq: 'setMaxFreq',
  colormap: 'setColormap',
  speed: 'setSpeed',
  minDb: 'setMinDb',
  maxDb: 'setMaxDb',
  imageSeconds: 'setImageSeconds',
};

function updateOutputs() {
  $('outSpeed').textContent = settings.speed;
  $('outMinDb').textContent = settings.minDb;
  $('outMaxDb').textContent = settings.maxDb;
}

function onSettingChanged(key) {
  if (key === 'minDb' && settings.minDb > settings.maxDb - 10) {
    settings.maxDb = Math.min(0, settings.minDb + 10);
    $('setMaxDb').value = settings.maxDb;
  }
  if (key === 'maxDb' && settings.maxDb < settings.minDb + 10) {
    settings.minDb = settings.maxDb - 10;
    $('setMinDb').value = settings.minDb;
  }
  if (key === 'fftSize') applyFftSize();
  if (key === 'scale' || key === 'maxFreq') {
    rebuildRowMap();
    drawAxis();
  }
  if (key === 'colormap') lut = buildLut(COLORMAPS[settings.colormap]);
  updateOutputs();
  saveSettings();
}

for (const [key, id] of Object.entries(CONTROLS)) {
  const el = $(id);
  el.value = settings[key];
  el.addEventListener('input', () => {
    settings[key] = typeof DEFAULTS[key] === 'number' ? Number(el.value) : el.value;
    onSettingChanged(key);
  });
}
updateOutputs();
applyLang();

// ---------------------------------------------------------------
//   Hidden message (text or picture -> sound)
// ---------------------------------------------------------------

const HIDE_ROWS = 220;
const HIDE_COLS = 600;
// The bands stay above the blurry low notes and below what small speakers lose.
const HIDE_BANDS = { log: [500, 10000], lin: [1000, 9000] };
const HIDE_TONE_DB = -42; // about how loud a letter measures, for the colours of the preview
const HIDE_MIN_TOP = 12000; // the spectrogram must reach at least this high to show a band

const hidden = { mode: 'text', scale: 'log', seconds: 0, picture: null, screen: { width: 0, height: 0 } };

const hideLevels = () => (settings.hideBright ? BRIGHT_LEVELS : settings);
const hideSeconds = () => hidden.seconds || fitSeconds();

// The phone keyboard squeezes the spectrogram while typing, so its size is taken
// when the dialog opens, and again only if the phone is turned.
function measureScreen() {
  hidden.screen = { width: spec.width, height: spec.height };
}

// Width / height the message will have on the spectrogram.
function hideAspect() {
  if (hidden.screen.width !== spec.width) measureScreen();
  const nyquist = sampleRate() / 2;
  const top = Math.min(Math.max(settings.maxFreq || nyquist, HIDE_MIN_TOP), nyquist);
  const [f0, f1] = HIDE_BANDS[hidden.scale];
  const part = hidden.scale === 'log' ? Math.log(f1 / f0) / Math.log(top / 20) : (f1 - f0) / top;
  return (hideSeconds() * scrollPxPerSecond()) / (hidden.screen.height * part);
}

// Splits words into `count` lines, keeping the widest line as short as possible.
function splitLines(words, count, width) {
  let best = null;
  const walk = (from, lines) => {
    if (lines.length === count) {
      if (from < words.length) return;
      const widest = Math.max(...lines.map(width));
      if (!best || widest < best.widest) best = { widest, lines };
      return;
    }
    for (let to = from + 1; to <= words.length; to++) walk(to, [...lines, words.slice(from, to).join(' ')]);
  };
  walk(0, []);
  return best;
}

// `squash` undoes the stretch between this canvas and the spectrogram.
function drawHiddenText(cx, squash) {
  const words = $('hideInput').value.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return;
  cx.font = 'bold 100px system-ui, sans-serif';
  cx.textAlign = 'center';
  cx.fillStyle = '#fff';
  let best = null;
  for (let count = 1; count <= Math.min(3, words.length); count++) {
    const { widest, lines } = splitLines(words, count, (l) => cx.measureText(l).width);
    const sizes = lines.map((l) => cx.measureText(l));
    const up = Math.max(...sizes.map((m) => m.actualBoundingBoxAscent));
    const down = Math.max(0, ...sizes.map((m) => m.actualBoundingBoxDescent));
    const step = up + down + 12;
    const fitX = (HIDE_COLS - 10) / widest / squash;
    const fitY = (HIDE_ROWS - 4) / (step * count - 12);
    const size = Math.min(fitX, fitY);
    // Letters may be stretched up to twice to fill the band.
    if (!best || size > best.size) {
      best = { size, lines, up, step, sx: Math.min(fitX, fitY * 2) * squash, sy: Math.min(fitY, fitX * 2) };
    }
  }
  const { lines, up, step, sx, sy } = best;
  const top = (HIDE_ROWS - (step * lines.length - 12) * sy) / 2;
  lines.forEach((line, i) => {
    cx.setTransform(sx, 0, 0, sy, HIDE_COLS / 2, top + (step * i + up) * sy);
    cx.fillText(line, 0, 0);
  });
  cx.resetTransform();
}

function drawHiddenPicture(cx, squash) {
  const pic = hidden.picture;
  if (!pic) return;
  const k = Math.min(HIDE_COLS / (pic.width * squash), HIDE_ROWS / pic.height);
  const w = Math.max(1, Math.floor(pic.width * squash * k));
  const h = Math.max(1, Math.floor(pic.height * k));
  const x = (HIDE_COLS - w) >> 1;
  const y = (HIDE_ROWS - h) >> 1;
  cx.drawImage(pic, x, y, w, h);
  // Mostly-light pictures are inverted, so the drawing sounds and not the background.
  const image = cx.getImageData(x, y, w, h);
  const d = image.data;
  let sum = 0;
  for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
  if (sum / (d.length / 4) <= 127.5) return;
  for (let i = 0; i < d.length; i += 4) for (let c = 0; c < 3; c++) d[i + c] = 255 - d[i + c];
  cx.putImageData(image, x, y);
}

function drawHidden() {
  const c = document.createElement('canvas');
  c.width = HIDE_COLS;
  c.height = HIDE_ROWS;
  const cx = c.getContext('2d', { willReadFrequently: true });
  cx.fillStyle = '#000';
  cx.fillRect(0, 0, HIDE_COLS, HIDE_ROWS);
  const squash = HIDE_COLS / HIDE_ROWS / hideAspect();
  if (hidden.mode === 'text') drawHiddenText(cx, squash);
  else drawHiddenPicture(cx, squash);
  return c;
}

const brightness = (d, i) => (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;

function refreshHidden() {
  for (const [id, key] of Object.entries(HIDE_CHOICES)) {
    for (const b of $(id).children) b.classList.toggle('on', b.dataset.value === String(hidden[key]));
  }
  const isText = hidden.mode === 'text';
  $('hideInput').hidden = !isText;
  $('hidePick').hidden = isText;
  const ready = isText ? !!$('hideInput').value.trim() : !!hidden.picture;
  $('hidePlay').disabled = !ready;
  $('hideSave').disabled = !ready;

  const note = t(hidden.scale === 'log' ? 'hideNoteLog' : 'hideNoteLin');
  $('hideNote').textContent = hideSeconds() > visibleSeconds() ? `${note} ${t('hideTooLong')}` : note;

  $('hideBright').checked = settings.hideBright;

  const view = $('hidePreview');
  const cx = view.getContext('2d', { willReadFrequently: true });
  const aspect = hideAspect();
  const h = Math.min(view.height - 16, (view.width - 16) / aspect);
  const w = h * aspect;
  cx.fillStyle = '#000';
  cx.fillRect(0, 0, view.width, view.height);
  cx.drawImage(drawHidden(), (view.width - w) / 2, (view.height - h) / 2, w, h);
  const image = cx.getImageData(0, 0, view.width, view.height);
  const px = new Uint32Array(image.data.buffer);
  const { minDb, maxDb } = hideLevels();
  const level = 255 * Math.min(1, Math.max(0, (HIDE_TONE_DB - minDb) / (maxDb - minDb)));
  for (let i = 0; i < px.length; i++) px[i] = lut[Math.round(brightness(image.data, i) * level)];
  cx.putImageData(image, 0, 0);
}

async function hiddenWav() {
  setStatus('converting');
  await new Promise((r) => setTimeout(r, 30));
  ensureContext();
  const d = drawHidden().getContext('2d').getImageData(0, 0, HIDE_COLS, HIDE_ROWS).data;
  const bright = new Float32Array(HIDE_ROWS * HIDE_COLS);
  for (let i = 0; i < bright.length; i++) bright[i] = brightness(d, i);
  const [f0, f1] = HIDE_BANDS[hidden.scale];
  const isLog = hidden.scale === 'log';
  const rowFreq = (r) => {
    const up = 1 - (r + 0.5) / HIDE_ROWS;
    return isLog ? f0 * Math.pow(f1 / f0, up) : f0 + (f1 - f0) * up;
  };
  const rate = audioCtx.sampleRate;
  const { minDb, maxDb } = hideLevels();
  const wav = generatedWav(pictureTones(bright, HIDE_ROWS, HIDE_COLS, rate, hideSeconds(), maxDb - minDb, rowFreq), rate);
  return wav && markWav(wav, { scale: hidden.scale, bright: settings.hideBright });
}

// A saved message carries a small extra WAV chunk with its scale and brightness,
// so opening the file here shows it the way Play does. Other players skip the chunk.
const MARK_ID = 'sgMs';
const MARK_BYTES = 10; // id, length, scale, brightness

function markWav(wav, { scale, bright }) {
  const size = new DataView(new ArrayBuffer(4));
  size.setUint32(0, wav.size - 8 + MARK_BYTES, true);
  const chunk = new Uint8Array(MARK_BYTES);
  for (let i = 0; i < 4; i++) chunk[i] = MARK_ID.charCodeAt(i);
  chunk[4] = 2;
  chunk[8] = scale === 'lin' ? 1 : 0;
  chunk[9] = bright ? 1 : 0;
  return new Blob([wav.slice(0, 4), size, wav.slice(8), chunk], { type: 'audio/wav' });
}

async function readMark(file) {
  if (file.size <= 44 + MARK_BYTES) return null;
  const d = new Uint8Array(await file.slice(-MARK_BYTES).arrayBuffer());
  if (String.fromCharCode(...d.slice(0, 4)) !== MARK_ID || d[4] !== 2) return null;
  return { scale: d[8] === 1 ? 'lin' : 'log', bright: d[9] === 1 };
}

// Gets the spectrogram ready for a message; call `play` to load its sound.
function showMessage(mark, play) {
  changeSetting('scale', mark.scale);
  if (settings.maxFreq && settings.maxFreq < HIDE_MIN_TOP) changeSetting('maxFreq', HIDE_MIN_TOP);
  specCtx.fillStyle = '#000';
  specCtx.fillRect(0, 0, spec.width, spec.height);
  play();
  message = mark;
}

async function openSound(file) {
  const mark = await readMark(file).catch(() => null);
  if (mark) showMessage(mark, () => startFile(file));
  else startFile(file);
}

// The text itself stays out of the name, so the file does not give the message away.
const hiddenName = () => `poslanie-${timestamp()}.wav`;

function changeSetting(key, value) {
  if (settings[key] === value) return;
  settings[key] = value;
  $(CONTROLS[key]).value = value;
  onSettingChanged(key);
}

async function playHidden() {
  $('hide').close();
  const wav = await hiddenWav();
  if (!wav) return;
  showMessage({ scale: hidden.scale, bright: settings.hideBright }, () => playGenerated(wav, hiddenName()));
  setStatus('hidden');
}

async function saveHidden() {
  $('hide').close();
  const wav = await hiddenWav();
  if (wav) await saveBlob(wav, hiddenName());
}

player.addEventListener('ended', () => {
  // The picture stops with the sound, so it does not scroll away before it is saved.
  // A short wait lets the last column reach the screen.
  setTimeout(() => {
    if (source === 'file' && player.ended) setPaused(true);
  }, 120);
});

const HIDE_CHOICES = { hideMode: 'mode', hideScale: 'scale', hideSeconds: 'seconds' };

for (const [id, key] of Object.entries(HIDE_CHOICES)) {
  $(id).addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    hidden[key] = key === 'seconds' ? Number(b.dataset.value) : b.dataset.value;
    refreshHidden();
  });
}

$('btnHide').addEventListener('click', () => {
  $('hideInput').placeholder = t('hidePlaceholder');
  measureScreen();
  $('hide').showModal();
  refreshHidden();
});
$('hideClose').addEventListener('click', () => $('hide').close());
$('hide').addEventListener('pointerdown', (e) => {
  const r = $('hide').getBoundingClientRect();
  const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  if (e.target === $('hide') && outside) $('hide').close();
});
$('hideInput').addEventListener('input', refreshHidden);
$('hideBright').addEventListener('change', () => {
  settings.hideBright = $('hideBright').checked;
  saveSettings();
  refreshHidden();
});
$('hideInput').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  e.preventDefault(); // otherwise the same key press opens the dialog again
  if (!$('hidePlay').disabled) playHidden();
});
$('hideFile').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    hidden.picture = await createImageBitmap(file);
  } catch {
    hidden.picture = null;
    $('hide').close();
    setStatus('badImage');
  }
  refreshHidden();
});
$('hidePlay').addEventListener('click', playHidden);
$('hideSave').addEventListener('click', saveHidden);

// ---------------------------------------------------------------
//   Start
// ---------------------------------------------------------------

resize();
requestAnimationFrame(frame);

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
