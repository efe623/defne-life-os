"use client";

import { useEffect, useRef, useState } from "react";

const workouts = [
  { icon: "💪", name: "Push-ups", guide: "Keep your body straight. Do as many good ones as you can." },
  { icon: "🔥", name: "Mountain climbers", guide: "Hands down, bring knees forward one at a time at your own pace." },
  { icon: "⬆️", name: "Sit-ups", guide: "Lie comfortably and lift slowly. Keep your movements controlled." },
  { icon: "🦵", name: "Squats", guide: "Feet apart, sit back gently, then stand tall." },
  { icon: "🧘", name: "Plank", guide: "Rest on your arms, keep your back long, and breathe slowly." },
  { icon: "⭐", name: "Jumping jacks", guide: "Jump feet out and arms up, then back together." },
  { icon: "🏃", name: "High knees", guide: "Jog in place and lift your knees comfortably." },
  { icon: "🤸", name: "Lunges", guide: "Step forward softly and lower gently, then switch legs." },
];
const sounds: Record<string, number[]> = { Bell: [660, 880], Pulse: [160, 210], Chime: [520, 780, 1040], Beep: [900] };

export default function WorkoutTimer() {
  const [workout, setWorkout] = useState(0); const [duration, setDuration] = useState(60); const [seconds, setSeconds] = useState(60); const [running, setRunning] = useState(false); const [sound, setSound] = useState("Bell"); const [ringing, setRinging] = useState(false);
  const audio = useRef<AudioContext | null>(null); const ringId = useRef<number | null>(null);
  const playSound = (selected: string) => { const ctx = audio.current ||= new AudioContext(); const now = ctx.currentTime; sounds[selected].forEach((frequency, index) => { const oscillator = ctx.createOscillator(); const gain = ctx.createGain(); oscillator.type = selected === "Pulse" ? "square" : "sine"; oscillator.frequency.value = frequency; gain.gain.setValueAtTime(0.12, now + index * .16); gain.gain.exponentialRampToValueAtTime(.001, now + index * .16 + .23); oscillator.connect(gain).connect(ctx.destination); oscillator.start(now + index * .16); oscillator.stop(now + index * .16 + .25); }); };
  const stopRing = () => { if (ringId.current !== null) window.clearInterval(ringId.current); ringId.current = null; setRinging(false); };
  const startRing = () => { stopRing(); playSound(sound); ringId.current = window.setInterval(() => playSound(sound), 900); setRinging(true); };
  useEffect(() => { if (!running || seconds === 0) return; const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000); return () => window.clearInterval(timer); }, [running, seconds]);
  useEffect(() => { if (seconds === 0 && running) { setRunning(false); startRing(); } }, [seconds, running]);
  useEffect(() => () => { if (ringId.current !== null) window.clearInterval(ringId.current); }, []);
  const changeDuration = (value: number) => { stopRing(); setDuration(value); setSeconds(value); setRunning(false); };
  const start = () => { stopRing(); audio.current ||= new AudioContext(); setSeconds(seconds === 0 ? duration : seconds); setRunning(true); };
  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`; const current = workouts[workout];
  return <main className="workout-page"><header className="workout-header"><a href="/">← LIFE OS</a><span>MOVE • REST • REPEAT</span></header><section className="workout-intro"><p className="eyebrow">WORKOUT TIMER</p><h1>Pick a move.<br />Start strong.</h1><p>Choose an exercise, set a time, and select the alarm sound that tells you when you are done.</p></section><section className="workout-picker">{workouts.map((item, index) => <button className={index === workout ? "active" : ""} onClick={() => { stopRing(); setWorkout(index); }} key={item.name}><span>{item.icon}</span>{item.name}</button>)}</section><section className="workout-card"><div>{current.icon}</div><h2>{current.name}</h2><p>{current.guide}</p><section className="workout-options"><label>Time {[[30,"30 sec"],[60,"1 min"],[120,"2 min"]].map(([value,label]) => <button className={duration === value ? "selected" : ""} onClick={() => changeDuration(Number(value))} key={String(value)}>{label}</button>)}</label><label>Ringing sound <select value={sound} onChange={(event) => { setSound(event.target.value); playSound(event.target.value); }}><option>Bell</option><option>Pulse</option><option>Chime</option><option>Beep</option></select></label></section><strong>{time}</strong><button className="primary" onClick={() => running ? setRunning(false) : start()}>{running ? "Pause" : "Start workout"}</button><button className="stop-ring" onClick={stopRing} disabled={!ringing}>{ringing ? "Stop ringing" : "Alarm will ring here"}</button>{ringing && <p className="ringing-message">Time is up! The alarm will keep ringing until you press Stop ringing.</p>}</section></main>;
}
