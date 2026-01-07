import React, { useEffect, useMemo, useState } from "react";
import "./App.css";
import PianoKey from "./components/PianoKey";

function App() {
  const [activeNote, setActiveNote] = useState(null);
  const [status, setStatus] = useState("Ready");

  const keys = useMemo(
    () => [
      { note: "C4", key: "A", file: "/sounds/C4.mp3" },
      { note: "D4", key: "S", file: "/sounds/D4.mp3" },
      { note: "E4", key: "D", file: "/sounds/E4.mp3" },
      { note: "F4", key: "F", file: "/sounds/F4.mp3" },
      { note: "G4", key: "G", file: "/sounds/G4.mp3" },
      { note: "A4", key: "H", file: "/sounds/A4.mp3" },
      { note: "B4", key: "J", file: "/sounds/B4.mp3" },
      { note: "C5", key: "K", file: "/sounds/C5.mp3" },
    ],
    []
  );

  const play = (k) => {
    const audio = new Audio(k.file);
    audio.currentTime = 0;
    audio.play();

    setActiveNote(k.note);
    setStatus(`Playing: ${k.note}`);

    setTimeout(() => setActiveNote(null), 150);
  };

  useEffect(() => {
    setStatus("App loaded. Use mouse or keys A S D F G H J K");

    const onKeyDown = (e) => {
      const pressed = e.key.toUpperCase();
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
