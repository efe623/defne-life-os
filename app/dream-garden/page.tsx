"use client";

import { useEffect, useState } from "react";

type Plant = { text: string; growth: number };
const key = "life-os-dream-garden";

export default function DreamGarden() {
  const [draft, setDraft] = useState("");
  const [plants, setPlants] = useState<Plant[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => { try { setPlants(JSON.parse(localStorage.getItem(key) || "[]")); } catch { setPlants([]); } setReady(true); }, []);
  const save = (next: Plant[]) => { setPlants(next); localStorage.setItem(key, JSON.stringify(next)); };
  const plant = () => { if (!draft.trim()) return; save([{ text: draft.trim(), growth: 0 }, ...plants]); setDraft(""); };
  const water = (index: number) => save(plants.map((item, itemIndex) => itemIndex === index ? { ...item, growth: Math.min(100, item.growth + 20) } : item));
  const remove = (index: number) => save(plants.filter((_, itemIndex) => itemIndex !== index));
  const symbol = (growth: number) => growth >= 100 ? "🌻" : growth >= 60 ? "🌿" : growth >= 20 ? "🌱" : "🫘";
  return <main className="garden-page">
    <header className="garden-header"><a href="/">← LIFE OS</a><span>SMALL STEPS GROW BIG</span></header>
    <section className="garden-intro"><p className="eyebrow">DREAM GARDEN</p><h1>Plant a dream.<br />Grow it slowly.</h1><p>Turn something you want into a small plant. Water it whenever you take a step towards it.</p></section>
    <section className="garden-add"><input value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") plant(); }} placeholder="I want to learn to..." /><button className="primary" onClick={plant}>Plant it</button></section>
    <section className="garden-bed">{ready && !plants.length && <p className="garden-empty">Your garden is waiting for its first dream.</p>}{plants.map((item, index) => <article key={`${item.text}-${index}`}><div className="plant-symbol">{symbol(item.growth)}</div><h2>{item.text}</h2><div className="growth"><i style={{ width: `${item.growth}%` }} /></div><p>{item.growth}% grown</p><button className="primary" onClick={() => water(index)} disabled={item.growth === 100}>{item.growth === 100 ? "Bloomed!" : "Water it +20%"}</button><button className="garden-remove" onClick={() => remove(index)}>Remove</button></article>)}</section>
  </main>;
}
