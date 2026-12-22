import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Award, BookOpen, Check, Clock3, Heart, Leaf, MapPin, Package, RotateCcw, ShieldCheck, Sparkles, Star, Utensils, Users, Zap } from "lucide-react";
import "./story-mode.css";

const SAVE_KEY = "sharebite_last_plate_save_v1";
const initial = { scene: 0, xp: 0, meals: 0, freshness: 100, capacity: 6, trust: 0, choices: [], ended: false };
const scenes = [
  {
    chapter: "CHAPTER 01 · THE AWAKENING", kicker: "A city that forgot its leftovers", title: "The Last Plate",
    body: "The city is still awake, but the market is closing. Behind a small café, trays of untouched food sit beneath a flickering light. Across the road, the community shelter has put out a quiet request: dinner for six. You have one evening, a borrowed delivery bag, and a choice to make.",
    prompt: "The café owner, Mira, steps outside. “I hate throwing this away. But I can’t risk giving someone food that isn’t safe.”",
    choices: [
      { title: "Ask to inspect and pack the food safely", detail: "Take the careful route. It costs a little time, but earns trust.", tag: "SAFE ROUTE", effect: { xp: 25, freshness: 0, trust: 2, meals: 0 }, next: 1, feedback: "You check the labels, temperature and packaging with Mira. The food is safe to move, and she trusts you with the first batch." },
      { title: "Load the sealed meals quickly", detail: "Move fast while the food is still fresh.", tag: "FAST ROUTE", effect: { xp: 15, freshness: -12, trust: 0, meals: 0 }, next: 1, feedback: "You secure the sealed containers and leave quickly. You save time, but the clock is now working against you." }
    ]
  },
  {
    chapter: "CHAPTER 01 · THE AWAKENING", kicker: "A small decision, a real consequence", title: "Six meals. One delivery bag.",
    body: "You count six sealed meal boxes. Your insulated bag can carry them all, but the shelter is across town and the evening traffic is building. Mira offers ice packs and a route tip. Your phone lights up with a message from the shelter coordinator.",
    prompt: "“Please bring what you can. Some people have been waiting since afternoon.”",
    choices: [
      { title: "Take the insulated route Mira recommends", detail: "Protect food quality and arrive a little later.", tag: "PRESERVE FRESHNESS", effect: { xp: 20, freshness: 12, trust: 1, meals: 0 }, next: 2, feedback: "The ice packs stabilise the temperature. You lose a few minutes, but all six meals remain in good condition." },
      { title: "Take the shortest route through traffic", detail: "Prioritise speed and reach the shelter sooner.", tag: "SAVE TIME", effect: { xp: 20, freshness: -8, trust: 0, meals: 0 }, next: 2, feedback: "You weave through the busy streets and reach the shelter early. The bag has warmed slightly; the final checks matter." },
      { title: "Split the load with a nearby volunteer", detail: "Share the work and build a local rescue connection.", tag: "TEAMWORK", effect: { xp: 30, freshness: 5, trust: 2, meals: 0 }, next: 2, feedback: "A volunteer named Kabir joins you. Together you keep the bag level and avoid delays. A new rescue partner is made." }
    ]
  },
  {
    chapter: "CHAPTER 01 · THE AWAKENING", kicker: "The final check", title: "Before the handover",
    body: "At the shelter, coordinator Asha meets you at the door. The dining room is quiet; six people are waiting. She asks you to confirm the food is still safe and that the count matches the request. You can see the relief on her face, but you know good intentions are not a substitute for care.",
    prompt: "What do you do before handing over the meals?",
    choices: [
      { title: "Check seals, temperature and meal count together", detail: "Complete the handover responsibly and record the delivery.", tag: "RESPONSIBLE HANDOVER", effect: { xp: 35, freshness: 0, trust: 2, meals: 6 }, next: 3, ending: "guardian", feedback: "Every seal is intact, the temperature is within the safe range, and all six meals are accounted for. Asha signs the handover." },
      { title: "Hand over immediately and let the shelter check", detail: "Get the food to people without another delay.", tag: "QUICK HANDOVER", effect: { xp: 15, freshness: -5, trust: -1, meals: 6 }, next: 3, ending: "helper", feedback: "The meals reach the shelter, but Asha has to repeat the checks herself. The food is accepted, though the handover could have been better." }
    ]
  }
];

