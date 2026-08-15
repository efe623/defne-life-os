"use client";

import { useState } from "react";

const faces = ["🙂", "😎", "🤩", "🤖", "🧙", "🦸"];
const hairs = ["🧢", "👒", "🎧", "👑", "🪖", "🌻"];
const outfits = ["🧥", "🥋", "👕", "🦺", "👘", "🧑‍🚀"];

export default function AvatarLab() {
  const [name, setName] = useState("My awesome avatar");
  const [face, setFace] = useState(0); const [hair, setHair] = useState(0); const [outfit, setOutfit] = useState(0);
  const [saved, setSaved] = useState(false);
  const choose = (items: string[], current: number, set: (value: number) => void, label: string) => <section className="avatar-choice"><h2>{label}</h2><div>{items.map((item, index) => <button className={current === index ? "active" : ""} onClick={() => { set(index); setSaved(false); }} key={item}>{item}</button>)}</div></section>;
  const save = () => { localStorage.setItem("life-os-avatar", JSON.stringify({ name, face, hair, outfit })); setSaved(true); };
  return <main className="avatar-page">
    <header className="avatar-header"><a href="/">← LIFE OS</a><span>MAKE YOUR CHARACTER</span></header>
    <section className="avatar-intro"><p className="eyebrow">AVATAR LAB</p><h1>Make a<br />main character.</h1><p>Pick the look, give them a name, then save your avatar.</p></section>
    <section className="avatar-layout"><section className="avatar-preview"><div className="avatar-hair">{hairs[hair]}</div><div className="avatar-face">{faces[face]}</div><div className="avatar-outfit">{outfits[outfit]}</div><input value={name} onChange={(event) => { setName(event.target.value); setSaved(false); }} /><button className="primary" onClick={save}>{saved ? "Saved ✓" : "Save my avatar"}</button></section><section className="avatar-options">{choose(faces, face, setFace, "Face")}{choose(hairs, hair, setHair, "Top style")}{choose(outfits, outfit, setOutfit, "Outfit")}</section></section>
  </main>;
}
