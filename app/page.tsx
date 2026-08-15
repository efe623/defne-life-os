"use client";

import { useEffect, useMemo, useState } from "react";

type Task = { id: number; title: string; time: string; tag: string; done: boolean };

const initialTasks: Task[] = [
  { id: 1, title: "Maths revision", time: "32 min remaining", tag: "School", done: false },
  { id: 2, title: "Finish website header", time: "Today · 8:00 PM", tag: "Life OS", done: false },
  { id: 3, title: "Pack basketball kit", time: "Tomorrow · 6:15 PM", tag: "Personal", done: false },
];

const schedule = [
  ["4:00", "Homework", "Deep work · 60 min", "blue"],
  ["5:00", "Free time", "Reset · 90 min", "muted"],
  ["6:30", "Basketball", "Community court · 75 min", "orange"],
  ["8:00", "Project work", "Life OS · 45 min", "violet"],
];

export default function Home() {
  const [tasks, setTasks] = useState(initialTasks);
  const [seconds, setSeconds] = useState(32 * 60);
  const [running, setRunning] = useState(true);
  const [focus, setFocus] = useState(false);
  const [captureOpen, setCaptureOpen] = useState(false);
  const [capture, setCapture] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!running || seconds === 0) return;
    const timer = window.setInterval(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearInterval(timer);
  }, [running, seconds]);

  const time = useMemo(() => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`, [seconds]);
  const current = tasks.find((task) => !task.done) ?? tasks[0];
  const completed = tasks.filter((task) => task.done).length;
  const completeCurrent = () => setTasks((items) => items.map((item) => item.id === current.id ? { ...item, done: true } : item));
  const addTask = () => {
    if (!capture.trim()) return;
    setTasks((items) => [...items, { id: Date.now(), title: capture.trim(), time: "Inbox · unscheduled", tag: "New", done: false }]);
    setCapture(""); setCaptureOpen(false);
  };

  if (focus) return <main className="focus-screen"><button className="back" onClick={() => setFocus(false)}>← Dashboard</button><div className="focus-orb" /><p className="eyebrow">FOCUS MODE · {running ? "IN SESSION" : "PAUSED"}</p><h1>{current.title}</h1><div className="hero-timer">{time}</div><p className="focus-caption">One thing. Nothing else.</p><div className="focus-actions"><button className="primary" onClick={() => setRunning(!running)}>{running ? "Pause" : "Resume"}</button><button className="quiet" onClick={completeCurrent}>Done</button></div></main>;

  return <main className="app-shell">
    <header><div className="brand"><span className="bolt">⚡</span><span>LIFE OS</span></div><div className="top-status"><span>FRIDAY, AUG 15</span><i /> <span>TASKS {tasks.filter(t => !t.done).length}</span><i /> <span>FOCUS 1H 42M</span><i /> <span>DAY {Math.round((completed / tasks.length) * 100) || 0}%</span></div><button className="avatar" aria-label="Account">O</button></header>

    <section className="morning"><div><p className="eyebrow">GOOD AFTERNOON, ONUR</p><h1>Make today count.</h1><p className="subtle">Clear your next move, then let everything else wait.</p></div><div className="weather"><span>☀</span><div><b>33°</b><small>Dubai · Clear skies</small></div></div></section>

    <section className="grid">
      <article className="now card"><div className="card-label"><span>⚡ NOW</span><span className="live">● LIVE</span></div><h2>{current.title}</h2><p>{current.time}</p><div className="timer-row"><strong>{time}</strong><div className="progress"><span style={{ width: `${100 - (seconds / (32 * 60)) * 100}%` }} /></div></div><div className="actions"><button className="primary" onClick={completeCurrent}>Done</button><button className="quiet" onClick={() => setRunning(!running)}>{running ? "Pause" : "Resume"}</button><button className="quiet" onClick={() => setFocus(true)}>Focus mode ↗</button></div></article>

      <article className="next card"><div className="card-label"><span>⏭ NEXT</span><button onClick={() => setCaptureOpen(true)}>+ add</button></div>{tasks.filter(t => !t.done && t.id !== current.id).slice(0, 2).map((task) => <div className="next-item" key={task.id}><span className="dot" /><div><b>{task.title}</b><small>{task.time}</small></div><em>{task.tag}</em></div>)}</article>

      <article className="timeline card"><div className="card-label"><span>📅 TODAY'S TIMELINE</span><span>FRI 15</span></div><div className="timeline-list">{schedule.map(([hour, title, detail, color]) => <div className="timeline-item" key={hour}><time>{hour}</time><span className={`line ${color}`} /><div><b>{title}</b><small>{detail}</small></div></div>)}</div></article>

      <article className="deadline card"><div className="card-label"><span>⏳ NEAREST DEADLINE</span><button>View project</button></div><p className="project-name">SCIENCE PROJECT</p><div className="deadline-time">04 <small>DAYS</small> <span>13</span><small>HOURS</small></div><div className="progress thin"><span style={{ width: "64%" }} /></div><p className="subtle">6 of 9 tasks complete</p></article>

      <article className="sticky card"><div className="card-label"><span>📝 STICKY BOARD</span><button>+ pin</button></div><div className="stickies"><div>Bring calculator<br />tomorrow <span>School</span></div><div>Ask Sam about<br />the project <span>Personal</span></div><div>Finish website<br />header <span>Life OS</span></div></div></article>

      <article className="review card"><div className="card-label"><span>📊 THIS WEEK</span><span>WEEK 33</span></div><div className="stats"><div><b>18</b><small>tasks done</small></div><div><b>7h 35m</b><small>focused</small></div><div><b>82%</b><small>planned</small></div></div><div className="streak">🔥 <b>6 day study streak</b><span>Keep it going</span></div></article>
    </section>

    <section className="brain"><div><span>🧠</span><b>Brain dump</b><small>Ideas, worries, reminders — sort them later.</small></div><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What's on your mind?" /><button onClick={() => setNote("")}>Save thought</button></section>

    <nav className="dock"><button onClick={() => setFocus(true)}>◎<span>Focus</span></button><button onClick={() => setCaptureOpen(true)}>＋<span>Task</span></button><button onClick={() => setCaptureOpen(true)}>▣<span>Event</span></button><button onClick={() => setCaptureOpen(true)}>✎<span>Note</span></button><button>▦<span>Projects</span></button></nav>
    {captureOpen && <div className="modal-backdrop" onClick={() => setCaptureOpen(false)}><form className="capture" onSubmit={(e) => { e.preventDefault(); addTask(); }} onClick={(e) => e.stopPropagation()}><button type="button" className="close" onClick={() => setCaptureOpen(false)}>×</button><span className="bolt">⚡</span><h2>Quick capture</h2><p>Get it out of your head. Decide later.</p><input autoFocus value={capture} onChange={(e) => setCapture(e.target.value)} placeholder="e.g. Revise chemistry notes" /><div><button type="button" className="quiet">Task</button><button type="button" className="quiet">Idea</button><button type="button" className="quiet">Event</button></div><button className="primary wide" type="submit">Add to Life OS</button></form></div>}
  </main>;
}
