import React, { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import PianoKey from "./components/PianoKey";

function App() {
  const [activeNote, setActiveNote] = useState(null);
  const [status, setStatus] = useState("Ready");

  const audioCtxRef = useRef(null);
  const reverbRef = useRef(null);
  const masterGainRef = useRef(null);
  const reverbConnectedRef = useRef(false);

  const keys = useMemo(
    () => [
      { note: "C4", key: "A", freq: 261.63 },
      { note: "D4", key: "S", freq: 293.66 },
      { note: "E4", key: "D", freq: 329.63 },
      { note: "F4", key: "F", freq: 349.23 },
      { note: "G4", key: "G", freq: 392.0 },
      { note: "A4", key: "H", freq: 440.0 },
      { note: "B4", key: "J", freq: 493.88 },
      { note: "C5", key: "K", freq: 523.25 },
    ],
    []
  );

  const setupAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    const ctx = audioCtxRef.current;

    if (!masterGainRef.current) {
      const master = ctx.createGain();
      master.gain.value = 0.6;
      master.connect(ctx.destination);
      masterGainRef.current = master;
    }

    if (!reverbRef.current) {
      const convolver = ctx.createConvolver();

      const rate = ctx.sampleRate;
      const seconds = 1.2;
      const length = Math.floor(rate * seconds);
      const impulse = ctx.createBuffer(2, length, rate);

      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          const t = i / length;
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3.5);
        }
      }

      convolver.buffer = impulse;
      reverbRef.current = convolver;
    }

    if (!reverbConnectedRef.current) {
      reverbRef.current.connect(masterGainRef.current);
      reverbConnectedRef.current = true;
    }

    return ctx;
  };

  const play = (k) => {
    const ctx = setupAudio();
    if (ctx.state === "suspended") ctx.resume();

    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = "triangle";
    osc2.type = "sine";
    osc1.frequency.value = k.freq;
    osc2.frequency.value = k.freq * 2;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(4200, now);
    filter.Q.setValueAtTime(0.7, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.45, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.10);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

    const dry = ctx.createGain();
    const wet = ctx.createGain();
    dry.gain.value = 0.85;
    wet.gain.value = 0.25;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);

    gain.connect(dry);
    dry.connect(masterGainRef.current);

    gain.connect(wet);
    wet.connect(reverbRef.current);

    osc1.start(now);
    osc2.start(now);

    const stopAt = now + 1.0;
    osc1.stop(stopAt);
    osc2.stop(stopAt);

    setActiveNote(k.note);
    setStatus(`Playing: ${k.note} (${k.key})`);
    setTimeout(() => setActiveNote(null), 150);
  };

  useEffect(() => {
    setStatus("App loaded. Use mouse or keys A S D F G H J K");

    const onKeyDown = (e) => {
      if (!e?.key) return;
      if (e.repeat) return;

      const pressed = String(e.key).toUpperCase();
      const found = keys.find((k) => k.key === pressed);
      if (found) play(found);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [keys]);

  return (
    <div className="app">
      <h1>Klavieru spēles lietotne</h1>

      <div className="piano">
        {keys.map((k) => (
          <PianoKey
            key={k.note}
            note={k.note}
            keyLabel={k.key}
            isActive={activeNote === k.note}
            onPress={() => play(k)}
          />
        ))}
      </div>

      <div className="status">{status}</div>
    </div>
  );
}

export default App;
