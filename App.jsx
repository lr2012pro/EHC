import { useState } from 'react';
import {
  Shield, Search, Database, Code2, KeyRound, Network, Globe, Trophy,
  Flame, Heart, Zap, Lock, Check, Star, ChevronRight, ChevronLeft,
  BookOpen, RotateCcw, Info, Terminal,
} from 'lucide-react';
import { UNITS, ALL_LESSONS } from './course.js';
import { useProgress } from './useProgress.js';
import Lesson from './Lesson.jsx';

const ICONS = { shield: Shield, search: Search, database: Database, code: Code2, key: KeyRound, network: Network, globe: Globe, trophy: Trophy };

function Logo() {
  return (
    <div className="brand">
      <div className="brand-mark"><Terminal size={24} strokeWidth={2.5} /></div>
      <div className="brand-text"><span>Ethical</span><b>Hacker</b><small>ACADEMY</small></div>
    </div>
  );
}

function TopBar({ p, onHome, onReset }) {
  return (
    <div className="topbar">
      <div className="topbar-inner">
        <button className="brand-btn" onClick={onHome}><Logo /></button>
        <div className="stats">
          <div className="stat flame" title="Day streak"><Flame size={20} fill="currentColor" /> {p.streak}</div>
          <div className="stat hearts" title="Hearts"><Heart size={20} fill="currentColor" /> {p.hearts}</div>
          <div className="stat xp" title="Total XP"><Zap size={20} fill="currentColor" /> {p.xp}</div>
          <div className="level-ring" title={`Level ${p.level}`}>
            <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" className="ring-bg" /><circle cx="20" cy="20" r="17" className="ring-fg" strokeDasharray={`${(p.xpInLevel / 150) * 107} 107`} /></svg>
            <span>{p.level}</span>
          </div>
          <button className="reset-btn" onClick={onReset} title="Reset progress"><RotateCcw size={16} /></button>
        </div>
      </div>
    </div>
  );
}

function UnitNode({ unit, p, onClick }) {
  const locked = !p.isUnitUnlocked(unit.id);
  const pct = p.unitProgress(unit.id);
  const Icon = ICONS[unit.icon] || Shield;
  const done = pct === 100;
  return (
    <div className={`unit-node ${locked ? 'locked' : ''} ${done ? 'done' : ''}`} style={{ '--unit-color': unit.color }}
      role={locked ? undefined : 'button'} tabIndex={locked ? -1 : 0}
      onClick={() => !locked && onClick(unit)}
      onKeyDown={(e) => { if (!locked && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onClick(unit); } }}>
      <div className="node-orb">
        <div className="node-icon"><Icon size={40} strokeWidth={2.2} /></div>
        {locked && <div className="lock-badge"><Lock size={18} /></div>}
        {done && <div className="star-badge"><Star size={18} fill="currentColor" /></div>}
      </div>
      <div className="node-label">
        <div className="node-num">UNIT {unit.num}</div>
        <div className="node-title">{unit.title}</div>
        <div className="node-sub">{unit.subtitle}</div>
      </div>
      {!locked && <div className="node-cta">{done ? 'Review' : 'Start'} <ChevronRight size={16} /></div>}
      {pct > 0 && !locked && <div className="node-progress"><div style={{ width: `${pct}%` }} /></div>}
    </div>
  );
}

function PathView({ p, onStartUnit }) {
  return (
    <div className="path-view">
      <div className="path-hero">
        <div className="hero-copy">
          <div className="hero-tag"><span className="dot" /> YOUR LEARNING PATH</div>
          <h1>Master ethical hacking,<br /><span>one lesson at a time.</span></h1>
          <p>8 themed units · {ALL_LESSONS.length} interactive lessons · learn by actually doing.</p>
        </div>
        <div className="hero-art"><div className="radar"><Shield size={54} /></div></div>
      </div>
      <div className="path-section-title"><h2>The Journey</h2><span>{p.completed.length}/{ALL_LESSONS.length} lessons complete</span></div>
      <div className="unit-list">
        {UNITS.map((u) => <UnitNode key={u.id} unit={u} p={p} onClick={onStartUnit} />)}
      </div>
      <div className="path-footer-note"><Info size={16} /> All labs are safe, simulated, and run entirely in your browser. Never test systems without written permission.</div>
    </div>
  );
}

function UnitView({ unit, p, onBack, onStartLesson }) {
  const Icon = ICONS[unit.icon] || Shield;
  const pct = p.unitProgress(unit.id);
  return (
    <div className="unit-view" style={{ '--unit-color': unit.color }}>
      <button className="back-btn" onClick={onBack}><ChevronLeft size={18} /> All units</button>
      <div className="unit-hero">
        <div className="unit-hero-icon"><Icon size={52} /></div>
        <div>
          <div className="unit-hero-tag">UNIT {unit.num} · {unit.difficulty}</div>
          <h1>{unit.title}</h1>
          <p>{unit.description}</p>
          <div className="unit-meter"><div style={{ width: `${pct}%` }} /></div>
          <span className="meter-label">{pct}% complete</span>
        </div>
      </div>
      <div className="lesson-list">
        {unit.lessons.map((l, i) => {
          const unlocked = p.isLessonUnlocked(l.id);
          const done = p.completed.includes(l.id);
          return (
            <button key={l.id} disabled={!unlocked} className={`lesson-row ${unlocked ? '' : 'locked'} ${done ? 'done' : ''}`} onClick={() => onStartLesson(l, unit)}>
              <div className="lesson-row-icon">{done ? <Check size={22} /> : unlocked ? <BookOpen size={22} /> : <Lock size={20} />}</div>
              <div className="lesson-row-main"><div className="lesson-row-num">LESSON {i + 1}</div><div className="lesson-row-title">{l.title}</div><div className="lesson-row-blocks">{l.blocks.filter((b) => b.type !== 'teach').length} activities</div></div>
              <div className="lesson-row-xp"><Zap size={16} fill="currentColor" /> {l.xp}</div>
              <ChevronRight size={20} className="lesson-row-arrow" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function App() {
  const p = useProgress();
  const [view, setView] = useState({ mode: 'path' });
  const [resetConfirm, setResetConfirm] = useState(false);

  const startLesson = (lesson, unit) => setView({ mode: 'lesson', lesson, unit });
  const goHome = () => setView({ mode: 'path' });

  if (view.mode === 'lesson') return (
    <Lesson
      lesson={view.lesson} unit={view.unit} hearts={p.hearts}
      onExit={() => setView({ mode: 'unit', unit: view.unit })}
      onLoseHeart={p.loseHeart}
      onComplete={p.completeLesson}
    />
  );

  return (
    <div className="app">
      <TopBar p={p} onHome={goHome} onReset={() => setResetConfirm(true)} />
      {view.mode === 'path' ? <PathView p={p} onStartUnit={(u) => setView({ mode: 'unit', unit: u })} /> : <UnitView unit={view.unit} p={p} onBack={goHome} onStartLesson={startLesson} />}
      {resetConfirm && (
        <div className="modal-backdrop" onClick={() => setResetConfirm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Reset all progress?</h2><p>This deletes your XP, streak, and completed lessons. It cannot be undone.</p>
            <div className="modal-actions"><button className="btn-ghost" onClick={() => setResetConfirm(false)}>Cancel</button><button className="btn-danger" onClick={() => { p.reset(); setResetConfirm(false); goHome(); }}>Reset</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
