import { useState } from 'react';
import { Check, X, Eye, Terminal, Unlock, Play } from 'lucide-react';

const box = { fontFamily: "'JetBrains Mono', monospace" };

function Result({ ok, msg }) {
  if (!msg) return null;
  return (
    <div className={`sim-result ${ok ? 'ok' : 'bad'}`}>
      {ok ? <Check size={16} /> : <X size={16} />}<span>{msg}</span>
    </div>
  );
}

// ---------------------------------------------------------------- SQLi login
export function SQLiSim({ onSolve }) {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('login');
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState(false);

  const query = `SELECT * FROM users WHERE name = '${input}'${mode === 'login' ? " AND pass = '••••'" : ''}`;
  const isTrue = /'\s*(or|')\s*'?1'?\s*=\s*'?1|'\s*or\s*true|--|#/i.test(input);
  const isUnion = /union\s+select/i.test(input);

  const submit = () => {
    if (isUnion) {
      setOk(true); setMsg('UNION accepted — dumped: admin : s3cr3t_vault'); onSolve?.();
    } else if (isTrue) {
      setOk(true); setMsg(`Logged in as admin! Query: ${query}`); onSolve?.();
    } else {
      setOk(false); setMsg('Login failed. The query returned no rows.');
    }
  };

  return (
    <div className="sim">
      <div className="sim-head"><Terminal size={16} /> SQL Injection Sandbox <span className="sim-safe">SAFE / SIMULATED</span></div>
      <div className="sim-tabs">
        <button className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setOk(false); }}>Login form</button>
        <button className={mode === 'dump' ? 'active' : ''} onClick={() => { setMode('dump'); setOk(false); }}>Data dumper</button>
      </div>
      <div className="sim-body">
        <label>Username</label>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="' OR '1'='1" style={box} />
        <button className="btn-primary small" onClick={submit}><Play size={14} /> Run query</button>
        <div className="sql-preview"><span>Generated SQL:</span><code>{query}</code></div>
        {ok && <div className="sim-unlocked"><Unlock size={14} /> Authentication bypassed</div>}
        <Result ok={ok} msg={msg} />
        <div className="sim-hint">💡 Try <code>' OR '1'='1</code> for login or <code>' UNION SELECT 'admin','s3cr3t_vault</code> to dump.</div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- XSS comment
