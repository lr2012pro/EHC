import { useEffect, useState } from 'react';
import {
  X, Check, Heart, Lightbulb, ArrowRight, Zap, Trophy,
} from 'lucide-react';
import { getSim } from './simRegistry';

function MarkdownText({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return <>{parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (p.startsWith('`') && p.endsWith('`')) return <code key={i} className="inline-code">{p.slice(1, -1)}</code>;
    return <span key={i}>{p}</span>;
  })}</>;
}

const Header = ({ onQuit, hearts, progress }) => (
  <div className="lesson-header">
    <button className="icon-btn" onClick={onQuit} aria-label="Quit"><X size={24} /></button>
    <div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
    <div className="hearts"><Heart size={22} fill="currentColor" /> {hearts}</div>
  </div>
);

function Feedback({ state, explain, onNext }) {
  if (!state) return null;
  const good = state === 'correct';
  return (
    <div className={`feedback ${good ? 'good' : 'bad'}`}>
      <div className="feedback-inner">
        <div className="feedback-icon">{good ? <Check size={30} /> : <X size={30} />}</div>
        <div className="feedback-copy">
          <h2>{good ? 'Nice work!' : 'Not quite'}</h2>
          <p>{good ? explain : 'Review the concept and try again.'}</p>
        </div>
        <button className={`feedback-btn ${good ? 'green' : 'red'}`} onClick={onNext}>Continue <ArrowRight size={18} /></button>
      </div>
    </div>
  );
}

