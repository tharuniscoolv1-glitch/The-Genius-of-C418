(() => {
  const STEPS = 16;
  const REF_LOOPS = 2;

  const TRACKS = [
    { id: "e5", label: "E5", tag: "Pan", type: "pan", freq: 659.25 },
    { id: "c5", label: "C5", tag: "Pan", type: "pan", freq: 523.25 },
    { id: "b4", label: "B4", tag: "Pan", type: "pan", freq: 493.88 },
    { id: "g4", label: "G4", tag: "Pan", type: "pan", freq: 392.0 },
    { id: "fs4", label: "F#4", tag: "Pan", type: "pan", freq: 369.99 },
    { id: "e4", label: "E4", tag: "Pan", type: "pan", freq: 329.63 },
    { id: "pad", label: "Pad", tag: "Chord", type: "pad", groupStart: true },
    { id: "e2", label: "E2", tag: "Bass", type: "bass", freq: 82.41, groupStart: true },
    { id: "d2", label: "D2", tag: "Bass", type: "bass", freq: 73.42 },
    { id: "c2", label: "C2", tag: "Bass", type: "bass", freq: 65.41 },
  ];

  // Reference motif in E minor inspired by C418's "Aria Math"
  const REFERENCE_STEPS = {
    e5: [1, 10],
    c5: [7],
    b4: [0, 4, 8, 11],
    g4: [2, 6, 9, 12, 15],
    fs4: [13],
    e4: [3, 5, 14],
    pad: [0, 8, 12],
    e2: [0],
    d2: [12],
    c2: [8],
  };

  const CHORDS_BY_STEP = (step) => {
    if (step < 8) return { name: "Em9", freqs: [164.81, 246.94, 369.99, 392.0] };
    if (step < 12) return { name: "Cmaj7", freqs: [130.81, 196.0, 246.94, 329.63] };
    return { name: "D", freqs: [146.83, 220.0, 293.66, 369.99] };
  };

  // State
  const userGrid = {};
  const referenceGrid = {};
  const cellElements = {};
  const rowElements = {};
  const stepNumbers = [];

  TRACKS.forEach((track) => {
    userGrid[track.id] = Array(STEPS).fill(false);
    referenceGrid[track.id] = Array(STEPS).fill(false);
    (REFERENCE_STEPS[track.id] || []).forEach((s) => {
      referenceGrid[track.id][s] = true;
    });
    cellElements[track.id] = [];
  });

  let audioCtx = null;
  let masterGain = null;
  let reverbInput = null;
  let delayInput = null;

  let tempo = 136; // Eighth-note BPM feel (calm, flowing pulse)
  let isPlayingUser = false;
  let isPlayingRef = false;
  let userTimerId = null;
  let refTimerIds = [];
  let refRafId = null;
  let refStartTime = 0;
  let refDurationMs = 0;
  let currentStep = -1;
  let showHints = false;
  let showingMatchOverlay = false;

  // DOM Elements
  const gridEl = document.getElementById("sequencer-grid");
  const playBtn = document.getElementById("play-btn");
  const clearBtn = document.getElementById("clear-btn");
  const refPlayBtn = document.getElementById("ref-play-btn");
  const refProgress = document.getElementById("ref-progress");
  const refStatus = document.getElementById("reference-status");
  const tempoSlider = document.getElementById("tempo-slider");
  const tempoValue = document.getElementById("tempo-value");
  const hintBtn = document.getElementById("hint-btn");
  const loadRefBtn = document.getElementById("load-ref-btn");
  const checkBtn = document.getElementById("check-btn");
  const feedbackBanner = document.getElementById("feedback-banner");

  // --- Web Audio Engine ---

  function createImpulseResponse(ctx, duration = 2.4, decay = 2.6) {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay);
        // Gentle low-passed ambience noise
        const white = Math.random() * 2 - 1;
        data[i] = white * env * 0.45;
      }
    }
    return impulse;
  }

  function ensureAudio() {
    if (!audioCtx) {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextCtor();

      const compressor = audioCtx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 3;
      compressor.attack.value = 0.01;
      compressor.release.value = 0.25;

      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.78;

      compressor.connect(masterGain);
      masterGain.connect(audioCtx.destination);

      // Warm ambient reverb bus
      const convolver = audioCtx.createConvolver();
      convolver.buffer = createImpulseResponse(audioCtx, 2.4, 2.8);

      const reverbFilter = audioCtx.createBiquadFilter();
      reverbFilter.type = "lowpass";
      reverbFilter.frequency.value = 2600;

      const reverbGain = audioCtx.createGain();
      reverbGain.gain.value = 0.48;

      reverbInput = audioCtx.createGain();
      reverbInput.gain.value = 1.0;
      reverbInput.connect(reverbFilter);
      reverbFilter.connect(convolver);
      convolver.connect(reverbGain);
      reverbGain.connect(compressor);

      // Subtle atmospheric echo delay bus
      const delay = audioCtx.createDelay(1.0);
      delay.delayTime.value = (60 / tempo) * 0.75;

      const delayFilter = audioCtx.createBiquadFilter();
      delayFilter.type = "lowpass";
      delayFilter.frequency.value = 1800;

      const delayFeedback = audioCtx.createGain();
      delayFeedback.gain.value = 0.28;

      const delayWet = audioCtx.createGain();
      delayWet.gain.value = 0.22;

      delayInput = audioCtx.createGain();
      delayInput.gain.value = 1.0;
      delayInput.connect(delay);
      delay.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(delay);
      delayFilter.connect(delayWet);
      delayWet.connect(compressor);

      // Also route dry path cleanly
      audioCtx._dryBus = compressor;
      audioCtx._delayNode = delay;
    }

    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    if (audioCtx._delayNode) {
      audioCtx._delayNode.delayTime.setTargetAtTime((60 / tempo) * 0.75, audioCtx.currentTime, 0.05);
    }

    return audioCtx;
  }

  function playPanDrum(freq, when = 0, velocity = 0.85) {
    const ctx = ensureAudio();
    const start = when || ctx.currentTime;
    const out = ctx.createGain();
    out.gain.value = 0.34 * velocity;

    out.connect(ctx._dryBus);
    out.connect(reverbInput);
    out.connect(delayInput);

    // Fundamental singing sine
    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, start);
    const g1 = ctx.createGain();
    g1.gain.setValueAtTime(0.0001, start);
    g1.gain.linearRampToValueAtTime(1.0, start + 0.006);
    g1.gain.exponentialRampToValueAtTime(0.0008, start + 1.35);
    osc1.connect(g1).connect(out);
    osc1.start(start);
    osc1.stop(start + 1.45);

    // Warm octave harmonic ring (characteristic of handpan)
    const osc2 = ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2, start);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.0001, start);
    g2.gain.linearRampToValueAtTime(0.32, start + 0.005);
    g2.gain.exponentialRampToValueAtTime(0.0008, start + 0.62);
    osc2.connect(g2).connect(out);
    osc2.start(start);
    osc2.stop(start + 0.7);

    // Subtle metallic third-partial shimmer
    const osc3 = ctx.createOscillator();
    osc3.type = "sine";
    osc3.frequency.setValueAtTime(freq * 2.98, start);
    const g3 = ctx.createGain();
    g3.gain.setValueAtTime(0.0001, start);
    g3.gain.linearRampToValueAtTime(0.09, start + 0.004);
    g3.gain.exponentialRampToValueAtTime(0.0008, start + 0.28);
    osc3.connect(g3).connect(out);
    osc3.start(start);
    osc3.stop(start + 0.34);

    // Soft mallet thump transient
    const thump = ctx.createOscillator();
    thump.type = "triangle";
    thump.frequency.setValueAtTime(freq * 0.52, start);
    thump.frequency.exponentialRampToValueAtTime(freq * 0.35, start + 0.045);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.0001, start);
    tg.gain.linearRampToValueAtTime(0.18, start + 0.002);
    tg.gain.exponentialRampToValueAtTime(0.0008, start + 0.05);
    thump.connect(tg).connect(out);
    thump.start(start);
    thump.stop(start + 0.07);
  }

  function playPad(step, when = 0, duration = 2.0, velocity = 0.75) {
    const ctx = ensureAudio();
    const start = when || ctx.currentTime;
    const chord = CHORDS_BY_STEP(step);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(760, start);
    filter.frequency.linearRampToValueAtTime(1150, start + duration * 0.45);
    filter.frequency.linearRampToValueAtTime(600, start + duration + 1.2);

    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, start);
    out.gain.linearRampToValueAtTime(0.11 * velocity, start + 0.35);
    out.gain.setValueAtTime(0.095 * velocity, start + duration * 0.75);
    out.gain.exponentialRampToValueAtTime(0.0008, start + duration + 1.25);

    filter.connect(out);
    out.connect(ctx._dryBus);
    out.connect(reverbInput);

    chord.freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(f, start);
      osc.detune.value = idx % 2 === 0 ? -4 : 4;
      osc.connect(filter);
      osc.start(start);
      osc.stop(start + duration + 1.35);
    });
  }

  function playBass(freq, when = 0, velocity = 0.85) {
    const ctx = ensureAudio();
    const start = when || ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(340, start);
    filter.frequency.exponentialRampToValueAtTime(160, start + 1.2);

    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, start);
    out.gain.linearRampToValueAtTime(0.28 * velocity, start + 0.025);
    out.gain.exponentialRampToValueAtTime(0.0008, start + 1.55);

    filter.connect(out);
    out.connect(ctx._dryBus);
    out.connect(reverbInput);

    const sine = ctx.createOscillator();
    sine.type = "sine";
    sine.frequency.setValueAtTime(freq, start);
    sine.connect(out);
    sine.start(start);
    sine.stop(start + 1.65);

    const tri = ctx.createOscillator();
    tri.type = "triangle";
    tri.frequency.setValueAtTime(freq * 2, start);
    const triGain = ctx.createGain();
    triGain.gain.value = 0.25;
    tri.connect(triGain).connect(filter);
    tri.start(start);
    tri.stop(start + 1.65);
  }

  function triggerTrack(track, step, when = 0, velocity = 0.85, bpm = tempo) {
    if (track.type === "pan") {
      playPanDrum(track.freq, when, velocity);
    } else if (track.type === "pad") {
      const stepSec = 60 / bpm / 2;
      const chordSteps = step < 8 ? 8 : 4;
      playPad(step, when, stepSec * chordSteps, velocity);
    } else if (track.type === "bass") {
      playBass(track.freq, when, velocity);
    }
  }

  // --- Sequencer Rendering ---

  function buildGrid() {
    const fragment = document.createDocumentFragment();

    // Header row with step numbers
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
    fragment.appendChild(header);

    // Track rows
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
        triggerTrack(track, 0, 0, 0.85);
      });
      row.appendChild(labelBtn);

      for (let s = 0; s < STEPS; s++) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = `seq-cell is-${track.type}`;
        if (s % 4 === 0) cell.classList.add("is-beat-start");
        cell.setAttribute("aria-label", `${track.label} (${track.tag}), step ${s + 1}`);
        cell.setAttribute("aria-pressed", "false");

        cell.addEventListener("click", () => {
          toggleCell(track, s);
        });

        row.appendChild(cell);
        cellElements[track.id].push(cell);
      }

      fragment.appendChild(row);
      rowElements[track.id] = row;
    });

    gridEl.appendChild(fragment);
  }

  function clearMatchOverlay() {
    if (!showingMatchOverlay) return;
    showingMatchOverlay = false;
    stepNumbers.forEach((num) => {
      num.classList.remove("is-area-good", "is-area-close", "is-area-focus");
    });
    TRACKS.forEach((track) => {
      rowElements[track.id]?.classList.remove("is-area-good", "is-area-close", "is-area-focus");
    });
    feedbackBanner.hidden = true;
    feedbackBanner.className = "feedback-banner";
    feedbackBanner.innerHTML = "";
  }

  function toggleCell(track, step) {
    const nextState = !userGrid[track.id][step];
    userGrid[track.id][step] = nextState;

    const cell = cellElements[track.id][step];
    cell.classList.toggle("is-active", nextState);
    cell.setAttribute("aria-pressed", String(nextState));
    cell.classList.toggle("is-hint", showHints && referenceGrid[track.id][step] && !nextState);

    if (nextState) {
      triggerTrack(track, step, 0, 0.85);
    }

    if (showingMatchOverlay) {
      clearMatchOverlay();
    }
  }

  function syncGridUI() {
    TRACKS.forEach((track) => {
      for (let s = 0; s < STEPS; s++) {
        const active = userGrid[track.id][s];
        const cell = cellElements[track.id][s];
        cell.classList.toggle("is-active", active);
        cell.setAttribute("aria-pressed", String(active));
        cell.classList.toggle("is-hint", showHints && referenceGrid[track.id][s] && !active);
      }
    });
  }

  function updatePlayhead(step) {
    if (currentStep >= 0) {
      stepNumbers[currentStep]?.classList.remove("is-current");
      TRACKS.forEach((track) => {
        cellElements[track.id][currentStep]?.classList.remove("is-playing-col");
      });
    }

    currentStep = step;

    if (step >= 0) {
      stepNumbers[step]?.classList.add("is-current");
      TRACKS.forEach((track) => {
        cellElements[track.id][step]?.classList.add("is-playing-col");
      });
    }
  }

  // --- Playback ---

  function getStepMs() {
    // Each step is an eighth note at the selected BPM feel
    return (60000 / tempo) / 2;
  }

  function setButtonPlaying(btn, playing, playLabel, stopLabel) {
    btn.setAttribute("aria-pressed", String(playing));
    btn.querySelector(".btn-icon").innerHTML = playing ? "&#9632;" : "&#9654;";
    btn.querySelector(".btn-text").textContent = playing ? stopLabel : playLabel;
  }

  function stopUserPlayback() {
    isPlayingUser = false;
    if (userTimerId !== null) {
      clearTimeout(userTimerId);
      userTimerId = null;
    }
    setButtonPlaying(playBtn, false, "Play", "Stop");
    if (!isPlayingRef) updatePlayhead(-1);
  }

  function startUserPlayback() {
    window.dispatchEvent(new CustomEvent("c418-studio-play", { detail: { source: "aria-math" } }));
    stopRefPlayback();
    ensureAudio();

    isPlayingUser = true;
    setButtonPlaying(playBtn, true, "Play", "Stop");
    let step = 0;

    function tick() {
      if (!isPlayingUser) return;
      updatePlayhead(step);

      TRACKS.forEach((track) => {
        if (userGrid[track.id][step]) {
          triggerTrack(track, step, 0, 0.85);
        }
      });

      step = (step + 1) % STEPS;
      userTimerId = setTimeout(tick, getStepMs());
    }

    tick();
  }

  function stopRefPlayback() {
    isPlayingRef = false;
    refTimerIds.forEach((id) => clearTimeout(id));
    refTimerIds = [];
    if (refRafId !== null) {
      cancelAnimationFrame(refRafId);
      refRafId = null;
    }
    refProgress.style.width = "0%";
    refStatus.textContent = "Aria Math \u2014 Opening Motif (Synthesized)";
    setButtonPlaying(refPlayBtn, false, "Listen to Excerpt", "Stop Excerpt");
    if (!isPlayingUser) updatePlayhead(-1);
  }

  function startRefPlayback() {
    window.dispatchEvent(new CustomEvent("c418-studio-play", { detail: { source: "aria-math" } }));
    stopUserPlayback();
    const ctx = ensureAudio();

    isPlayingRef = true;
    setButtonPlaying(refPlayBtn, true, "Listen to Excerpt", "Stop Excerpt");

    const refTempo = 136;
    const stepSec = (60 / refTempo) / 2;
    const stepMs = stepSec * 1000;
    const totalSteps = STEPS * REF_LOOPS;
    const startAudioTime = ctx.currentTime + 0.04;

    refStartTime = performance.now();
    refDurationMs = totalSteps * stepMs;

    if (audioCtx._delayNode) {
      audioCtx._delayNode.delayTime.setTargetAtTime((60 / refTempo) * 0.75, audioCtx.currentTime, 0.05);
    }

    for (let i = 0; i < totalSteps; i++) {
      const s = i % STEPS;
      const loopIdx = Math.floor(i / STEPS);
      const when = startAudioTime + i * stepSec;

      TRACKS.forEach((track) => {
        if (referenceGrid[track.id][s]) {
          const vel = track.type === "pan" ? (s % 4 === 0 ? 0.92 : 0.72) : 0.82;
          triggerTrack(track, s, when, vel, refTempo);
        }
      });

      // Add a delicate high echo note on the second pass for extra soundtrack magic
      if (loopIdx === 1 && s === 0) {
        playPanDrum(987.77, when, 0.25); // Soft B5 shimmer
      }
      if (loopIdx === 1 && s === 8) {
        playPanDrum(783.99, when, 0.24); // Soft G5 shimmer
      }

      const timerId = setTimeout(() => {
        if (!isPlayingRef) return;
        const chordName = CHORDS_BY_STEP(s).name;
        refStatus.textContent = `Playing \u00b7 Bar ${loopIdx + 1} (${chordName})`;
      }, i * stepMs + 40);
      refTimerIds.push(timerId);
    }

    function updateProgress() {
      if (!isPlayingRef) return;
      const elapsed = performance.now() - refStartTime;
      const pct = Math.min(100, (elapsed / refDurationMs) * 100);
      refProgress.style.width = `${pct}%`;
      if (elapsed < refDurationMs) {
        refRafId = requestAnimationFrame(updateProgress);
      }
    }
    refRafId = requestAnimationFrame(updateProgress);

    const endId = setTimeout(() => {
      if (isPlayingRef) stopRefPlayback();
    }, refDurationMs + 180);
    refTimerIds.push(endId);
  }

  // --- Controls ---

  playBtn.addEventListener("click", () => {
    if (isPlayingUser) stopUserPlayback();
    else startUserPlayback();
  });

  refPlayBtn.addEventListener("click", () => {
    if (isPlayingRef) stopRefPlayback();
    else startRefPlayback();
  });

  clearBtn.addEventListener("click", () => {
    clearMatchOverlay();
    TRACKS.forEach((track) => {
      userGrid[track.id].fill(false);
    });
    syncGridUI();
  });

  tempoSlider.addEventListener("input", () => {
    tempo = Number(tempoSlider.value);
    tempoValue.textContent = String(tempo);
    if (audioCtx && audioCtx._delayNode) {
      audioCtx._delayNode.delayTime.setTargetAtTime((60 / tempo) * 0.75, audioCtx.currentTime, 0.05);
    }
  });

  hintBtn.addEventListener("click", () => {
    showHints = !showHints;
    hintBtn.setAttribute("aria-pressed", String(showHints));
    hintBtn.textContent = showHints ? "Hide Hints" : "Show Hints";
    syncGridUI();
  });

  loadRefBtn.addEventListener("click", () => {
    clearMatchOverlay();
    TRACKS.forEach((track) => {
      for (let s = 0; s < STEPS; s++) {
        userGrid[track.id][s] = referenceGrid[track.id][s];
      }
    });
    syncGridUI();
    feedbackBanner.hidden = false;
    feedbackBanner.className = "feedback-banner is-close";
    feedbackBanner.textContent = "Loaded the Aria Math excerpt. Hit Play to hear it or remix any notes!";
  });

  function rateArea(stats) {
    if (stats.matched === stats.target && stats.extra === 0) {
      return { key: "good", label: "On track" };
    }
    const ratio = stats.target > 0 ? stats.matched / stats.target : 0;
    if (ratio >= 0.5 && stats.extra <= Math.max(2, Math.ceil(stats.target * 0.5))) {
      return { key: "close", label: "Close" };
    }
    return { key: "focus", label: "Needs focus" };
  }

  function createAreaPill(title, rating) {
    const pill = document.createElement("span");
    pill.className = `area-pill is-area-${rating.key}`;
    pill.textContent = `${title}: ${rating.label}`;
    return pill;
  }

  checkBtn.addEventListener("click", () => {
    clearMatchOverlay();
    showingMatchOverlay = true;

    let totalTarget = 0;
    let matched = 0;
    let extra = 0;

    const beatStats = [
      { label: "Beat 1 (1–4)", start: 0, end: 4, target: 0, matched: 0, extra: 0 },
      { label: "Beat 2 (5–8)", start: 4, end: 8, target: 0, matched: 0, extra: 0 },
      { label: "Beat 3 (9–12)", start: 8, end: 12, target: 0, matched: 0, extra: 0 },
      { label: "Beat 4 (13–16)", start: 12, end: 16, target: 0, matched: 0, extra: 0 },
    ];

    const layerStats = {
      pan: { label: "Pan Drum", target: 0, matched: 0, extra: 0 },
      pad: { label: "Ambient Pad", target: 0, matched: 0, extra: 0 },
      bass: { label: "Bass", target: 0, matched: 0, extra: 0 },
    };

    TRACKS.forEach((track) => {
      const layer = layerStats[track.type];
      for (let s = 0; s < STEPS; s++) {
        const expected = referenceGrid[track.id][s];
        const actual = userGrid[track.id][s];
        const beat = beatStats[Math.floor(s / 4)];

        if (expected) {
          totalTarget++;
          beat.target++;
          layer.target++;
          if (actual) {
            matched++;
            beat.matched++;
            layer.matched++;
          }
        } else if (actual) {
          extra++;
          beat.extra++;
          layer.extra++;
        }
      }
    });

    // Apply subtle area tinting to beat headers and instrument row labels (no exact cell outlines)
    const beatRow = document.createElement("div");
    beatRow.className = "focus-row";
    const beatHeading = document.createElement("span");
    beatHeading.className = "focus-row-label";
    beatHeading.textContent = "Beats";
    beatRow.appendChild(beatHeading);

    beatStats.forEach((beat) => {
      const rating = rateArea(beat);
      for (let s = beat.start; s < beat.end; s++) {
        stepNumbers[s]?.classList.add(`is-area-${rating.key}`);
      }
      beatRow.appendChild(createAreaPill(beat.label, rating));
    });

    const layerRow = document.createElement("div");
    layerRow.className = "focus-row";
    const layerHeading = document.createElement("span");
    layerHeading.className = "focus-row-label";
    layerHeading.textContent = "Layers";
    layerRow.appendChild(layerHeading);

    ["pan", "pad", "bass"].forEach((type) => {
      const layer = layerStats[type];
      const rating = rateArea(layer);
      TRACKS.filter((t) => t.type === type).forEach((t) => {
        rowElements[t.id]?.classList.add(`is-area-${rating.key}`);
      });
      layerRow.appendChild(createAreaPill(layer.label, rating));
    });

    const pct = Math.round((matched / totalTarget) * 100);
    const summary = document.createElement("p");
    summary.className = "feedback-summary";

    if (matched === totalTarget && extra === 0) {
      feedbackBanner.className = "feedback-banner is-great";
      summary.textContent = "100% match! Every beat and layer lines up with the Aria Math motif.";
    } else if (pct >= 70) {
      feedbackBanner.className = "feedback-banner is-close";
      summary.textContent = `${pct}% match — getting really close! Check the highlighted beats and layers below to dial it in.`;
    } else {
      feedbackBanner.className = "feedback-banner";
      summary.textContent = `${pct}% match — listen to the excerpt again and focus on the areas highlighted below.`;
    }

    const focusWrap = document.createElement("div");
    focusWrap.className = "focus-areas";
    focusWrap.appendChild(beatRow);
    focusWrap.appendChild(layerRow);

    feedbackBanner.innerHTML = "";
    feedbackBanner.appendChild(summary);
    feedbackBanner.appendChild(focusWrap);
    feedbackBanner.hidden = false;
  });

  // Spacebar toggles user playback when not focused on an interactive control
  document.addEventListener("keydown", (event) => {
    if (event.code !== "Space") return;
    const tag = document.activeElement?.tagName;
    if (tag === "BUTTON" || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    event.preventDefault();
    if (isPlayingUser) stopUserPlayback();
    else startUserPlayback();
  });

  window.addEventListener("c418-studio-play", (event) => {
    if (event.detail?.source !== "aria-math") {
      if (isPlayingUser) stopUserPlayback();
      if (isPlayingRef) stopRefPlayback();
    }
  });

  buildGrid();
})();
