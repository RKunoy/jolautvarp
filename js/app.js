'use strict';

(() => {
  const MIN = 500,
    MAX = 2000,
    START = 520;
  const CAPTURE = 38; // how close the needle must be to pick up a station
  const HOLD_MS = 600; // how long it must rest on the hidden station

  const { gift: GIFT, text: TEXT } = CONFIG;
  const STATIONS = [...CONFIG.stations, GIFT];

  const $ = (id) => document.getElementById(id);
  const set = $('set'),
    tune = $('tune'),
    dial = $('dial'),
    knob = $('knob');
  const heard = new Set();
  let on = false,
    found = false,
    current = null,
    holdTimer = 0,
    audio = null;

  /* ---------- Sound ---------- */
  function createAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      hiss = ctx.createGain();
    noise.buffer = buffer;
    noise.loop = true;
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    hiss.gain.value = 0;
    noise.connect(filter).connect(hiss).connect(ctx.destination);
    noise.start();
    return { ctx, hiss };
  }

  function setHiss(level) {
    if (audio) audio.hiss.gain.setTargetAtTime(level, audio.ctx.currentTime, 0.05);
  }

  function note(freq, delay, length, volume = 0.12) {
    if (!audio) return;
    const { ctx } = audio,
      start = ctx.currentTime + delay;
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + length);
  }

  /* ---------- Gift audio ---------- */
  const music = new Audio(GIFT.audio);
  music.preload = 'auto';
  music.addEventListener('error', () => console.error(`Could not load ${GIFT.audio}`));

  // Phones only allow sound that starts from a tap. Playing it silently when the
  // radio is switched on lets it start by itself when the station is found.
  function unlockMusic() {
    music.muted = true;
    music
      .play()
      .then(() => {
        if (!found) stopMusic();
      })
      .catch(() => {
        /* interrupted or missing file: the reveal still works */
      })
      .finally(() => {
        music.muted = false;
      });
  }

  function startMusic() {
    music.muted = false;
    music.currentTime = GIFT.audioStart;
    music.play().catch((error) => console.error('Could not play the gift audio', error));
  }

  function stopMusic() {
    music.pause();
    music.currentTime = GIFT.audioStart;
  }

  /* ---------- Display ---------- */
  function show(name, blurb) {
    if ($('name').textContent === name) return;
    $('name').textContent = name;
    $('blurb').textContent = blurb;
  }

  function hint() {
    if (heard.size >= 3) return TEXT.hintFarRight;
    if (heard.size) return TEXT.hintWrong;
    return TEXT.hintTurn;
  }

  function moveNeedle() {
    const value = +tune.value;
    $('needle').style.left = 4 + (92 * (value - MIN)) / (MAX - MIN) + '%';
    knob.style.transform = `rotate(${(value - MIN) * 0.6}deg)`;
  }

  function update() {
    moveNeedle();
    if (!on || found) return;
    const value = +tune.value;
    const nearest = STATIONS.reduce((a, b) => (Math.abs(b.at - value) < Math.abs(a.at - value) ? b : a));
    const distance = Math.abs(nearest.at - value);
    const station = distance <= CAPTURE ? nearest : null;
    setHiss(0.02 + 0.13 * Math.min(1, distance / 100));

    if (station !== current) {
      current = station;
      clearTimeout(holdTimer);
      if (!station) show(TEXT.staticName, TEXT.staticBlurb);
      else {
        show(station.name, station.blurb);
        note(station.at / 2, 0, 0.35);
        note(station.at / 1.6, 0.13, 0.4);
        if (station === GIFT) holdTimer = setTimeout(reveal, HOLD_MS);
        else heard.add(station.at);
      }
    }
    $('hint').textContent = hint();
  }

  function tuneTo(value) {
    if (!on || found) return;
    tune.value = Math.round(value);
    update();
  }

  function reveal() {
    found = true;
    tune.value = GIFT.at;
    tune.disabled = true;
    moveNeedle();
    setHiss(0);
    startMusic();
    show(GIFT.foundName, GIFT.foundBlurb);
    set.classList.add('found');
    $('slot').hidden = false;
    $('hint').textContent = GIFT.foundHint;
    $('power').textContent = TEXT.again;
    $('ticket').focus({ preventScroll: true });
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    $('slot').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
  }

  function reset() {
    stopMusic();
    clearTimeout(holdTimer);
    found = false;
    current = null;
    heard.clear();
    set.classList.remove('found');
    $('slot').hidden = true;
    tune.value = START;
  }

  function togglePower() {
    if (found) {
      reset();
      on = false;
    }
    on = !on;
    if (on) {
      try {
        audio ??= createAudio();
        audio?.ctx.resume();
      } catch {
        audio = null;
      }
      unlockMusic();
    } else {
      clearTimeout(holdTimer);
      current = null;
      setHiss(0);
    }
    set.classList.toggle('on', on);
    tune.disabled = !on;
    $('power').textContent = on ? TEXT.switchOff : TEXT.switchOn;
    if (on) {
      show(TEXT.staticName, TEXT.staticBlurb);
      update();
    } else {
      show(TEXT.offName, TEXT.offBlurb);
      $('hint').textContent = TEXT.hintStart;
    }
  }

  /* ---------- Controls ---------- */
  function drag(el, onMove) {
    el.addEventListener('pointerdown', (e) => {
      el.setPointerCapture(e.pointerId);
      onMove(e, true);
    });
    el.addEventListener('pointermove', (e) => {
      if (el.hasPointerCapture(e.pointerId)) onMove(e, false);
    });
  }

  drag(dial, (e) => {
    const box = dial.getBoundingClientRect();
    const ratio = ((e.clientX - box.left) / box.width - 0.04) / 0.92;
    tuneTo(MIN + Math.min(1, Math.max(0, ratio)) * (MAX - MIN));
  });

  let lastAngle = 0,
    knobValue = 0;
  drag(knob, (e, first) => {
    const box = knob.getBoundingClientRect();
    const angle =
      (Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2) * 180) /
      Math.PI;
    if (first) knobValue = +tune.value;
    else {
      const turn = ((angle - lastAngle + 540) % 360) - 180; // shortest way round
      knobValue = Math.min(MAX, Math.max(MIN, knobValue + turn / 0.6));
      tuneTo(knobValue);
    }
    lastAngle = angle;
  });

  tune.addEventListener('input', update);
  $('power').addEventListener('click', togglePower);

  /* ---------- Drawing ---------- */
  function drawTicks() {
    const width = $('ticks').clientWidth;
    let out = '';
    // The last label marks the hidden station instead of the end of the scale.
    const labels = [500, 1000, 1500, GIFT.at];
    const marks = new Set(labels);
    for (let v = MIN; v <= MAX; v += 50) marks.add(v);
    for (const v of marks) {
      const x = width * (0.04 + (0.92 * (v - MIN)) / (MAX - MIN)),
        major = labels.includes(v);
      out += `<path d="M${x} 96V${major ? 62 : 76}" stroke="currentColor" stroke-width="${major ? 3 : 1.5}"/>`;
      if (major) out += `<text x="${Math.min(width - 20, Math.max(18, x))}" y="50">${v}</text>`;
    }
    $('ticks').innerHTML = out;
  }

  function drawLights() {
    const width = $('lights').clientWidth,
      count = Math.max(8, Math.round(width / 46));
    const colours = ['#ffd36b', '#ff9d9d', '#8fe0e6', '#fff3d6'];
    const y = (x) => 18 + 26 * Math.abs(Math.sin((x / width) * Math.PI * 3));
    let wire = `M0 ${y(0)}`,
      bulbs = '';
    for (let x = 0; x <= width; x += 8) wire += `L${x} ${y(x)}`;
    for (let i = 0; i < count; i++) {
      const x = (width * (i + 0.5)) / count;
      bulbs += `<circle cx="${x}" cy="${y(x) + 8}" r="6" fill="${colours[i % 4]}" style="animation-delay:${-i * 0.7}s"/>`;
    }
    $('lights').innerHTML = `<path d="${wire}" fill="none" stroke="#3d0a16" stroke-width="3"/>${bulbs}`;
  }

  const resizeWatcher = new ResizeObserver(() => {
    drawTicks();
    drawLights();
  });
  resizeWatcher.observe(document.body);
  moveNeedle();
})();
