"use client";

import { useEffect, useRef, useState } from "react";

const sounds = [
  { name: "KICK", icon: "●", frequency: 90, colour: "#ffbf69" },
  { name: "SNAP", icon: "✦", frequency: 260, colour: "#ff7eb6" },
  { name: "CLAP", icon: "≋", frequency: 480, colour: "#85e3ff" },
  { name: "PING", icon: "◌", frequency: 720, colour: "#b9fbc0" },
];

export default function BeatLab() {
  const [pattern, setPattern] = useState<boolean[][]>(sounds.map(() => Array(8).fill(false)));
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);
  const context = useRef<AudioContext | null>(null);
  const patternRef = useRef(pattern);
  useEffect(() => { patternRef.current = pattern; }, [pattern]);
  const playSound = (frequency: number) => {
    const audio = context.current ||= new AudioContext();
    const oscillator = audio.createOscillator(); const gain = audio.createGain();
    oscillator.frequency.value = frequency; oscillator.type = frequency < 150 ? "sine" : "triangle";
    gain.gain.setValueAtTime(0.14, audio.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18);
    oscillator.connect(gain).connect(audio.destination); oscillator.start(); oscillator.stop(audio.currentTime + 0.19);
  };
  useEffect(() => {
    if (!playing) return;
    let current = -1;
    const interval = window.setInterval(() => { current = (current + 1) % 8; setStep(current); patternRef.current.forEach((row, index) => { if (row[current]) playSound(sounds[index].frequency); }); }, 260);
    return () => { window.clearInterval(interval); setStep(-1); };
  }, [playing]);
  const toggle = (row: number, column: number) => setPattern((items) => items.map((item, itemIndex) => itemIndex === row ? item.map((value, valueIndex) => valueIndex === column ? !value : value) : item));
  const clear = () => { setPattern(sounds.map(() => Array(8).fill(false))); setPlaying(false); };
  return <main className="beat-page">
    <header className="beat-header"><a href="/">← LIFE OS</a><span>MAKE SOME NOISE</span></header>
    <section className="beat-intro"><p className="eyebrow">BEAT LAB</p><h1>Make your<br />own beat.</h1><p>Tap squares to place sounds. Press play to hear your loop.</p></section>
    <section className="sequencer">{sounds.map((sound, row) => <div className="beat-row" key={sound.name}><button className="sound-pad" style={{ background: sound.colour }} onClick={() => playSound(sound.frequency)}><b>{sound.icon}</b><span>{sound.name}</span></button><div className="beat-steps">{pattern[row].map((active, column) => <button aria-label={`${sound.name} beat ${column + 1}`} key={column} className={`${active ? "on" : ""} ${step === column ? "now" : ""}`} onClick={() => toggle(row, column)} />)}</div></div>)}</section>
    <section className="beat-controls"><button className="primary" onClick={() => setPlaying((value) => !value)}>{playing ? "Pause" : "▶ Play my beat"}</button><button onClick={clear}>Clear beat</button></section>
  </main>;
}
