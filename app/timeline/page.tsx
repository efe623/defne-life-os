"use client";

import { useEffect, useState } from "react";

type Plan = { time: string; title: string };
const key = "life-os-timeline";
const starter: Plan[] = [{ time: "16:00", title: "Homework" }, { time: "17:00", title: "Free time" }, { time: "18:30", title: "Basketball" }, { time: "20:00", title: "Project time" }];

export default function Timeline() {
  const [plans, setPlans] = useState<Plan[]>(starter);
  const [time, setTime] = useState("16:00"); const [title, setTitle] = useState("");
  useEffect(() => { try { const saved = JSON.parse(localStorage.getItem(key) || "null"); if (saved) setPlans(saved); } catch {} }, []);
  const save = (next: Plan[]) => { const sorted = [...next].sort((a, b) => a.time.localeCompare(b.time)); setPlans(sorted); localStorage.setItem(key, JSON.stringify(sorted)); };
  const add = () => { if (title.trim()) { save([...plans, { time, title: title.trim() }]); setTitle(""); } };
  const format = (value: string) => new Date(`2000-01-01T${value}`).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return <main className="timeline-page"><header className="timeline-header"><a href="/">← LIFE OS</a><span>YOUR DAY, IN ORDER</span></header><section className="timeline-intro"><p className="eyebrow">MY TIMELINE</p><h1>Make space<br />for your day.</h1><p>Add tasks, events, or free time. Your plans are saved on this device.</p></section><section className="timeline-add"><input type="time" value={time} onChange={(event) => setTime(event.target.value)} /><input value={title} onChange={(event) => setTitle(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") add(); }} placeholder="What are you doing?" /><button className="primary" onClick={add}>Add plan</button></section><section className="timeline-list">{plans.map((plan, index) => <article key={`${plan.time}-${plan.title}-${index}`}><time>{format(plan.time)}</time><i /><div><h2>{plan.title}</h2><button onClick={() => save(plans.filter((_, itemIndex) => itemIndex !== index))}>Remove</button></div></article>)}</section></main>;
}