export function XSSSim({ onSolve }) {
  const [name, setName] = useState('Guest');
  const [comment, setComment] = useState('');
  const [posts, setPosts] = useState([{ name: 'alice', text: 'Welcome to my blog!' }]);
  const [raw, setRaw] = useState(true);

  const post = () => {
    if (!comment.trim()) return;
    setPosts((p) => [...p, { name, text: comment }]);
    if (/<script|onerror|<img/i.test(comment)) onSolve?.();
    setComment('');
  };

  const render = (text) => {
    if (!raw) return text;
    // Demonstrate the concept visually but strip executable handlers so the
    // "sandbox" never actually runs attacker code in the learner's browser.
    const safe = text
      .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, '')
      .replace(/\son\w+\s*=\s*(['"]).*?\1/gi, '')
      .replace(/\son\w+\s*=\s*[^\s>]+/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, '');
    return <span dangerouslySetInnerHTML={{ __html: safe }} />;
  };

  return (
    <div className="sim">
      <div className="sim-head"><Terminal size={16} /> Comment Wall <span className="sim-safe">SANDBOXED</span></div>
      <div className="sim-body">
        <div className="sim-row">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="name" style={box} />
          <label className="toggle"><input type="checkbox" checked={raw} onChange={(e) => setRaw(e.target.checked)} /> raw HTML (vulnerable)</label>
        </div>
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder={'<img src=x onerror="alert(1)">'} style={box} rows={2} />
        <button className="btn-primary small" onClick={post}>Post comment</button>
        <div className="comment-wall">
          {posts.map((p, i) => <div className="comment" key={i}><b>{p.name}</b>: {render(p.text)}</div>)}
        </div>
        <div className="sim-hint">💡 Script tags are stripped here for safety, but an <code>&lt;img onerror&gt;</code> payload demonstrates the concept. Toggle raw HTML off to see the safe version.</div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- hash crack
const HASH_WORDS = [
  ['5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', 'password'],
  ['6cb75f652a9b52798eb6cf2201057c73', 'letmein'],
  ['5f4dcc3b5aa765d61d8327deb882cf99', 'password'],
  ['e10adc3949ba59abbe56e057f20f883e', '123456'],
  ['7c4a8d09ca3762af61e59520943dc26494f8941b', '123456'],
];
export function HashSim({ onSolve }) {
  const target = HASH_WORDS[2];
  const [guess, setGuess] = useState('');
  const [msg, setMsg] = useState('');
  const [cracked, setCracked] = useState(false);

  const crack = () => {
    if (guess.trim().toLowerCase() === target[1]) { setCracked(true); setMsg('Cracked! Hash matched "password".'); onSolve?.(); }
    else setMsg('No match. Try a common password from the wordlist.');
  };
  return (
    <div className="sim">
      <div className="sim-head"><Terminal size={16} /> Hash Cracker <span className="sim-safe">OFFLINE DEMO</span></div>
      <div className="sim-body">
        <div className="hash-target"><span>Target MD5:</span><code>{target[0]}</code></div>
        <div className="sim-hint">Wordlist preview: 123456, password, letmein, qwerty, admin…</div>
        <input value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="enter guessed password" style={box} />
        <button className="btn-primary small" onClick={crack}><Play size={14} /> Compare hash</button>
        {cracked && <div className="sim-unlocked"><Unlock size={14} /> Access granted</div>}
        <Result ok={cracked} msg={msg} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- packet capture
const PACKETS = [
  { id: 1, proto: 'TCP', from: '10.0.0.5:51234 → 93.184.216.34:80', info: 'GET /login HTTP/1.1', payload: 'GET /login HTTP/1.1\r\nHost: example.com\r\n\r\n' },
  { id: 2, proto: 'TCP', from: '93.184.216.34:80 → 10.0.0.5:51234', info: 'HTTP/1.1 200 OK', payload: 'HTTP/1.1 200 OK\r\nSet-Cookie: session=abc123\r\n\r\n' },
  { id: 3, proto: 'TCP', from: '10.0.0.5:51236 → 10.0.0.1:21', info: 'FTP USER/PASS — CLEARTEXT', payload: 'USER admin\r\nPASS SuperSecret123!\r\n' },
  { id: 4, proto: 'UDP', from: '10.0.0.5:51240 → 8.8.8.8:53', info: 'DNS query example.com', payload: 'Standard query A example.com' },
  { id: 5, proto: 'TCP', from: '10.0.0.5:51238 → 10.0.0.20:3306', info: 'MySQL handshake', payload: 'MySQL packet: handshake response' },
];
export function PacketSim({ onSolve }) {
  const [sel, setSel] = useState(null);
  const [found, setFound] = useState(false);
  const p = PACKETS.find((x) => x.id === sel);
  return (
    <div className="sim">
      <div className="sim-head"><Terminal size={16} /> Packet Capture — capture.pcap <span className="sim-safe">READ-ONLY</span></div>
      <div className="packet-layout">
        <table className="packet-table">
          <thead><tr><th>No.</th><th>Protocol</th><th>Source → Destination</th><th>Info</th></tr></thead>
          <tbody>
            {PACKETS.map((x) => <tr key={x.id} onClick={() => { setSel(x.id); if (x.id === 3) { setFound(true); onSolve?.(); } }} className={sel === x.id ? 'sel' : ''}>
              <td>{x.id}</td><td><span className={`proto ${x.proto.toLowerCase()}`}>{x.proto}</span></td><td>{x.from}</td><td>{x.info}</td>
            </tr>)}
          </tbody>
        </table>
        <div className="packet-detail">
          {p ? <><b>Packet #{p.id} payload</b><pre style={box}>{p.payload}</pre></> : <div className="empty-detail"><Eye size={20} /> Select a packet to inspect its payload</div>}
        </div>
      </div>
      {found && <div className="sim-unlocked" style={{ margin: 12 }}><Unlock size={14} /> Found cleartext FTP credentials: admin : SuperSecret123!</div>}
      <div className="sim-hint" style={{ margin: 12 }}>💡 Look for a protocol that sends passwords without encryption.</div>
    </div>
  );
}

// ---------------------------------------------------------------- final CTF
const decodeB64 = (s) => { try { return decodeURIComponent(escape(atob(s))); } catch { return '???'; } };
export function CTFSim({ onSolve }) {
  const [g1, setG1] = useState('');
  const [g2, setG2] = useState('');
  const [g3, setG3] = useState('');
  const [done, setDone] = useState([false, false, false]);
  const [msg, setMsg] = useState('');
  const [found, setFound] = useState(false);

  const openGate = (i, label) => {
    const next = [...done]; next[i] = true;
    setDone(next);
    if (next.every(Boolean)) {
      setMsg('ALL GATES OPEN — FLAG: flag{3th1c4l_h4ck3r_m4st3r}');
      onSolve?.();
    } else setMsg(label);
  };
  const check1 = () => { if (decodeB64('VEhFIEZJUlNUIEtFWQ==').toLowerCase() === g1.trim().toLowerCase()) openGate(0, 'Gate 1 opened!'); else setMsg('Wrong decode. Try base64.'); };
  const check2 = () => { if (/'?\s*or\s*'?1'?\s*=\s*'?1|true|--/i.test(g2)) openGate(1, 'Gate 2 opened! SQL injection accepted.'); else setMsg('The login rejected that. Think SQLi.'); };
  const check3 = () => { if (found || /hidden|secret|flag|view/i.test(g3)) openGate(2, 'Gate 3 opened!'); else setMsg('Inspect the page source for a hidden field.'); };

  return (
    <div className="sim">
      <div className="sim-head"><Terminal size={16} /> FINAL VAULT — 3 Gates <span className="sim-safe">CAPSTONE</span></div>
      <div className="sim-body">
        <div className={`ctf-gate ${done[0] ? 'done' : ''}`}>
          <div><b>Gate 1 — Decode</b><p>Decode this base64: <code>VEhFIEZJUlNUIEtFWQ==</code></p></div>
          <div className="gate-ctrl"><input value={g1} onChange={(e) => setG1(e.target.value)} placeholder="decoded text" style={box} /><button className="btn-primary small" onClick={check1}>{done[0] ? <Check size={14} /> : 'Check'}</button></div>
        </div>
        <div className={`ctf-gate ${done[1] ? 'done' : ''}`}>
          <div><b>Gate 2 — SQL Login</b><p>Bypass: <code>SELECT * FROM users WHERE name='___'</code></p></div>
          <div className="gate-ctrl"><input value={g2} onChange={(e) => setG2(e.target.value)} placeholder="payload" style={box} /><button className="btn-primary small" onClick={check2}>{done[1] ? <Check size={14} /> : 'Login'}</button></div>
        </div>
        <div className={`ctf-gate ${done[2] ? 'done' : ''}`}>
          <div><b>Gate 3 — Hidden Input</b><p>There is a hidden field in this "HTML". <button className="link-btn" onClick={() => setFound(true)}>Inspect source</button></p>{found && <code className="found-code">&lt;input type="hidden" name="flag" value="hidden"&gt;</code>}</div>
          <div className="gate-ctrl"><input value={g3} onChange={(e) => setG3(e.target.value)} placeholder="field name" style={box} /><button className="btn-primary small" onClick={check3}>{done[2] ? <Check size={14} /> : 'Submit'}</button></div>
        </div>
        <Result ok={done.every(Boolean)} msg={msg} />
      </div>
    </div>
  );
}

