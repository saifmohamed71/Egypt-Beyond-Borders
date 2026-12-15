(() => {
  const storageKey = 'egypt-site-patriotic-song';
  const scriptUrl = document.currentScript.src;
  const audioUrl = new URL('../music/egyptian-war-song.mp3', scriptUrl).href;
  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null'); } catch {}

  const dock = document.createElement('aside');
  dock.className = 'music-dock';
  dock.setAttribute('aria-label', 'التحكم في موسيقى الموقع');
  dock.innerHTML = '<div class="music-controls"><button type="button" class="music-toggle" aria-label="إيقاف الموسيقى" title="إيقاف الموسيقى">⏸</button></div>';
  document.body.append(dock);

  const button = dock.querySelector('.music-toggle');
  const audio = new Audio(audioUrl);
  audio.loop = true;
  audio.preload = 'auto';
  audio.setAttribute('aria-hidden', 'true');
  audio.tabIndex = -1;
  dock.append(audio);

  let shouldPlay = saved ? saved.playing !== false : true;
  let positionRestored = false;
  audio.autoplay = shouldPlay;

  function setControl(isPlaying) {
    button.textContent = isPlaying ? '⏸' : '▶';
    const label = isPlaying ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى';
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  function saveState() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({ time: audio.currentTime || 0, playing: shouldPlay }));
    } catch {}
  }

  function playAudio() {
    const result = audio.play();
    if (result?.then) result.catch(() => setControl(false));
  }

  function restoreAndStart() {
    if (positionRestored) return;
    positionRestored = true;
    if (saved && Number.isFinite(saved.time) && saved.time > 0 && Number.isFinite(audio.duration)) {
      audio.currentTime = Math.min(saved.time, Math.max(0, audio.duration - 0.25));
    }
    setControl(shouldPlay);
    if (shouldPlay) playAudio();
  }

  button.addEventListener('click', () => {
    shouldPlay = audio.paused;
    setControl(shouldPlay);
    if (shouldPlay) playAudio();
    else audio.pause();
    saveState();
  });

  audio.addEventListener('loadedmetadata', restoreAndStart, { once: true });
  audio.addEventListener('play', () => { shouldPlay = true; setControl(true); });
  audio.addEventListener('pause', () => { setControl(false); saveState(); });
  audio.addEventListener('error', () => { button.title = 'تعذر تحميل الموسيقى'; });

  if (audio.readyState >= 1) restoreAndStart();
  if (shouldPlay) {
    const resumeAfterGesture = event => {
      if (event.target?.closest?.('.music-toggle')) return;
      if (shouldPlay && audio.paused) playAudio();
    };
    document.addEventListener('pointerdown', resumeAfterGesture, { once: true });
    document.addEventListener('keydown', resumeAfterGesture, { once: true });
  }
  window.setInterval(saveState, 1000);
  window.addEventListener('pagehide', saveState);
})();



