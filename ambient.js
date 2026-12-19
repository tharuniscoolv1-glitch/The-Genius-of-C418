(() => {
  const STEPS = 16;

  const MOODS = {
    calm: {
      name: "Calm",
      pianoHi: [659.25, 659.25, 783.99, 659.25, 523.25, 587.33, 659.25, 523.25, 587.33, 659.25, 523.25, 440.0, 587.33, 523.25, 493.88, 587.33],
      pianoMid: [392.0, 493.88, 392.0, 440.0, 329.63, 392.0, 329.63, 293.66, 349.23, 329.63, 293.66, 349.23, 392.0, 329.63, 293.66, 329.63],
      pianoLo: [261.63, 261.63, 293.66, 261.63, 220.0, 220.0, 261.63, 220.0, 174.61, 174.61, 220.0, 174.61, 196.0, 196.0, 220.0, 196.0],
      bell: [1046.5, 987.77, 1318.5, 1174.66, 1046.5, 880.0, 987.77, 1318.5, 1046.5, 1174.66, 1318.5, 987.77, 1174.66, 1046.5, 987.77, 1567.98],
      chords: [
        [130.81, 196.0, 246.94, 293.66], // Cmaj9
        [110.0, 164.81, 196.0, 246.94],  // Am9
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 329.63], // G6
      ],
      bass: [65.41, 55.0, 87.31, 98.0],
      strings: [261.63, 220.0, 261.63, 246.94],
    },
    wistful: {
      name: "Wistful",
      pianoHi: [659.25, 587.33, 698.46, 659.25, 587.33, 698.46, 783.99, 659.25, 587.33, 523.25, 659.25, 587.33, 523.25, 493.88, 587.33, 523.25],
      pianoMid: [349.23, 440.0, 392.0, 349.23, 392.0, 440.0, 493.88, 392.0, 329.63, 392.0, 440.0, 329.63, 293.66, 349.23, 392.0, 329.63],
      pianoLo: [174.61, 220.0, 174.61, 261.63, 196.0, 246.94, 196.0, 293.66, 164.81, 196.0, 246.94, 164.81, 146.83, 220.0, 196.0, 220.0],
      bell: [1174.66, 1318.5, 1046.5, 987.77, 1396.91, 1318.5, 1174.66, 987.77, 1046.5, 987.77, 1174.66, 1318.5, 1174.66, 1046.5, 987.77, 880.0],
      chords: [
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 329.63], // G6
        [164.81, 196.0, 246.94, 293.66], // Em7
        [146.83, 220.0, 261.63, 329.63], // Dm9
      ],
      bass: [87.31, 98.0, 82.41, 73.42],
      strings: [329.63, 293.66, 246.94, 261.63],
    },
    twilight: {
      name: "Twilight",
      pianoHi: [659.25, 587.33, 493.88, 659.25, 523.25, 659.25, 783.99, 523.25, 587.33, 493.88, 659.25, 587.33, 493.88, 523.25, 440.0, 493.88],
      pianoMid: [392.0, 493.88, 329.63, 369.99, 329.63, 392.0, 493.88, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 369.99, 329.63, 293.66],
      pianoLo: [164.81, 246.94, 196.0, 246.94, 130.81, 196.0, 246.94, 196.0, 196.0, 246.94, 293.66, 196.0, 146.83, 220.0, 185.0, 220.0],
      bell: [987.77, 1318.5, 1174.66, 987.77, 1046.5, 1318.5, 1567.98, 1046.5, 1174.66, 987.77, 783.99, 987.77, 1108.73, 987.77, 880.0, 739.99],
      chords: [
        [164.81, 246.94, 369.99, 392.0], // Em9
        [130.81, 196.0, 246.94, 329.63], // Cmaj7
        [196.0, 246.94, 293.66, 329.63], // G6
        [146.83, 220.0, 293.66, 329.63], // Dadd9
      ],
      bass: [82.41, 65.41, 98.0, 73.42],
      strings: [246.94, 329.63, 293.66, 220.0],
    },
  };

  const TRACKS = [
    { id: "pianoHi", label: "Piano Hi", tag: "Keys", family: "pan" },
    { id: "pianoMid", label: "Piano Mid", tag: "Keys", family: "pan" },
    { id: "pianoLo", label: "Piano Lo", tag: "Keys", family: "pan" },
    { id: "bell", label: "Glass Bell", tag: "Sparkle", family: "bell", groupStart: true },
    { id: "strings", label: "Soft Strings", tag: "Swell", family: "bell" },
    { id: "pad", label: "Warm Pad", tag: "Chord", family: "pad", groupStart: true },
    { id: "drone", label: "Sub Drone", tag: "Bass", family: "pad" },
    { id: "pulse", label: "Soft Pulse", tag: "Beat", family: "beat", groupStart: true },
    { id: "rim", label: "Brushed Rim", tag: "Beat", family: "beat" },
    { id: "shaker", label: "Air Shaker", tag: "Beat", family: "beat" },
    { id: "tom", label: "Deep Tom", tag: "Beat", family: "beat" },
  ];

  const PRESETS = {
    morning: {
      mood: "calm",
      tempo: 78,
      space: 78,
      textures: { rain: false, wind: true, tape: true },
      steps: {
        pianoHi: [0, 6, 12],
        pianoMid: [2, 9, 14],
        pianoLo: [0, 8],
        bell: [6, 15],
        strings: [0, 8],
        pad: [0, 8],
        drone: [0, 4, 8, 12],
        pulse: [0, 8],
        rim: [4, 12],
        shaker: [2, 6, 10, 14],
        tom: [],
      },
    },
    rainy: {
      mood: "twilight",
      tempo: 88,
      space: 86,
      textures: { rain: true, wind: false, tape: true },
      steps: {
        pianoHi: [3, 11],
        pianoMid: [0, 5, 8, 13],
        pianoLo: [0, 4, 12],
        bell: [2, 7, 10, 15],
        strings: [0],
        pad: [0, 8],
        drone: [0, 8, 12],
        pulse: [0, 6, 10],
        rim: [4, 14],
        shaker: [3, 7, 11, 15],
        tom: [2, 12],
      },
    },
    drift: {
      mood: "wistful",
      tempo: 84,
      space: 70,
      textures: { rain: false, wind: false, tape: true },
      steps: {
        pianoHi: [4, 10, 14],
        pianoMid: [0, 6, 12],
        pianoLo: [0, 8],
        bell: [2, 12],
        strings: [4, 12],
        pad: [0, 4, 8, 12],
        drone: [0, 8],
        pulse: [0, 4, 8, 12],
        rim: [2, 6, 10, 14],
        shaker: [1, 3, 5, 7, 9, 11, 13, 15],
        tom: [6, 15],
      },
    },
  };

  // State
  const grid = {};
  const cells = {};
  const stepNumbers = [];
  TRACKS.forEach((t) => {
    grid[t.id] = Array(STEPS).fill(false);
    cells[t.id] = [];
  });

  let currentMood = "calm";
  let tempo = 84;
  let spaceAmount = 0.72;
  let isPlaying = false;
  let timerId = null;
  let currentStep = -1;

  const textureState = {
    rain: { on: false, vol: 0.45, node: null, gain: null },
    wind: { on: false, vol: 0.40, node: null, gain: null },
    tape: { on: false, vol: 0.35, node: null, gain: null },
  };

  // Audio Graph
  let audioCtx = null;
  let dryBus = null;
  let reverbSend = null;
  let reverbWet = null;
  let delayNode = null;
  let delaySend = null;

  // DOM
  const gridEl = document.getElementById("sandbox-grid");
  const playBtn = document.getElementById("sb-play-btn");
  const clearBtn = document.getElementById("sb-clear-btn");
  const tempoSlider = document.getElementById("sb-tempo-slider");
  const tempoValue = document.getElementById("sb-tempo-value");
  const reverbSlider = document.getElementById("sb-reverb-slider");
  const reverbValue = document.getElementById("sb-reverb-value");
  const randomBtn = document.getElementById("sb-random-btn");
  const moodBtns = document.querySelectorAll("#mood-buttons .pill-btn");
  const presetBtns = document.querySelectorAll("#preset-buttons .pill-btn");

  const texControls = {
    rain: {
      btn: document.getElementById("tex-rain-btn"),
      slider: document.getElementById("tex-rain-vol"),
    },
    wind: {
      btn: document.getElementById("tex-wind-btn"),
      slider: document.getElementById("tex-wind-vol"),
    },
    tape: {
      btn: document.getElementById("tex-tape-btn"),
      slider: document.getElementById("tex-tape-vol"),
    },
  };

  // --- Audio Setup ---

  function createImpulseResponse(ctx, duration = 3.2, decay = 2.4) {
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        const white = Math.random() * 2 - 1;
        // Softly smoothed noise for warm, silky cathedral tail
        lastOut = (lastOut + 0.12 * white) / 1.12;
        data[i] = lastOut * env * 1.1;
      }
    }
    return buffer;
  }

  function createPinkNoiseBuffer(ctx, duration = 4) {
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const output = buffer.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  function createTapeNoiseBuffer(ctx, duration = 5) {
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let smooth = 0;
      for (let i = 0; i < length; i++) {
        const hiss = (Math.random() * 2 - 1) * 0.028;
        smooth = smooth * 0.85 + hiss * 0.15;
        // Occasional gentle dust crackle
        const crackle = Math.random() < 0.00055 ? (Math.random() * 2 - 1) * 0.24 : 0;
        data[i] = smooth + crackle;
      }
    }
    return buffer;
  }

  function ensureAudio() {
    if (!audioCtx) {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextCtor();

      const compressor = audioCtx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 20;
      compressor.ratio.value = 3;
      compressor.attack.value = 0.015;
      compressor.release.value = 0.28;

      const master = audioCtx.createGain();
      master.gain.value = 0.8;

      compressor.connect(master);
      master.connect(audioCtx.destination);
      dryBus = compressor;

      // Lush C418 cathedral reverb
      const convolver = audioCtx.createConvolver();
      convolver.buffer = createImpulseResponse(audioCtx, 3.2, 2.3);

      const reverbFilter = audioCtx.createBiquadFilter();
      reverbFilter.type = "lowpass";
      reverbFilter.frequency.value = 2400;

      reverbWet = audioCtx.createGain();
      reverbWet.gain.value = spaceAmount * 0.85;

      reverbSend = audioCtx.createGain();
      reverbSend.gain.value = 1.0;
      reverbSend.connect(reverbFilter);
      reverbFilter.connect(convolver);
      convolver.connect(reverbWet);
      reverbWet.connect(compressor);

      // Soft ambient echo
      delayNode = audioCtx.createDelay(1.2);
      delayNode.delayTime.value = (60 / tempo) * 0.75;

      const delayFilter = audioCtx.createBiquadFilter();
      delayFilter.type = "lowpass";
      delayFilter.frequency.value = 1500;

      const delayFeedback = audioCtx.createGain();
      delayFeedback.gain.value = 0.3;

      const delayWet = audioCtx.createGain();
      delayWet.gain.value = 0.24;

      delaySend = audioCtx.createGain();
      delaySend.gain.value = 1.0;
      delaySend.connect(delayNode);
      delayNode.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(delayNode);
      delayFilter.connect(delayWet);
      delayWet.connect(compressor);
    }

    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    if (delayNode) {
      delayNode.delayTime.setTargetAtTime((60 / tempo) * 0.75, audioCtx.currentTime, 0.06);
    }
    if (reverbWet) {
      reverbWet.gain.setTargetAtTime(spaceAmount * 0.85, audioCtx.currentTime, 0.05);
    }

    return audioCtx;
  }

  // --- Continuous Ambient Textures ---

  function ensureTextureNode(name) {
    const ctx = ensureAudio();
    const state = textureState[name];
    if (state.node) return state;

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;

    const src = ctx.createBufferSource();
    src.loop = true;

    if (name === "rain") {
      src.buffer = createPinkNoiseBuffer(ctx, 4.5);
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 420;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 3400;
      src.connect(hp).connect(lp).connect(gain);
      gain.connect(dryBus);
      gain.connect(reverbSend);
    } else if (name === "wind") {
      src.buffer = createPinkNoiseBuffer(ctx, 6);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 360;
      lp.Q.value = 1.2;

      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.09;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 210;
      lfo.connect(lfoGain).connect(lp.frequency);
      lfo.start();

      src.connect(lp).connect(gain);
      gain.connect(dryBus);
      gain.connect(reverbSend);
    } else if (name === "tape") {
      src.buffer = createTapeNoiseBuffer(ctx, 5);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2600;
      src.connect(lp).connect(gain);
      gain.connect(dryBus);
    }

    src.start();
    state.node = src;
    state.gain = gain;
    return state;
  }

  function updateTextureAudio(name) {
    const state = textureState[name];
    const targetScale = name === "rain" ? 0.55 : name === "wind" ? 0.65 : 0.7;

    if (state.on) {
      ensureTextureNode(name);
      const ctx = audioCtx;
      state.gain.gain.setTargetAtTime(Math.max(0.0001, state.vol * targetScale), ctx.currentTime, 0.25);
    } else if (state.gain && audioCtx) {
      state.gain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.25);
    }

    const { btn } = texControls[name];
    btn.setAttribute("aria-pressed", String(state.on));
    btn.closest(".texture-card")?.classList.toggle("is-on", state.on);
  }

  // --- Instrument Synthesis ---

  function playFeltPiano(freq, velocity = 0.8) {
    const ctx = ensureAudio();
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1450, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 1.8);

    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, now);
    out.gain.linearRampToValueAtTime(0.28 * velocity, now + 0.012);
    out.gain.exponentialRampToValueAtTime(0.0008, now + 2.1);

    filter.connect(out);
    out.connect(dryBus);
    out.connect(reverbSend);
    out.connect(delaySend);

    const body = ctx.createOscillator();
    body.type = "triangle";
    body.frequency.setValueAtTime(freq, now);
    body.connect(filter);
    body.start(now);
    body.stop(now + 2.2);

    const warm = ctx.createOscillator();
    warm.type = "sine";
    warm.frequency.setValueAtTime(freq * 2, now);
    const wg = ctx.createGain();
    wg.gain.setValueAtTime(0.22, now);
    wg.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    warm.connect(wg).connect(filter);
    warm.start(now);
    warm.stop(now + 1.0);

    // Subtle soft felt hammer knock
    const hammer = ctx.createOscillator();
    hammer.type = "sine";
    hammer.frequency.setValueAtTime(140, now);
    hammer.frequency.exponentialRampToValueAtTime(55, now + 0.045);
    const hg = ctx.createGain();
    hg.gain.setValueAtTime(0.14 * velocity, now);
    hg.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);
    hammer.connect(hg).connect(filter);
    hammer.start(now);
    hammer.stop(now + 0.07);
  }

  function playGlassBell(freq, velocity = 0.72) {
    const ctx = ensureAudio();
    const now = ctx.currentTime;

    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, now);
    out.gain.linearRampToValueAtTime(0.16 * velocity, now + 0.005);
    out.gain.exponentialRampToValueAtTime(0.0008, now + 2.2);

    out.connect(dryBus);
    out.connect(reverbSend);
    out.connect(delaySend);

    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);
    osc1.connect(out);
    osc1.start(now);
    osc1.stop(now + 2.3);

    const osc2 = ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2.005, now);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.28, now);
    g2.gain.exponentialRampToValueAtTime(0.0008, now + 1.1);
    osc2.connect(g2).connect(out);
    osc2.start(now);
    osc2.stop(now + 1.2);
  }

  function playSoftStrings(freq, duration = 2.8) {
    const ctx = ensureAudio();
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.linearRampToValueAtTime(980, now + duration * 0.45);
    filter.frequency.linearRampToValueAtTime(500, now + duration + 0.9);

    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, now);
    out.gain.linearRampToValueAtTime(0.11, now + 0.7);
    out.gain.setValueAtTime(0.09, now + duration * 0.75);
    out.gain.exponentialRampToValueAtTime(0.0008, now + duration + 1.1);

    filter.connect(out);
    out.connect(dryBus);
    out.connect(reverbSend);

    [-6, 0, 6].forEach((detune, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 1 ? "triangle" : "sawtooth";
      osc.frequency.setValueAtTime(idx === 0 ? freq * 0.5 : freq, now);
      osc.detune.value = detune;
      const g = ctx.createGain();
      g.gain.value = idx === 1 ? 0.55 : 0.25;
      osc.connect(g).connect(filter);
      osc.start(now);
      osc.stop(now + duration + 1.2);
    });
  }

  function playWarmPad(freqs, duration = 2.6) {
    const ctx = ensureAudio();
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(720, now);
    filter.frequency.linearRampToValueAtTime(1060, now + duration * 0.5);
    filter.frequency.linearRampToValueAtTime(540, now + duration + 1.2);

    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, now);
    out.gain.linearRampToValueAtTime(0.1, now + 0.45);
    out.gain.setValueAtTime(0.085, now + duration * 0.7);
    out.gain.exponentialRampToValueAtTime(0.0008, now + duration + 1.3);

    filter.connect(out);
    out.connect(dryBus);
    out.connect(reverbSend);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(f, now);
      osc.detune.value = idx % 2 === 0 ? -4.5 : 4.5;
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + duration + 1.4);
    });
  }

  function playSubDrone(freq) {
    const ctx = ensureAudio();
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(240, now);

    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, now);
    out.gain.linearRampToValueAtTime(0.26, now + 0.06);
    out.gain.exponentialRampToValueAtTime(0.0008, now + 2.0);

    filter.connect(out);
    out.connect(dryBus);
    out.connect(reverbSend);

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc.connect(filter);
    osc.start(now);
    osc.stop(now + 2.1);
  }

  function playSoftPulse() {
    const ctx = ensureAudio();
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 180;

    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, now);
    out.gain.linearRampToValueAtTime(0.42, now + 0.008);
    out.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(102, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);

    osc.connect(filter).connect(out);
    out.connect(dryBus);
    out.connect(reverbSend);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  function playBrushedRim() {
    const ctx = ensureAudio();
    const now = ctx.currentTime;

    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, now);
    out.gain.linearRampToValueAtTime(0.14, now + 0.003);
    out.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);

    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.055);

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 680;
    filter.Q.value = 2.2;

    osc.connect(filter).connect(out);
    out.connect(dryBus);
    out.connect(reverbSend);
    out.connect(delaySend);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  let shakerBuffer = null;
  function playAirShaker() {
    const ctx = ensureAudio();
    const now = ctx.currentTime;
    if (!shakerBuffer) {
      shakerBuffer = createPinkNoiseBuffer(ctx, 0.35);
    }

    const src = ctx.createBufferSource();
    src.buffer = shakerBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 3200;
    filter.Q.value = 1.4;

    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, now);
    out.gain.linearRampToValueAtTime(0.24, now + 0.02);
    out.gain.exponentialRampToValueAtTime(0.0008, now + 0.2);

    src.connect(filter).connect(out);
    out.connect(dryBus);
    out.connect(reverbSend);
    src.start(now);
    src.stop(now + 0.24);
  }

  function playDeepTom() {
    const ctx = ensureAudio();
    const now = ctx.currentTime;

    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, now);
    out.gain.linearRampToValueAtTime(0.26, now + 0.008);
    out.gain.exponentialRampToValueAtTime(0.0008, now + 0.72);

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(148, now);
    osc.frequency.exponentialRampToValueAtTime(86, now + 0.28);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 360;

    osc.connect(filter).connect(out);
    out.connect(dryBus);
    out.connect(reverbSend);
    out.connect(delaySend);
    osc.start(now);
    osc.stop(now + 0.78);
  }

  function triggerTrack(trackId, step = 0) {
    const mood = MOODS[currentMood];
    const bar = Math.floor(step / 4) % 4;
    const stepSec = 60 / tempo / 2;

    switch (trackId) {
      case "pianoHi":
        playFeltPiano(mood.pianoHi[step], 0.78);
        break;
      case "pianoMid":
        playFeltPiano(mood.pianoMid[step], 0.74);
        break;
      case "pianoLo":
        playFeltPiano(mood.pianoLo[step], 0.8);
        break;
      case "bell":
        playGlassBell(mood.bell[step], 0.7);
        break;
      case "strings":
        playSoftStrings(mood.strings[bar], stepSec * 8);
        break;
      case "pad":
        playWarmPad(mood.chords[bar], stepSec * 6);
        break;
      case "drone":
        playSubDrone(mood.bass[bar]);
        break;
      case "pulse":
        playSoftPulse();
        break;
      case "rim":
        playBrushedRim();
        break;
      case "shaker":
        playAirShaker();
        break;
      case "tom":
        playDeepTom();
        break;
    }
  }

  // --- UI Building ---

  function buildGrid() {
    const frag = document.createDocumentFragment();

    const header = document.createElement("div");
    header.className = "step-header";
    const spacer = document.createElement("span");
    spacer.setAttribute("aria-hidden", "true");
    header.appendChild(spacer);

    for (let s = 0; s < STEPS; s++) {
      const num = document.createElement("span");
      num.className = "step-number";
      if (s % 4 === 0) num.classList.add("is-beat-start");
      num.textContent = String(s + 1);
      header.appendChild(num);
      stepNumbers.push(num);
    }
    frag.appendChild(header);

    TRACKS.forEach((track) => {
      const row = document.createElement("div");
      row.className = "seq-row";
      if (track.groupStart) row.classList.add("is-group-start");

      const labelBtn = document.createElement("button");
      labelBtn.type = "button";
      labelBtn.className = "note-label";
      labelBtn.title = `Preview ${track.label}`;
      labelBtn.innerHTML = `<span>${track.label}</span><span class="note-tag">${track.tag}</span>`;
      labelBtn.addEventListener("click", () => {
        triggerTrack(track.id, 0);
      });
      row.appendChild(labelBtn);

      for (let s = 0; s < STEPS; s++) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = `seq-cell is-${track.family}`;
        if (s % 4 === 0) cell.classList.add("is-beat-start");
        cell.setAttribute("aria-label", `${track.label} (${track.tag}), step ${s + 1}`);
        cell.setAttribute("aria-pressed", "false");

        cell.addEventListener("click", () => {
          const next = !grid[track.id][s];
          grid[track.id][s] = next;
          cell.classList.toggle("is-active", next);
          cell.setAttribute("aria-pressed", String(next));
          if (next) triggerTrack(track.id, s);
        });

        row.appendChild(cell);
        cells[track.id].push(cell);
      }

      frag.appendChild(row);
    });

    gridEl.appendChild(frag);
  }

  function syncGridUI() {
    TRACKS.forEach((track) => {
      for (let s = 0; s < STEPS; s++) {
        const active = grid[track.id][s];
        const cell = cells[track.id][s];
        cell.classList.toggle("is-active", active);
        cell.setAttribute("aria-pressed", String(active));
      }
    });
  }

  function setMoodUI(moodKey) {
    currentMood = moodKey;
    moodBtns.forEach((btn) => {
      const selected = btn.dataset.mood === moodKey;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-pressed", String(selected));
    });
  }

  function updatePlayhead(step) {
    if (currentStep >= 0) {
      stepNumbers[currentStep]?.classList.remove("is-current");
      TRACKS.forEach((t) => cells[t.id][currentStep]?.classList.remove("is-playing-col"));
    }
    currentStep = step;
    if (step >= 0) {
      stepNumbers[step]?.classList.add("is-current");
      TRACKS.forEach((t) => cells[t.id][step]?.classList.add("is-playing-col"));
    }
  }

  // --- Playback ---

  function setPlayBtnState(playing) {
    playBtn.setAttribute("aria-pressed", String(playing));
    playBtn.querySelector(".btn-icon").innerHTML = playing ? "&#9632;" : "&#9654;";
    playBtn.querySelector(".btn-text").textContent = playing ? "Stop" : "Play";
  }

  function stopPlayback() {
    isPlaying = false;
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
    setPlayBtnState(false);
    updatePlayhead(-1);
  }

  function startPlayback() {
    window.dispatchEvent(new CustomEvent("c418-studio-play", { detail: { source: "sandbox" } }));
    ensureAudio();

    isPlaying = true;
    setPlayBtnState(true);
    let step = 0;

    function tick() {
      if (!isPlaying) return;
      updatePlayhead(step);

      TRACKS.forEach((track) => {
        if (grid[track.id][step]) {
          triggerTrack(track.id, step);
        }
      });

      step = (step + 1) % STEPS;
      timerId = setTimeout(tick, (60000 / tempo) / 2);
    }

    tick();
  }

  function loadPreset(name, autoPlay = false) {
    const preset = PRESETS[name];
    if (!preset) return;

    setMoodUI(preset.mood);
    tempo = preset.tempo;
    tempoSlider.value = String(tempo);
    tempoValue.textContent = String(tempo);

    spaceAmount = preset.space / 100;
    reverbSlider.value = String(preset.space);
    reverbValue.textContent = String(preset.space);
    if (reverbWet && audioCtx) {
      reverbWet.gain.setTargetAtTime(spaceAmount * 0.85, audioCtx.currentTime, 0.05);
    }

    TRACKS.forEach((track) => {
      grid[track.id].fill(false);
      (preset.steps[track.id] || []).forEach((s) => {
        grid[track.id][s] = true;
      });
    });
    syncGridUI();

    Object.keys(textureState).forEach((tex) => {
      textureState[tex].on = Boolean(preset.textures[tex]);
      updateTextureAudio(tex);
    });

    presetBtns.forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.preset === name);
    });

    if (autoPlay && !isPlaying) {
      startPlayback();
    }
  }

  function generateCalmingPattern() {
    TRACKS.forEach((t) => grid[t.id].fill(false));

    // Sparse, musical C418-style placements
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    grid.pad[0] = true;
    grid.pad[8] = true;
    if (Math.random() > 0.45) grid.pad[12] = true;

    grid.drone[0] = true;
    grid.drone[8] = true;
    if (Math.random() > 0.5) grid.drone[4] = true;

    if (Math.random() > 0.25) grid.strings[pick([0, 4, 8])] = true;

    for (let s = 0; s < STEPS; s++) {
      if (Math.random() < (s % 4 === 0 ? 0.45 : 0.14)) grid.pianoMid[s] = true;
      if (Math.random() < (s % 2 === 0 ? 0.22 : 0.12)) grid.pianoHi[s] = true;
      if (Math.random() < (s % 4 === 0 ? 0.4 : 0.08)) grid.pianoLo[s] = true;
      if (Math.random() < 0.16) grid.bell[s] = true;
      if (s % 4 === 0 && Math.random() < 0.72) grid.pulse[s] = true;
      if (s % 4 === 2 && Math.random() < 0.52) grid.rim[s] = true;
      if (s % 2 === 1 && Math.random() < 0.45) grid.shaker[s] = true;
      if (Math.random() < 0.12) grid.tom[s] = true;
    }

    presetBtns.forEach((btn) => btn.classList.remove("is-selected"));
    syncGridUI();
  }

  // --- Events ---

  playBtn.addEventListener("click", () => {
    if (isPlaying) stopPlayback();
    else startPlayback();
  });

  clearBtn.addEventListener("click", () => {
    TRACKS.forEach((t) => grid[t.id].fill(false));
    presetBtns.forEach((btn) => btn.classList.remove("is-selected"));
    syncGridUI();
  });

  tempoSlider.addEventListener("input", () => {
    tempo = Number(tempoSlider.value);
    tempoValue.textContent = String(tempo);
    if (delayNode && audioCtx) {
      delayNode.delayTime.setTargetAtTime((60 / tempo) * 0.75, audioCtx.currentTime, 0.05);
    }
  });

  reverbSlider.addEventListener("input", () => {
    const val = Number(reverbSlider.value);
    reverbValue.textContent = String(val);
    spaceAmount = val / 100;
    if (reverbWet && audioCtx) {
      reverbWet.gain.setTargetAtTime(spaceAmount * 0.85, audioCtx.currentTime, 0.05);
    }
  });

  randomBtn.addEventListener("click", () => {
    const moodKeys = Object.keys(MOODS);
    if (Math.random() < 0.4) {
      setMoodUI(moodKeys[Math.floor(Math.random() * moodKeys.length)]);
    }
    generateCalmingPattern();
    if (!isPlaying) startPlayback();
  });

  moodBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      setMoodUI(btn.dataset.mood);
      // Play a gentle preview chord in the new mood
      playWarmPad(MOODS[currentMood].chords[0], 1.8);
    });
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      loadPreset(btn.dataset.preset, true);
    });
  });

  Object.keys(texControls).forEach((name) => {
    const { btn, slider } = texControls[name];
    btn.addEventListener("click", () => {
      textureState[name].on = !textureState[name].on;
      updateTextureAudio(name);
    });
    slider.addEventListener("input", () => {
      textureState[name].vol = Number(slider.value) / 100;
      if (textureState[name].on) {
        updateTextureAudio(name);
      }
    });
  });

  window.addEventListener("c418-studio-play", (event) => {
    if (event.detail?.source !== "sandbox" && isPlaying) {
      stopPlayback();
    }
  });

  buildGrid();
  // Preload the gentle "Morning" pattern silently so the grid looks welcoming on first load
  const initial = PRESETS.morning;
  setMoodUI(initial.mood);
  tempo = initial.tempo;
  tempoSlider.value = String(tempo);
  tempoValue.textContent = String(tempo);
  spaceAmount = initial.space / 100;
  reverbSlider.value = String(initial.space);
  reverbValue.textContent = String(initial.space);
  TRACKS.forEach((track) => {
    (initial.steps[track.id] || []).forEach((s) => {
      grid[track.id][s] = true;
    });
  });
  syncGridUI();
  presetBtns.forEach((btn) => {
    btn.classList.toggle("is-selected", btn.dataset.preset === "morning");
  });
})();