function loadSave() {
  try { const value = JSON.parse(localStorage.getItem(SAVE_KEY) || "null"); return value && typeof value.scene === "number" ? value : initial; }
  catch { return initial; }
}
export default function StoryMode() {
  const [game, setGame] = useState(loadSave);
  const [feedback, setFeedback] = useState("");
  const [showJournal, setShowJournal] = useState(false);
  useEffect(() => { localStorage.setItem(SAVE_KEY, JSON.stringify(game)); }, [game]);
  const scene = scenes[Math.min(game.scene, scenes.length - 1)];
  const ending = useMemo(() => game.choices.length >= 3 ? (game.trust >= 4 && game.freshness >= 90 ? "guardian" : "helper") : null, [game]);
  const choose = (choice) => {
    setFeedback(choice.feedback);
    setGame(current => ({
      ...current, scene: choice.next, xp: current.xp + choice.effect.xp,
      freshness: Math.max(0, Math.min(100, current.freshness + choice.effect.freshness)),
      trust: current.trust + choice.effect.trust, meals: current.meals + choice.effect.meals,
      choices: [...current.choices, { title: choice.title, tag: choice.tag }]
    }));
  };
  const restart = () => { setGame(initial); setFeedback(""); localStorage.removeItem(SAVE_KEY); };
  const finish = game.scene >= 3 || game.ended;
  const rank = game.xp >= 90 ? "Community Champion" : game.xp >= 60 ? "Food Rescuer" : "Kindness Rookie";
  return <div className="story-page">
    <div className="story-hero">
      <div className="story-hero-copy"><div className="story-eyebrow"><Sparkles size={14}/> SHAREBITE ORIGINAL STORY MODE</div><h1>The Last <em>Plate.</em></h1><p>A choice-driven food rescue story. Every decision changes the journey.</p><div className="story-hero-actions"><span><BookOpen size={14}/> Chapter 1 · The Awakening</span><span><Clock3 size={14}/> 5–8 min</span><span><Users size={14}/> 1 player</span></div></div>
      <div className="story-hero-art" aria-hidden="true"><div className="story-orbit orbit-one"/><div className="story-orbit orbit-two"/><div className="story-plate"><span>🥘</span></div><div className="story-art-leaf leaf-a">✦</div><div className="story-art-leaf leaf-b">✧</div><div className="story-art-caption">GOOD FOOD<br/>SHOULD FIND<br/>A HOME.</div></div>
    </div>
    <div className="story-stats">
      <div><span><Zap size={14}/> EXPERIENCE</span><strong>{game.xp} <small>XP</small></strong><div className="story-meter"><i style={{width:`${Math.min(100,game.xp)}%`}}/></div></div>
      <div><span><Utensils size={14}/> MEALS RESCUED</span><strong>{game.meals} <small>/ 6</small></strong><div className="story-meter"><i style={{width:`${game.meals/6*100}%`}}/></div></div>
      <div><span><Leaf size={14}/> FOOD FRESHNESS</span><strong>{game.freshness}<small>%</small></strong><div className="story-meter"><i style={{width:`${game.freshness}%`}}/></div></div>
      <div><span><Heart size={14}/> COMMUNITY TRUST</span><strong>{game.trust} <small>PTS</small></strong><div className="story-meter"><i style={{width:`${Math.min(100,game.trust*20)}%`}}/></div></div>
    </div>
    <div className="story-layout">
      <main className="story-narrative">
        {!finish ? <>
          <div className="story-scene-top"><span>{scene.chapter}</span><span>SCENE 0{game.scene+1} / 03</span></div>
          <div className="story-progress"><i style={{width:`${(game.scene+1)/3*100}%`}}/></div>
          <div className="story-kicker">{scene.kicker}</div><h2>{scene.title}</h2><p className="story-body">{scene.body}</p>
          <blockquote>{scene.prompt}</blockquote>
          <div className="story-choice-heading">MAKE YOUR CHOICE <span>Choose wisely. The story remembers.</span></div>
          <div className="story-choices">{scene.choices.map((choice,index)=><button className="story-choice" key={choice.title} onClick={()=>choose(choice)}><span className="choice-index">0{index+1}</span><span className="choice-main"><strong>{choice.title}</strong><small>{choice.detail}</small><em>{choice.tag}</em></span><ArrowRight size={18}/></button>)}</div>
          {feedback && <div className="story-feedback"><Check size={17}/><p>{feedback}</p></div>}
        </> : <div className="story-ending"><div className="ending-icon"><Award size={34}/></div><div className="story-kicker">CHAPTER 01 · COMPLETE</div><h2>{ending === "guardian" ? "A Guardian of Good." : "The First Good Deed."}</h2><p>{ending === "guardian" ? "You chose care at every step. The shelter remembers the way you handled the food, and Mira has offered to make this a weekly rescue route." : "Six meals found their way to the shelter tonight. There were lessons in the rush, but the first connection has been made. Tomorrow, you can do it even better."}</p><div className="ending-rank"><Award size={19}/><div><small>YOUR COMMUNITY RANK</small><strong>{rank}</strong></div></div><div className="ending-actions"><button className="story-primary" onClick={restart}><RotateCcw size={16}/> Play chapter again</button><button className="story-secondary" onClick={()=>setShowJournal(v=>!v)}><BookOpen size={16}/> {showJournal?"Hide":"Review"} choices</button></div></div>}
      </main>
      <aside className="story-side">
        <div className="story-side-card"><div className="story-side-heading"><Package size={17}/><strong>RESCUE KIT</strong></div><div className="inventory-item"><span className="inventory-emoji">👜</span><div><strong>Insulated delivery bag</strong><small>Capacity: 6 meal boxes</small></div><b>1/1</b></div><div className="inventory-item"><span className="inventory-emoji">🧊</span><div><strong>Ice packs</strong><small>Food preservation support</small></div><b>{game.freshness>=95?"2/2":"1/2"}</b></div><div className="inventory-item"><span className="inventory-emoji">📋</span><div><strong>Safety checklist</strong><small>Seal · temperature · count</small></div><b><ShieldCheck size={15}/></b></div></div>
        <div className="story-side-card"><div className="story-side-heading"><Star size={17}/><strong>YOUR JOURNEY</strong></div>{game.choices.length===0?<p className="journey-empty">Your story begins with the first decision.</p>:<ol className="journey-list">{game.choices.map((c,i)=><li key={i}><span>{i+1}</span><div><strong>{c.title}</strong><small>{c.tag}</small></div></li>)}</ol>}</div>
        <button className="journal-toggle" onClick={()=>setShowJournal(v=>!v)}><BookOpen size={15}/> {showJournal?"Close":"Open"} mission journal</button>
        {showJournal && <div className="story-journal"><strong>MISSION JOURNAL</strong><p>Objective: rescue six safe meals from surplus and deliver them to the community shelter.</p><p>Rule: never trade food safety for speed. Inspect packaging and temperature before handover.</p><p>Progress is saved automatically on this device.</p></div>}
      </aside>
    </div>
    <div className="story-bottom"><span><Heart size={13}/> A ShareBite story about making surplus matter.</span><button onClick={restart}><RotateCcw size={13}/> Reset chapter</button></div>
  </div>;
}
