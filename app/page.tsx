"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Task = { id: number; title: string; time: string; done: boolean };
type Alarm = { id: number; label: string; at: string; rang: boolean; ringing: boolean; sound: string };
type Goal = { id: number; title: string; progress: number };
type Story = { id: number; title: string; body: string };
type View = "dashboard" | "tasks" | "goals" | "morning" | "spark" | "storybook" | "poster" | "notes" | "focus";

const starterTasks: Task[] = [
  { id: 1, title: "Maths revision", time: "32 min remaining", done: false },
  {
    id: 2,
    title: "Finish website header",
    time: "Today at 8:00 PM",
    done: false,
  },
  {
    id: 3,
    title: "Pack basketball kit",
    time: "Tomorrow at 6:15 PM",
    done: false,
  },
];

const morningChoices = ["toothbrush", "hairbrush", "plant", "book", "water bottle", "shoes", "backpack", "pillow", "keys", "mirror", "towel", "lamp", "pen", "window", "mug", "clock"];
const getMorningItems = () => {
  const seed = Number(new Date().toISOString().slice(0, 10).replaceAll("-", ""));
  return [...morningChoices].sort((a, b) => ((a.charCodeAt(0) * seed) % 97) - ((b.charCodeAt(0) * seed) % 97)).slice(0, 5);
};
const sparkPrompts = ["Invent a tiny gadget that makes mornings easier.", "Write a six-word story about a secret door.", "Draw an animal that lives on a different planet.", "Design a new sport using one household object.", "Make a three-step plan for your dream room.", "Give an ordinary object a surprising superpower."];
const storyHeroes = ["a shy robot", "a brave pigeon", "a curious student", "a tiny dragon", "a lost astronaut"];
const storyPlaces = ["in a floating library", "under a football stadium", "on the moon", "inside a giant clock", "in a city of clouds"];
const storyTwists = ["but the map is upside down.", "and every shadow can talk.", "before the last star disappears.", "but nobody is allowed to laugh.", "and the door only opens for a song."];

