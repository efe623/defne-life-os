"use client";

import { useEffect, useState } from "react";

const key = "life-os-mind-map";
export default function MindMap() {
  const [topic, setTopic] = useState("My big idea");
  const [draft, setDraft] = useState("");
  const [ideas, setIdeas] = useState<string[]>([]);
  const [message, setMessage] = useState("Start with a topic, then grow it with ideas.");
  useEffect(() => { try { const saved = JSON.parse(localStorage.getItem(key) || "null"); if (saved) { setTopic(saved.topic || "My big idea"); setIdeas(saved.ideas || []); } } catch {} }, []);
  const add = () => { if (!draft.trim()) return; setIdeas((items) => [...items, draft.trim()]); setDraft(""); };
  const save = () => { localStorage.setItem(key, JSON.stringify({ topic, ideas })); setMessage("Your mind map is saved on this device."); };
  return <main className="map-page"><header className="map-header"><a href="/">← LIFE OS</a><span>THINK VISUALLY</span></header><section className="map-intro"><p className="eyebrow">MIND MAP STUDIO</p><h1>Grow an idea<br />into a plan.</h1><p>Use it for a project, story, goal, school subject, or anything you want to think through.</p></section><section className="map-controls"><input value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") add(); }} placeholder="Add a connected idea..." /><button className="primary" onClick={add}>Add idea</button><button onClick={save}>Save map</button></section><section className="map-canvas"><article className="map-core"><input value={topic} onChange={(event) => setTopic(event.target.value)} /></article>{ideas.length ? ideas.map((idea, index) => <article className={`map-node node-${index % 6}`} key={`${idea}-${index}`}><span>↗</span><p>{idea}</p><button onClick={() => setIdeas((items) => items.filter((_, itemIndex) => itemIndex !== index))}>×</button></article>) : <p className="map-empty">Your connected ideas will appear here.</p>}</section><p className="map-message">{message}</p></main>;
}
