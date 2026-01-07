import React from "react";

export default function PianoKey({ note, keyLabel, isActive, onPress }) {
  return (
    <button
      className={`piano-key ${isActive ? "active" : ""}`}
      onMouseDown={onPress}
      onClick={onPress}
      type="button"
    >
      <span className="note">{note}</span>
      <span className="kbd">{keyLabel}</span>
    </button>
  );
}