export default function Home() {
  const [view, setView] = useState<View>("dashboard");
  const [tasks, setTasks] = useState(starterTasks);
  const [goals, setGoals] = useState<Goal[]>([{ id: 1, title: "Finish the science project", progress: 64 }]);
  const [goalDraft, setGoalDraft] = useState("");
  const [morningDone, setMorningDone] = useState<Record<string, string>>({});
  const [morningItems, setMorningItems] = useState(getMorningItems);
  const [selectedMorningItem, setSelectedMorningItem] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [morningAlarmActive, setMorningAlarmActive] = useState(false);
  const [sparkIndex, setSparkIndex] = useState(0);
  const [sparkIdea, setSparkIdea] = useState("");
  const [sparkIdeas, setSparkIdeas] = useState<string[]>([]);
  const [storyTitle, setStoryTitle] = useState("");
  const [storyDraft, setStoryDraft] = useState("");
  const [stories, setStories] = useState<Story[]>([]);
  const [openStory, setOpenStory] = useState<Story | null>(null);
  const [posterText, setPosterText] = useState("MAKE TODAY YOURS");
  const [posterStyle, setPosterStyle] = useState(0);
  const morningVideo = useRef<HTMLVideoElement | null>(null);
  const morningStream = useRef<MediaStream | null>(null);
  const [seconds, setSeconds] = useState(32 * 60);
  const [totalSeconds, setTotalSeconds] = useState(32 * 60);
  const [timerMinutes, setTimerMinutes] = useState("32");
  const [running, setRunning] = useState(true);
  const [newTask, setNewTask] = useState("");
  const [taskBox, setTaskBox] = useState(false);
  const [alarmLabel, setAlarmLabel] = useState("");
  const [alarmAt, setAlarmAt] = useState(() =>
    new Date(Date.now() + 60_000).toISOString().slice(0, 16),
  );
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [alarmSound, setAlarmSound] = useState("Chime");
  const audioContext = useRef<AudioContext | null>(null);
  const [stickyDraft, setStickyDraft] = useState("");
  const [stickies, setStickies] = useState<string[]>([]);
  const [noteDraft, setNoteDraft] = useState("");
  const [notes, setNotes] = useState<string[]>([]);

  const armAudio = () => {
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    audioContext.current ??= new AudioContextClass();
    void audioContext.current.resume();
  };

  const playSound = (sound: string) => {
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    armAudio();
    const context = audioContext.current;
    if (!context) return;
    const patterns: Record<string, number[]> = { Chime: [523, 659, 784], Pulse: [392, 392, 392, 523], Classic: [880, 660, 880, 660], Sunrise: [330, 392, 494, 659], Digital: [740, 880, 740, 988], Ocean: [262, 330, 392, 330] };
    patterns[sound].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = context.currentTime + index * 0.24;
      oscillator.type = sound === "Pulse" ? "square" : "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.2, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.21);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(start); oscillator.stop(start + 0.22);
    });
  };

  useEffect(() => {
    if (!running || seconds === 0) return;
    const timer = window.setInterval(
      () => setSeconds((value) => value - 1),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [running, seconds]);

  useEffect(() => {
    const checker = window.setInterval(() => {
      const due = alarms.filter((alarm) => !alarm.rang && new Date(alarm.at).getTime() <= Date.now());
      if (!due.length) return;
      due.forEach((alarm) => playSound(alarm.sound));
      setAlarms((items) => items.map((item) => due.some((alarm) => alarm.id === item.id) ? { ...item, rang: true, ringing: true } : item));
    }, 1000);
    return () => window.clearInterval(checker);
  }, [alarms]);

  useEffect(() => {
    if (!morningAlarmActive) return;
    if (Object.keys(morningDone).length >= 5) { setMorningAlarmActive(false); return; }
    playSound("Sunrise");
    const loop = window.setInterval(() => playSound("Sunrise"), 1600);
    return () => window.clearInterval(loop);
  }, [morningAlarmActive, morningDone]);

  useEffect(() => {
    const ringing = alarms.filter((alarm) => alarm.ringing);
    if (!ringing.length) return;
    const loop = window.setInterval(() => ringing.forEach((alarm) => playSound(alarm.sound)), 1400);
    return () => window.clearInterval(loop);
  }, [alarms]);

  useEffect(() => {
    document
      .querySelector<HTMLInputElement>('input[type="datetime-local"]')
      ?.removeAttribute("required");
  }, []);

  const current = tasks.find((task) => !task.done) ?? tasks[0] ?? { id: 0, title: "No task selected", time: "Add a task to get started", done: false };
  const time = useMemo(
    () =>
      `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`,
    [seconds],
  );
  const morningNextIndex = morningItems.findIndex((item) => !morningDone[item]);
  const visibleMorningItems = morningItems.slice(0, morningNextIndex === -1 ? morningItems.length : morningNextIndex + 1);
  const dayScore =
    Math.round(
      (tasks.filter((task) => task.done).length / tasks.length) * 100,
    ) || 0;
  const addTask = () => {
    if (newTask.trim()) {
      setTasks((items) => [
        ...items,
        {
          id: Date.now(),
          title: newTask.trim(),
          time: "Inbox - unscheduled",
          done: false,
        },
      ]);
      setNewTask("");
      setTaskBox(false);
    }
  };
  const addGoal = () => { if (goalDraft.trim()) { setGoals((items) => [...items, { id: Date.now(), title: goalDraft.trim(), progress: 0 }]); setGoalDraft(""); } };
  const addAlarm = () => {
    armAudio();
    const at = alarmAt || new Date(Date.now() + 60_000).toISOString();
    setAlarms((items) => [
      ...items,
      { id: Date.now(), label: alarmLabel.trim() || "Reminder", at, rang: false, ringing: false, sound: alarmSound },
    ]);
    setAlarmAt(new Date(Date.now() + 60_000).toISOString().slice(0, 16));
    setAlarmLabel("");
  };
  const addSticky = () => {
    if (stickyDraft.trim()) {
      setStickies((items) => [...items, stickyDraft.trim()].slice(-5));
      setStickyDraft("");
    }
  };
  const saveNote = () => {
    if (noteDraft.trim()) {
      setNotes((items) => [noteDraft.trim(), ...items]);
      setNoteDraft("");
    }
  };
  const completeCurrent = () =>
    setTasks((items) =>
      items.map((task) =>
        task.id === current.id ? { ...task, done: true } : task,
      ),
    );
  const setTimer = () => {
    const minutes = Math.max(1, Math.min(240, Number(timerMinutes) || 1));
    setSeconds(minutes * 60);
    setTotalSeconds(minutes * 60);
    setRunning(true);
  };
  const stopMorningCamera = () => {
    morningStream.current?.getTracks().forEach((track) => track.stop());
    morningStream.current = null;
    setCameraActive(false);
  };
  const startMorningCamera = async () => {
    try {
      setCameraError("");
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      morningStream.current = stream;
      if (morningVideo.current) morningVideo.current.srcObject = stream;
      setCameraActive(true);
    } catch {
      setCameraError("Camera was not available. You can still choose a photo below.");
    }
  };
  const captureMorningItem = () => {
    if (!selectedMorningItem || !morningVideo.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = morningVideo.current.videoWidth || 640; canvas.height = morningVideo.current.videoHeight || 480;
    canvas.getContext("2d")?.drawImage(morningVideo.current, 0, 0, canvas.width, canvas.height);
    setMorningDone((items) => ({ ...items, [selectedMorningItem]: canvas.toDataURL("image/jpeg", 0.75) }));
    stopMorningCamera();
  };
  const skipMorningItem = () => {
    if (morningNextIndex < 0) return;
    setMorningItems((items) => {
      const choices = morningChoices.filter((item) => !items.includes(item) && !morningDone[item]);
      const replacement = choices[Math.floor(Math.random() * choices.length)] ?? items[morningNextIndex];
      return items.map((item, index) => index === morningNextIndex ? replacement : item);
    });
    setSelectedMorningItem("");
    stopMorningCamera();
  };
  if (view === "focus")
    return (
      <main className="focus-screen">
        <button className="back" onClick={() => setView("dashboard")}>
          Back to dashboard
        </button>
        <p className="eyebrow">
          FOCUS MODE - {running ? "IN SESSION" : "PAUSED"}
        </p>
        <h1>{current.title}</h1>
        <div className="hero-timer">{time}</div>
        <p>One thing. Nothing else.</p>
        <div className="actions">
          <button className="primary" onClick={() => setRunning(!running)}>
            {running ? "Pause" : "Resume"}
          </button>
          <button className="quiet" onClick={completeCurrent}>
            Done
          </button>
        </div>
      </main>
    );

  if (view === "tasks")
    return (
      <main className="app-shell page">
        <PageHeader title="Tasks" back={() => setView("dashboard")} />
        <section className="page-intro">
          <p className="eyebrow">YOUR PLAN</p>
          <h1>Tasks</h1>
          <p>Tap a task to mark it complete. Your newest tasks stay here.</p>
        </section>
        <section className="tasks-page-list">
          {tasks.map((task) => (
            <button
              className={task.done ? "task-page-row done" : "task-page-row"}
              key={task.id}
              onClick={() =>
                setTasks((items) =>
                  items.map((item) =>
                    item.id === task.id ? { ...item, done: !item.done } : item,
                  ),
                )
              }
            >
              <span>{task.done ? "DONE" : "TODO"}</span>
              <div>
                <b>{task.title}</b>
                <small>{task.time}</small>
              </div>
              <em>{task.done ? "Mark active" : "Complete"}</em>
              <button
                className="remove-task"
                aria-label={`Remove ${task.title}`}
                onClick={(event) => {
                  event.stopPropagation();
                  setTasks((items) => items.filter((item) => item.id !== task.id));
                }}
              >
                Remove
              </button>
            </button>
          ))}
        </section>
        <button
          className="primary add-task-page"
          onClick={() => {
            setView("dashboard");
            setTaskBox(true);
          }}
        >
          + Add task
        </button>
      </main>
    );

  if (view === "morning")
    return (
      <main className="app-shell page morning-page">
        <PageHeader title="Good morning" back={() => { stopMorningCamera(); setView("dashboard"); }} />
        <section className="page-intro"><p className="eyebrow">MORNING QUEST</p><h1>Good morning</h1><p>Find today&apos;s five things. Your list changes each new day.</p></section>
        <div className="morning-score"><b>{Object.keys(morningDone).length}/5</b><span>found today</span>{!morningAlarmActive && morningNextIndex !== -1 && <button className="primary" onClick={() => { armAudio(); setMorningAlarmActive(true); }}>Start morning hunt</button>}{morningAlarmActive && <span className="hunt-ringing">Ringing until all five are found</span>}</div>
        <section className="morning-items">{visibleMorningItems.map((item, index) => <button className={morningDone[item] ? "morning-item found" : "morning-item"} key={item} onClick={() => setSelectedMorningItem(item)}><span>{String(index + 1).padStart(2, "0")}</span><b>{item}</b><em>{morningDone[item] ? "Found" : selectedMorningItem === item ? "Selected" : "Find it"}</em>{morningDone[item] && <img src={morningDone[item]} alt={`Proof of ${item}`} />}</button>)}</section>
        {morningNextIndex !== -1 && <button className="skip-morning" onClick={skipMorningItem}>Skip this object - give me another</button>}
        <section className="camera-check"><div><p className="eyebrow">CAMERA CHECK-IN</p><h2>{selectedMorningItem ? `Show your ${selectedMorningItem}` : "Choose an item first"}</h2><p>Select one of the five items, then use the camera to mark it found.</p></div>{cameraActive ? <div className="camera-live"><video ref={morningVideo} autoPlay playsInline /><div><button className="primary" onClick={captureMorningItem}>Capture item</button><button className="quiet dark" onClick={stopMorningCamera}>Stop camera</button></div></div> : <div className="camera-actions"><button className="primary" disabled={!selectedMorningItem} onClick={startMorningCamera}>Open camera</button><label className="photo-fallback">Choose photo<input type="file" accept="image/*" capture="environment" onChange={(event) => { const file = event.target.files?.[0]; if (file && selectedMorningItem) setMorningDone((items) => ({ ...items, [selectedMorningItem]: URL.createObjectURL(file) })); }} /></label>{cameraError && <small>{cameraError}</small>}</div>}</section>
      </main>
    );

  if (view === "spark")
    return (
      <main className="app-shell page spark-page">
        <PageHeader title="Creative Spark" back={() => setView("dashboard")} />
        <section className="page-intro"><p className="eyebrow">MAKE SOMETHING SMALL</p><h1>Creative Spark</h1><p>A tiny creative challenge is enough to start an idea.</p></section>
        <section className="spark-card"><p>TODAY&apos;S PROMPT</p><h2>{sparkPrompts[sparkIndex]}</h2><div><button className="primary" onClick={() => setSparkIndex((index) => (index + 1) % sparkPrompts.length)}>New prompt</button><span>Try it for 10 minutes.</span></div></section>
        <section className="spark-capture"><h2>What could you make?</h2><textarea value={sparkIdea} onChange={(event) => setSparkIdea(event.target.value)} placeholder="Write, sketch-plan, or describe your idea..." /><button className="primary" onClick={() => { if (sparkIdea.trim()) { setSparkIdeas((items) => [sparkIdea.trim(), ...items]); setSparkIdea(""); } }}>Save idea</button></section>
        <section className="spark-ideas">{sparkIdeas.length ? sparkIdeas.map((idea, index) => <article key={`${idea}-${index}`}><span>SPARK {String(sparkIdeas.length - index).padStart(2, "0")}</span><p>{idea}</p><button onClick={() => setSparkIdeas((items) => items.filter((_, itemIndex) => itemIndex !== index))}>Delete</button></article>) : <p className="empty">Your saved ideas will appear here.</p>}</section>
      </main>
    );

  if (view === "storybook")
    return (
      <main className="app-shell page">
        <PageHeader title="My Storybook" back={() => setView("dashboard")} />
        {openStory ? <section className="read-story"><button onClick={() => setOpenStory(null)}>Back to stories</button><p>MY STORY</p><h1>{openStory.title}</h1><article>{openStory.body}</article></section> : <><section className="page-intro"><p className="eyebrow">WRITE, SAVE, READ</p><h1>My Storybook</h1><p>Create your own stories and keep them together in one place.</p></section><section className="book-write"><input value={storyTitle} onChange={(event) => setStoryTitle(event.target.value)} placeholder="Story title" /><textarea value={storyDraft} onChange={(event) => setStoryDraft(event.target.value)} placeholder="Once upon a time..." /><button className="primary" onClick={() => { if (storyTitle.trim() && storyDraft.trim()) { setStories((items) => [{ id: Date.now(), title: storyTitle.trim(), body: storyDraft.trim() }, ...items]); setStoryTitle(""); setStoryDraft(""); } }}>Save story</button></section><section className="book-shelf">{stories.length ? stories.map((story) => <article key={story.id}><span>STORY</span><h2>{story.title}</h2><button className="primary" onClick={() => setOpenStory(story)}>Read</button><button className="book-delete" onClick={() => setStories((items) => items.filter((item) => item.id !== story.id))}>Delete</button></article>) : <p className="empty">Your stories will live here.</p>}</section></>}
      </main>
    );

  if (view === "poster")
    return (
      <main className="app-shell page">
        <PageHeader title="Poster Maker" back={() => setView("dashboard")} />
        <section className="page-intro"><p className="eyebrow">MAKE A MESSAGE VISUAL</p><h1>Poster Maker</h1><p>Write a bold message and try different colour moods.</p></section>
        <section className={`poster-preview poster-${posterStyle}`}><p>YOUR POSTER</p><h2>{posterText || "YOUR MESSAGE"}</h2></section>
        <section className="poster-controls"><input value={posterText} onChange={(event) => setPosterText(event.target.value.toUpperCase())} placeholder="Write a bold message" /><div>{["Lime", "Sunset", "Ocean"].map((style, index) => <button className={posterStyle === index ? "selected" : ""} key={style} onClick={() => setPosterStyle(index)}>{style}</button>)}</div></section>
      </main>
    );

  if (view === "goals")
    return (
      <main className="app-shell page">
        <PageHeader title="Goals" back={() => setView("dashboard")} />
        <section className="page-intro"><p className="eyebrow">THE BIG PICTURE</p><h1>Goals</h1><p>Choose what matters, then make visible progress.</p></section>
        <form className="goal-form" onSubmit={(event) => { event.preventDefault(); addGoal(); }}><input value={goalDraft} onChange={(event) => setGoalDraft(event.target.value)} placeholder="e.g. Read 12 books this year" /><button className="primary">Add goal</button></form>
        <section className="goals-list">{goals.map((goal) => <article className="goal-card" key={goal.id}><button className="goal-delete" onClick={() => setGoals((items) => items.filter((item) => item.id !== goal.id))}>x</button><p>GOAL</p><h2>{goal.title}</h2><div className="goal-progress"><span style={{ width: `${goal.progress}%` }} /></div><div className="goal-footer"><b>{goal.progress}% complete</b><div><button onClick={() => setGoals((items) => items.map((item) => item.id === goal.id ? { ...item, progress: Math.max(0, item.progress - 10) } : item))}>-10</button><button onClick={() => setGoals((items) => items.map((item) => item.id === goal.id ? { ...item, progress: Math.min(100, item.progress + 10) } : item))}>+10</button></div></div></article>)}</section>
      </main>
    );

  if (view === "notes")
    return (
      <main className="app-shell page">
        <PageHeader title="Notes" back={() => setView("dashboard")} />
        <section className="page-intro">
          <p className="eyebrow">YOUR SPACE</p>
          <h1>Notes</h1>
          <p>Keep useful thoughts, then remove them whenever you want.</p>
        </section>
        <section className="note-composer">
          <textarea
            value={noteDraft}
            onChange={(event) => setNoteDraft(event.target.value)}
            placeholder="Write a note..."
          />
          <button className="primary" onClick={saveNote}>
            Save note
          </button>
        </section>
        <section className="notes-list">
          {notes.length ? (
            notes.map((note, index) => (
              <article className="saved-note" key={`${note}-${index}`}>
                <span>
                  NOTE {String(notes.length - index).padStart(2, "0")}
                </span>
                <p>{note}</p>
                <button
                  onClick={() =>
                    setNotes((items) =>
                      items.filter((_, itemIndex) => itemIndex !== index),
                    )
                  }
                >
                  Delete
                </button>
              </article>
            ))
          ) : (
            <div className="empty">
              No notes yet. Save something from your Brain Dump.
            </div>
          )}
        </section>
      </main>
    );

  return (
    <main className="app-shell">
      <header>
        <div className="brand">
          <span>LIGHTNING</span> LIFE OS
        </div>
        <div className="top-status">
          TASKS {tasks.filter((task) => !task.done).length} <i /> FOCUS 1H 42M{" "}
          <i /> DAY {dayScore}%
        </div>
        <button className="avatar">O</button>
      </header>
      <section className="morning">
        <div>
          <p className="eyebrow">GOOD AFTERNOON, ONUR</p>
          <h1>Make today count.</h1>
          <p>Clear your next move, then let everything else wait.</p>
        </div>
        <div className="weather">
          <b>33 degrees</b>
          <small>Dubai - Clear skies</small>
        </div>
      </section>
      <section className="grid">
        <article className="now card">
          <div className="card-label">
            <span>NOW</span>
            <span>LIVE</span>
          </div>
          <h2>{current.title}</h2>
          <p>{current.time}</p>
          <div className="timer-row">
            <strong>{time}</strong>
            <div className="progress">
              <span style={{ width: `${100 - (seconds / totalSeconds) * 100}%` }} />
            </div>
          </div>
          <div className="timer-setter">
            <label>
              Minutes
              <input
                type="number"
                min="1"
                max="240"
                value={timerMinutes}
                onChange={(event) => setTimerMinutes(event.target.value)}
              />
            </label>
            <button className="quiet" onClick={setTimer}>Set timer</button>
          </div>
          <div className="actions">
            <button className="primary" onClick={completeCurrent}>
              Done
            </button>
            <button className="quiet" onClick={() => setRunning(!running)}>
              {running ? "Pause" : "Resume"}
            </button>
            <button className="quiet" onClick={() => setView("focus")}>
              Focus mode
            </button>
          </div>
        </article>
        <article className="tasks-card card">
          <div className="card-label">
            <span>MY TASKS</span>
            <button onClick={() => setView("tasks")}>View all</button>
          </div>
          <div className="task-list">
            {tasks.map((task) => (
              <button
                className={task.done ? "task-row done" : "task-row"}
                key={task.id}
                onClick={() =>
                  setTasks((items) =>
                    items.map((item) =>
                      item.id === task.id
                        ? { ...item, done: !item.done }
                        : item,
                    ),
                  )
                }
              >
                <span>{task.done ? "CHECK" : ""}</span>
                <div>
                  <b>{task.title}</b>
                  <small>{task.time}</small>
                </div>
              </button>
            ))}
          </div>
        </article>
        <article className="alarms card">
          <div className="card-label">
            <span>ALARMS</span>
            <span>{alarms.length} set</span>
          </div>
          <form
            className="alarm-form"
            onSubmit={(event) => {
              event.preventDefault();
              addAlarm();
            }}
          >
            <input
              value={alarmLabel}
              onChange={(event) => setAlarmLabel(event.target.value)}
              placeholder="What should I remind you?"
            />
            <input
              type="datetime-local"
              value={alarmAt}
              onChange={(event) => setAlarmAt(event.target.value)}
              required
            />
            <select
              aria-label="Alarm sound"
              value={alarmSound}
              onChange={(event) => setAlarmSound(event.target.value)}
            >
              <option>Chime</option>
              <option>Pulse</option>
              <option>Classic</option>
              <option>Sunrise</option>
              <option>Digital</option>
              <option>Ocean</option>
            </select>
            <button type="button" className="quiet" onClick={() => playSound(alarmSound)}>
              Test sound
            </button>
            <button className="primary">Set alarm</button>
          </form>
          <div className="alarm-list">
            {alarms.length ? (
              alarms.map((alarm) => (
                <div key={alarm.id}>
                  <b>{alarm.label}</b>
                  <small>{new Date(alarm.at).toLocaleString()}</small>
                  {alarm.rang && <small className="alarm-rang">Rang</small>}
                  {alarm.ringing && <button className="stop-alarm" onClick={() => setAlarms((items) => items.map((item) => item.id === alarm.id ? { ...item, ringing: false } : item))}>Stop</button>}
                  {alarm.rang && !alarm.ringing && <button className="restart-alarm" onClick={() => { setAlarmLabel(alarm.label); setAlarmSound(alarm.sound); setAlarmAt(new Date(Date.now() + 60_000).toISOString().slice(0, 16)); }}>Restart</button>}
                  <button
                    className="delete-alarm"
                    onClick={() =>
                      setAlarms((items) =>
                        items.filter((item) => item.id !== alarm.id),
                      )
                    }
                  >
                    x
                  </button>
                </div>
              ))
            ) : (
              <p>Set an alarm and Life OS will remind you while it is open.</p>
            )}
          </div>
        </article>
        <article className="timeline card">
          <div className="card-label">
            <span>TODAY'S TIMELINE</span>
            <span>FRI 15</span>
          </div>
          <div className="timeline-list">
            <p>
              <b>4:00</b> Homework
            </p>
            <p>
              <b>5:00</b> Free time
            </p>
            <p>
              <b>6:30</b> Basketball
            </p>
            <p>
              <b>8:00</b> Project work
            </p>
          </div>
        </article>
        <article className="sticky card">
          <div className="card-label">
            <span>STICKY BOARD</span>
            <span>{stickies.length}/5</span>
          </div>
          <form
            className="sticky-add"
            onSubmit={(event) => {
              event.preventDefault();
              addSticky();
            }}
          >
            <input
              value={stickyDraft}
              onChange={(event) => setStickyDraft(event.target.value)}
              placeholder="Write something to remember..."
            />
            <button className="primary">Pin</button>
          </form>
          <div className="stickies">
            {stickies.length ? (
              stickies.map((sticky, index) => (
                <div key={`${sticky}-${index}`}>
                  {sticky}
                  <button
                    onClick={() =>
                      setStickies((items) =>
                        items.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                  >
                    x
                  </button>
                </div>
              ))
            ) : (
              <p>Nothing pinned yet.</p>
            )}
          </div>
        </article>
        <article className="review card">
          <div className="card-label">
            <span>THIS WEEK</span>
            <span>WEEK 33</span>
          </div>
          <div className="stats">
            <div>
              <b>18</b>
              <small>tasks done</small>
            </div>
            <div>
              <b>7h 35m</b>
              <small>focused</small>
            </div>
            <div>
              <b>82%</b>
              <small>planned</small>
            </div>
          </div>
          <div className="streak">6 day study streak</div>
        </article>
      </section>
      <section className="brain">
        <div>
          <b>Brain dump</b>
          <small>Ideas, worries, reminders - sort them later.</small>
        </div>
        <input
          value={noteDraft}
          onChange={(event) => setNoteDraft(event.target.value)}
          placeholder="What's on your mind?"
        />
        <button onClick={saveNote}>Save thought</button>
      </section>
      <nav className="dock">
        <button onClick={() => setView("focus")}>Focus</button>
        <button onClick={() => setTaskBox(true)}>+ Task</button>
        <button onClick={() => setView("tasks")}>Tasks</button>
        <button onClick={() => setView("goals")}>Goals</button>
        <button onClick={() => setView("morning")}>Morning</button>
        <button onClick={() => setView("spark")}>Spark</button>
        <a href="/stories">Stories</a>
        <a href="/dream-garden">Dream Garden</a>
        <a href="/beat-lab">Beat Lab</a>
        <a href="/avatar-lab">Avatar Lab</a>
        <a href="/timeline">Timeline</a>
        <a href="/mind-map">Mind Map</a>
        <a href="/workout">Workout Timer</a>
        <button onClick={() => setView("notes")}>Notes</button>
      </nav>
      {taskBox && (
        <div className="modal-backdrop" onClick={() => setTaskBox(false)}>
          <form
            className="capture"
            onClick={(event) => event.stopPropagation()}
            onSubmit={(event) => {
              event.preventDefault();
              addTask();
            }}
          >
            <button
              type="button"
              className="close"
              onClick={() => setTaskBox(false)}
            >
              x
            </button>
            <h2>Add a task</h2>
            <p>Give your next action a clear name.</p>
            <input
              autoFocus
              value={newTask}
              onChange={(event) => setNewTask(event.target.value)}
              placeholder="e.g. Revise chemistry notes"
            />
            <button className="primary wide">Add task</button>
          </form>
        </div>
      )}
    </main>
  );
}

function PageHeader({ title, back }: { title: string; back: () => void }) {
  return (
    <header>
      <div className="brand">
        <span>LIGHTNING</span> LIFE OS
      </div>
      <button className="quiet dark" onClick={back}>
        Back to dashboard
      </button>
    </header>
  );
}