export default function Lesson({ lesson, unit, onExit, onComplete, onLoseHeart, hearts }) {
  const blocks = lesson.blocks;
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [choice, setChoice] = useState(null);
  const [code, setCode] = useState('');
  const [terminal, setTerminal] = useState('');
  const [spot, setSpot] = useState(null);
  const [order, setOrder] = useState([]);
  const [revealed, setRevealed] = useState([]);
  const [showHint, setShowHint] = useState(false);
  const [solvedSim, setSolvedSim] = useState(false);
  const [finished, setFinished] = useState(false);
  const block = blocks[idx];
  const progress = Math.round((idx / blocks.length) * 100);

  useEffect(() => { window.scrollTo(0, 0); }, [idx]);

  const check = () => {
    let ok = false;
    if (block.type === 'choice') ok = choice === block.answer;
    else if (block.type === 'code') ok = block.answers.some((a) => a.trim().toLowerCase() === code.trim().toLowerCase());
    else if (block.type === 'terminal') ok = block.expected.some((a) => a.trim().toLowerCase() === terminal.trim().toLowerCase());
    else if (block.type === 'spot') ok = spot === block.answer;
    else if (block.type === 'order') ok = block.correct.every((n, i) => n === order[i]);
    else if (block.type === 'reveal') ok = block.correct.every((t) => revealed.includes(t)) && revealed.length === block.correct.length;
    else if (block.type === 'sim') ok = solvedSim;
    if (ok) setFeedback('correct');
    else {
      setFeedback('wrong');
      if (hearts > 0) onLoseHeart();
    }
  };

  const next = () => {
    if (feedback === 'wrong') {
      // reset this block
      setChoice(null); setCode(''); setTerminal(''); setSpot(null); setOrder([]); setRevealed([]);
      setFeedback(null); setShowHint(false);
      if (hearts <= 1) { onExit(); }
      return;
    }
    setFeedback(null);
    if (idx < blocks.length - 1) setIdx(idx + 1);
    else {
      onComplete(lesson.id, lesson.xp);
      setFinished(true);
    }
  };

  const canCheck = () => {
    if (block.type === 'choice') return choice !== null;
    if (block.type === 'code' || block.type === 'terminal') return (block.type === 'code' ? code : terminal).trim().length > 0;
    if (block.type === 'spot') return spot !== null;
    if (block.type === 'order') return order.length === block.steps.length;
    if (block.type === 'reveal') return revealed.length === block.correct.length;
    if (block.type === 'sim') return solvedSim;
    return false;
  };

  if (finished) return <Completion lesson={lesson} xp={lesson.xp} unit={unit} onExit={onExit} />;

  if (hearts <= 0) return (
    <div className="lesson-page"><Header onQuit={onExit} hearts={hearts} progress={progress} />
      <div className="out-of-hearts"><Heart size={48} /><h1>Out of hearts!</h1><p>Hearts regenerate over time. Review the material and come back stronger.</p>
        <button className="btn-primary" onClick={onExit}>Back to path</button></div>
    </div>
  );

  return (
    <div className="lesson-page">
      <Header onQuit={onExit} hearts={hearts} progress={progress} />
      <div className="lesson-stage" key={idx}>
        <div className="lesson-badge">{unit.title} · Lesson {lesson.title}</div>

        {block.type === 'teach' && (
          <div className="teach-card">
            <div className="eyebrow">{block.eyebrow}</div>
            <h1>{block.title}</h1>
            <p>{block.body && <MarkdownText text={block.body} />}</p>
            {block.formula && <div className="formula">{block.formula}</div>}
            {block.code && <pre className="code-block">{block.code}</pre>}
            {block.callout && <div className="callout"><Zap size={16} /> {block.callout}</div>}
          </div>
        )}

        {block.type === 'choice' && (
          <div className="question-card">
            <h1>{block.question}</h1>
            <div className="options">
              {block.options.map((o, i) => (
                <button key={i} className={`option ${choice === i ? 'sel' : ''} ${feedback ? (i === block.answer ? 'correct' : choice === i ? 'wrong' : '') : ''}`} onClick={() => !feedback && setChoice(i)}>
                  <span className="opt-letter">{String.fromCharCode(65 + i)}</span>{o}
                </button>
              ))}
            </div>
          </div>
        )}

        {block.type === 'spot' && (
          <div className="question-card">
            <h1>{block.question}</h1>
            <div className="code-lines">
              {block.lines.map((l, i) => (
                <button key={i} className={`code-line ${spot === i ? 'sel' : ''} ${feedback ? (i === block.answer ? 'correct' : spot === i ? 'wrong' : '') : ''}`} onClick={() => !feedback && setSpot(i)}>
                  <span className="line-num">{i + 1}</span><code>{l}</code>
                </button>
              ))}
            </div>
          </div>
        )}

        {block.type === 'code' && (
          <div className="question-card">
            <h1>{block.question}</h1>
            <input autoFocus className="answer-input" style={{ fontFamily: "'JetBrains Mono', monospace" }} value={code} onChange={(e) => setCode(e.target.value)} placeholder="type your answer…" onKeyDown={(e) => e.key === 'Enter' && canCheck() && !feedback && check()} />
          </div>
        )}

        {block.type === 'terminal' && (
          <div className="question-card">
            <h1>{block.question}</h1>
            <div className="terminal-input"><span className="prompt">{block.prefix || '$ '}</span><input autoFocus value={terminal} onChange={(e) => setTerminal(e.target.value)} placeholder={block.starter} style={{ fontFamily: "'JetBrains Mono', monospace" }} onKeyDown={(e) => e.key === 'Enter' && canCheck() && !feedback && check()} /></div>
          </div>
        )}

        {block.type === 'reveal' && (
          <div className="question-card">
            <h1>{block.question}</h1><p className="subq">{block.prompt}</p>
            <div className="tag-grid">
              {block.tags.map((t) => {
                const picked = revealed.includes(t);
                const isCorrect = block.correct.includes(t);
                return <button key={t} className={`tag ${picked ? (isCorrect ? 'correct' : 'wrong') : ''} ${feedback && isCorrect ? 'reveal-correct' : ''}`} onClick={() => !feedback && setRevealed((r) => picked ? r.filter((x) => x !== t) : [...r, t])}>{t}{picked && (isCorrect ? <Check size={14} /> : <X size={14} />)}</button>;
              })}
            </div>
          </div>
        )}

        {block.type === 'order' && (
          <div className="question-card">
            <h1>{block.question}</h1>
            <div className="order-list">
              {order.map((stepIdx, pos) => (
                <div key={pos} className="order-item"><span className="order-pos">{pos + 1}</span><span>{block.steps[stepIdx]}</span><button className="remove-btn" onClick={() => !feedback && setOrder((o) => o.filter((_, i) => i !== pos))}><X size={14} /></button></div>
              ))}
            </div>
            <div className="order-bank">
              {block.steps.map((s, i) => !order.includes(i) && <button key={i} className="bank-item" onClick={() => !feedback && setOrder((o) => [...o, i])}>{s}</button>)}
            </div>
          </div>
        )}

        {block.type === 'sim' && (
          <div className="question-card sim-card">
            <h1>{block.question}</h1>
            <p className="subq">{block.explain}</p>
            {getSim(block.sim, { onSolve: () => setSolvedSim(true) })}
          </div>
        )}

        {block.answer ? null : null}
      </div>

      <div className="lesson-footer">
        <button className="hint-btn" onClick={() => setShowHint((h) => !h)}><Lightbulb size={18} /> Hint</button>
        {showHint && <div className="hint-pop">{block.hint || 'Think about the concept from the teaching card above.'}</div>}
        <div className="footer-right">
          {block.type === 'teach' && <button className="check-btn" onClick={next}>Continue <ArrowRight size={16} style={{ display: 'inline', verticalAlign: 'middle', marginLeft: 6 }} /></button>}
          {block.type !== 'teach' && block.type !== 'sim' && <button className={`check-btn ${feedback ? (feedback === 'correct' ? 'good' : 'bad') : ''}`} onClick={feedback === 'correct' ? next : check} disabled={!canCheck() || !!feedback}>{feedback === 'correct' ? 'Continue' : 'Check'}</button>}
          {block.type === 'sim' && <button className="check-btn" onClick={next} disabled={!solvedSim}>Continue</button>}
        </div>
      </div>

      <Feedback state={feedback} explain={block.explain || 'Correct!'} onNext={next} />
    </div>
  );
}

function Completion({ lesson, xp, unit, onExit }) {
  return (
    <div className="lesson-page completion-page">
      <div className="completion-card">
        <div className="confetti">✦ ✧ ★ ✦ ✧ ★ ✦ ✧</div>
        <div className="completion-icon"><Trophy size={56} /></div>
        <h1>Lesson complete!</h1>
        <p>You finished <b>{lesson.title}</b> in {unit.title}.</p>
        <div className="reward-row"><span><Zap size={20} fill="currentColor" /> +{xp} XP</span><span>🔥 Streak extended</span></div>
        <button className="btn-primary large" onClick={onExit}>Continue path <ArrowRight size={20} /></button>
      </div>
    </div>
  );
}
