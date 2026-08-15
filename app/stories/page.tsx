"use client";

import { useEffect, useState } from "react";

type Story = { id: number; title: string; body: string };

export default function StorybookPage() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [stories, setStories] = useState<Story[]>([]);
  const [reading, setReading] = useState<Story | null>(null);
  const [message, setMessage] = useState("Loading your Story Shelf...");
  const loadStories = async () => {
    const response = await fetch("/api/stories");
    if (!response.ok) { setMessage("Story Shelf is getting ready. Please refresh once."); return; }
    const data = await response.json() as { stories: Story[] };
    setStories(data.stories); setMessage("");
  };
  useEffect(() => { void loadStories(); }, []);
  const save = async () => {
    if (!title.trim() || !body.trim()) { setMessage("Write a title and a story first."); return; }
    const response = await fetch("/api/stories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, body }) });
    if (!response.ok) { setMessage("Your story could not be saved yet."); return; }
    const data = await response.json() as { story: Story };
    setStories((items) => [data.story, ...items]); setTitle(""); setBody(""); setMessage("Saved to your Story Shelf.");
  };
  const remove = async (id: number) => { await fetch(`/api/stories?id=${id}`, { method: "DELETE" }); setStories((items) => items.filter((item) => item.id !== id)); };
  return <main className="app-shell page">
    <header><div className="brand"><span>LIGHTNING</span> LIFE OS</div><a className="quiet dark" href="/">Back to dashboard</a></header>
    {reading ? <section className="read-story"><button onClick={() => setReading(null)}>Back to Story Shelf</button><p>MY STORY</p><h1>{reading.title}</h1><article>{reading.body}</article></section> : <><section className="page-intro"><p className="eyebrow">WRITE, SAVE, READ</p><h1>My Storybook</h1><p>Stories are saved on your Story Shelf even when you leave this page.</p></section><section className="book-write"><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Story title" /><textarea value={body} onChange={(event) => setBody(event.target.value)} placeholder="Once upon a time..." /><button className="primary" onClick={save}>Save to Story Shelf</button>{message && <small>{message}</small>}</section><section className="story-shelf"><div className="shelf-title"><h2>Story Shelf</h2><span>{stories.length} saved</span></div>{stories.length ? <div className="book-shelf">{stories.map((story) => <article key={story.id}><span>STORY</span><h2>{story.title}</h2><button className="primary" onClick={() => setReading(story)}>Read story</button><button className="book-delete" onClick={() => void remove(story.id)}>Delete</button></article>)}</div> : <p className="empty">{message || "Save your first story and it will appear on this shelf."}</p>}</section></>}
  </main>;
}
