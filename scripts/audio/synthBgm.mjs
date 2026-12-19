/**
 * 國風背景音樂示範合成器（2026-12-17）：AI 出曲之前嘅臨時版本。
 * 古琴／古箏／琵琶用 Karplus-Strong 撥弦，笛／二胡用帶顫音振盪器，鼓用衰減正弦加噪聲。
 * 固定種子，可重現；尾音摺返開頭，無縫循環。
 * 用法：node scripts/audio/synthBgm.mjs <輸出資料夾> [曲名…]，需要 ffmpeg。
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const SR = 44100;
const out = process.argv[2] ?? 'public/audio/bgm';
const only = process.argv.slice(3);
mkdirSync(out, { recursive: true });

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

class Mix {
  constructor(sec) { this.n = Math.ceil(sec * SR); this.L = new Float32Array(this.n); this.R = new Float32Array(this.n); }
  add(buf, t, gain = 1, pan = 0) {
    const i0 = Math.floor(t * SR), gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4);
    for (let i = 0; i < buf.length; i++) { const j = (i0 + i) % this.n; this.L[j] += buf[i] * gl; this.R[j] += buf[i] * gr; }
  }
}

/** 撥弦（Karplus-Strong）：bright 0–1 越高越亮；decay 越接近 1 越長 */
function pluck(f, sec, r, bright = 0.5, decay = 0.996) {
  const n = Math.floor(sec * SR), p = Math.max(2, Math.round(SR / f)), buf = new Float32Array(n), d = new Float32Array(p);
  for (let i = 0; i < p; i++) d[i] = r() * 2 - 1;
  // 起音濾波：暗啲嘅弦先低通
  for (let k = 0; k < Math.round((1 - bright) * 6); k++) for (let i = 1; i < p; i++) d[i] = (d[i] + d[i - 1]) / 2;
  let idx = 0;
  for (let i = 0; i < n; i++) {
    const a = d[idx], b = d[(idx + 1) % p];
    buf[i] = a; d[idx] = decay * (0.5 * a + 0.5 * b); idx = (idx + 1) % p;
  }
  const fade = Math.min(n, 400); for (let i = 0; i < fade; i++) buf[n - 1 - i] *= i / fade;
  return buf;
}

/** 吹管／拉弦：帶慢起音同顫音；kind 'flute' 近正弦、'erhu' 帶泛音 */
function tone(f, sec, r, kind = 'flute') {
  const n = Math.floor(sec * SR), buf = new Float32Array(n);
  const att = kind === 'flute' ? 0.07 : kind === 'matouqin' ? 0.18 : 0.12, rel = Math.min(0.25, sec * 0.3);
  let ph = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, vib = t > 0.18 ? 1 + 0.006 * Math.sin(2 * Math.PI * 5.2 * t) : 1;
    ph += 2 * Math.PI * f * vib / SR;
    let s = kind === 'matouqin'
      ? Math.sin(ph) * 0.7 + Math.sin(2 * ph) * 0.35 + Math.sin(3 * ph) * 0.12 + Math.sin(5 * ph) * 0.05
      : kind === 'erhu'
      ? Math.sin(ph) * 0.6 + Math.sin(2 * ph) * 0.3 + Math.sin(3 * ph) * 0.18 + Math.sin(4 * ph) * 0.08
      : Math.sin(ph) + Math.sin(2 * ph) * 0.12;
    const noise = (r() * 2 - 1); lp += (noise - lp) * 0.08; s += lp * (kind === 'flute' ? 0.35 : 0.12);
    const env = Math.min(1, t / att) * Math.min(1, (sec - t) / rel);
    buf[i] = s * env;
  }
  return buf;
}

/** 弦樂鋪底：每個音三條微走音鋸齒波，低通、慢起慢收（管弦樂厚度） */
function strings(freqs, sec, r, bright = 0.06) {
  const n = Math.floor(sec * SR), buf = new Float32Array(n), att = Math.min(1.4, sec * 0.35), rel = Math.min(1.6, sec * 0.4);
  const osc = freqs.flatMap(f => [-7, 0, 6].map(c => ({ f: f * 2 ** (c / 1200), ph: r() }))) ;
  let lp = 0, lp2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR; let x = 0;
    for (const o of osc) { o.ph += o.f / SR; x += (o.ph % 1) * 2 - 1; }
    x /= osc.length; lp += (x - lp) * bright; lp2 += (lp - lp2) * bright;
    buf[i] = lp2 * Math.min(1, t / att) * Math.min(1, (sec - t) / rel) * 3;
  }
  return buf;
}

/** 銅管：鋸齒波加濾波包絡，慢慢「吹開」 */
function brass(f, sec) {
  const n = Math.floor(sec * SR), buf = new Float32Array(n);
  let ph = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR; ph += f / SR;
    const x = (ph % 1) * 2 - 1, cut = 0.02 + 0.12 * Math.min(1, t / (sec * 0.6));
    lp += (x - lp) * cut;
    buf[i] = lp * Math.min(1, t / 0.25) * Math.min(1, (sec - t) / 0.4) * 2.2;
  }
  return buf;
}

/** 鼓：timp＝定音鼓，low＝大鼓、mid＝堂鼓、wood＝木魚、gong＝鑼 */
function drum(kind, r) {
  const sec = kind === 'gong' ? 3.5 : kind === 'timp' ? 1.6 : kind === 'low' ? 0.7 : kind === 'mid' ? 0.35 : 0.08;
  const n = Math.floor(sec * SR), buf = new Float32Array(n);
  let ph = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    if (kind === 'wood') { buf[i] = Math.sin(2 * Math.PI * 1150 * t) * Math.exp(-t * 60); continue; }
    if (kind === 'gong') { const e = Math.exp(-t * 1.1); buf[i] = (Math.sin(2 * Math.PI * 110 * t) * 0.5 + Math.sin(2 * Math.PI * 167 * t) * 0.35 + Math.sin(2 * Math.PI * 241 * t) * 0.25) * e * Math.min(1, t * 40); continue; }
    const f0 = kind === 'timp' ? 73 : kind === 'low' ? 55 : 110, f = f0 * (1 + (kind === 'timp' ? 0.15 : 1.5) * Math.exp(-t * 30));
    ph += 2 * Math.PI * f / SR;
    const noise = r() * 2 - 1; lp += (noise - lp) * 0.2;
    buf[i] = (Math.sin(ph) + 0.3 * Math.sin(ph * 1.5) * (kind === 'timp' ? 1 : 0) + lp * 0.5 * Math.exp(-t * 40)) * Math.exp(-t * (kind === 'timp' ? 2.5 : kind === 'low' ? 6 : 12));
  }
  return buf;
}

/** 五聲音階：root＝主音 MIDI，mode 'gong'（宮，明亮）或 'yu'（羽，小調感） */
function scale(root, mode) {
  const steps = mode === 'gong' ? [0, 2, 4, 7, 9] : [0, 3, 5, 7, 10];
  const notes = [];
  for (let o = -2; o <= 2; o++) for (const s of steps) notes.push(root + o * 12 + s);
  return notes;
}

/** 旋律：一句四小節，級進為主、偶爾跳進；句尾回主音或屬音 */
function phrase(r, sc, center, beats, density) {
  const out = []; let idx = sc.indexOf(center); let b = 0;
  while (b < beats) {
    const len = r() < density ? 0.5 : r() < 0.6 ? 1 : 2;
    const step = r() < 0.7 ? (r() < 0.5 ? 1 : -1) : (r() < 0.5 ? 2 : -2);
    idx = Math.max(3, Math.min(sc.length - 4, idx + step));
    if (b + len >= beats) idx = sc.indexOf(center);
    out.push({ b, len: Math.min(len, beats - b), m: sc[idx] });
    b += len;
  }
  return out;
}

const TRACKS = {
  // 2026-12-17 玩家要參考大型武俠網遊配樂取向：管弦樂鋪底＋古箏、琵琶、古琴、馬頭琴（只取風格，唔抄旋律）
  home: { seed: 11, bpm: 66, root: 62, mode: 'gong', bars: 28, lead: 'guqin', answer: 'matouqin', drums: null, arp: 'guzheng', density: 0.12, pad: 0.22 },
  story: { seed: 23, bpm: 60, root: 57, mode: 'yu', bars: 24, lead: 'matouqin', answer: 'flute', drums: 'timpSoft', arp: 'guzheng', density: 0.08, pad: 0.3 },
  live: { seed: 37, bpm: 92, root: 67, mode: 'gong', bars: 36, lead: 'pipa', answer: 'flute', drums: 'light', arp: 'guzheng', density: 0.4, pad: 0.14 },
  wild: { seed: 41, bpm: 80, root: 57, mode: 'yu', bars: 32, lead: 'matouqin', answer: 'guqin', drums: 'pulse', arp: null, density: 0.18, pad: 0.24 },
  combat: { seed: 53, bpm: 132, root: 57, mode: 'yu', bars: 52, lead: 'erhu', answer: 'pipa', drums: 'battle', arp: 'pipa', density: 0.5, pad: 0.22, brass: 0.12 },
  boss: { seed: 67, bpm: 120, root: 50, mode: 'yu', bars: 48, lead: 'matouqin', answer: 'erhu', drums: 'boss', arp: 'pipa', density: 0.4, pad: 0.3, brass: 0.2 },
};

function voice(kind, f, sec, r) {
  if (kind === 'guqin') return pluck(f, Math.max(sec, 2.2), r, 0.25, 0.9985);
  if (kind === 'guzheng') return pluck(f, Math.max(sec, 1.6), r, 0.55, 0.997);
  if (kind === 'pipa') return pluck(f, Math.min(1.0, sec + 0.4), r, 0.85, 0.993);
  return tone(f, sec, r, kind);
}

function render(name, T) {
  const r = rng(T.seed), beat = 60 / T.bpm, bar = beat * 4, sec = T.bars * bar;
  const mix = new Mix(sec), sc = scale(T.root, T.mode);
  const prog = T.mode === 'gong' ? [0, 0, 9, 7] : [0, 10, 7, 0];   // 每句四小節嘅低音根音
  for (let p = 0; p < T.bars / 4; p++) {
    const t0 = p * 4 * bar;
    // 伴奏：古箏／琵琶分解和弦
    for (let k = 0; k < 4; k++) {
      const root = T.root - 12 + prog[k], tb = t0 + k * bar;
      if (T.pad) {
        const near = (m) => sc.reduce((a, c) => Math.abs(c - m) < Math.abs(a - m) ? c : a);
        mix.add(strings([root, near(root + 7), near(root + 12), near(root + 16)].map(hz), bar * 1.25, r), tb, T.pad, 0);
      }
      if (T.brass && k % 2 === 0) mix.add(brass(hz(root), bar * 1.8), tb, T.brass, -0.3);
      mix.add(voice('guqin', hz(root - 12), bar * 1.5, r), tb, 0.16, -0.2);
      if (T.arp) {
        const pat = T.arp === 'pipa' ? [0, 7, 12, 7, 0, 7, 12, 14] : [0, 7, 12, 16, 19, 16, 12, 7];
        pat.forEach((iv, j) => {
          const m = sc.reduce((a, c) => Math.abs(c - (root + iv)) < Math.abs(a - (root + iv)) ? c : a);
          mix.add(voice(T.arp, hz(m), beat / 2, r), tb + j * beat / 2, T.arp === 'pipa' ? 0.16 : 0.13, 0.3);
        });
      }
      // 鼓
      if (T.drums) for (let q = 0; q < 8; q++) {
        const tq = tb + q * beat / 2;
        if (T.drums === 'light') { if (q % 2 === 0) mix.add(drum('wood', r), tq, q === 0 ? 0.35 : 0.2, 0.4); if (q === 0 || q === 5) mix.add(drum('mid', r), tq, 0.35, -0.1); }
        if (T.drums === 'timpSoft') { if (q === 0 && k % 2 === 0) mix.add(drum('timp', r), tq, 0.3); }
        if (T.drums === 'pulse') { if (q === 0) mix.add(drum('low', r), tq, 0.55); if (q === 6 && k % 2) mix.add(drum('mid', r), tq, 0.3); }
        if (T.drums === 'battle') { if (q % 4 === 0 || q === 3) mix.add(drum(q === 0 ? 'timp' : 'low', r), tq, 0.7); mix.add(drum('mid', r), tq, q % 2 ? 0.22 : 0.4, 0.2); if (q % 2) mix.add(drum('wood', r), tq, 0.18, -0.4); }
        if (T.drums === 'boss') { if (q % 2 === 0) mix.add(drum(q === 0 ? 'timp' : 'low', r), tq, 0.8); if (q === 4) mix.add(drum('mid', r), tq, 0.5); if (q === 0 && k === 0) mix.add(drum('gong', r), tq, 0.35); }
      }
    }
    // 主旋律：一句主奏，下一句對答
    const kind = p % 2 === 0 ? T.lead : T.answer;
    const center = sc[sc.indexOf(T.root) + (p % 2 ? 2 : 0)] ?? T.root;
    const rest = p === 0 && !T.drums ? 4 : 0;   // 開頭留空間
    for (const n of phrase(r, sc, center + (kind === 'flute' ? 12 : 0), 16 - rest, T.density)) {
      const g = kind === 'flute' ? 0.16 : kind === 'erhu' || kind === 'matouqin' ? 0.2 : kind === 'pipa' ? 0.28 : 0.42;
      mix.add(voice(kind, hz(n.m), n.len * beat * 0.95, r), t0 + (n.b + rest) * beat, g, kind === 'flute' ? 0.25 : -0.05);
    }
  }
  // 正規化同寫 WAV
  let peak = 0; for (let i = 0; i < mix.n; i++) peak = Math.max(peak, Math.abs(mix.L[i]), Math.abs(mix.R[i]));
  const g = 0.89 / (peak || 1), data = Buffer.alloc(44 + mix.n * 4);
  data.write('RIFF', 0); data.writeUInt32LE(36 + mix.n * 4, 4); data.write('WAVEfmt ', 8); data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20); data.writeUInt16LE(2, 22); data.writeUInt32LE(SR, 24); data.writeUInt32LE(SR * 4, 28); data.writeUInt16LE(4, 32); data.writeUInt16LE(16, 34);
  data.write('data', 36); data.writeUInt32LE(mix.n * 4, 40);
  for (let i = 0; i < mix.n; i++) { data.writeInt16LE(Math.round(mix.L[i] * g * 32767), 44 + i * 4); data.writeInt16LE(Math.round(mix.R[i] * g * 32767), 46 + i * 4); }
  const wav = join(out, `${name}.wav`), mp3 = join(out, `${name}.mp3`);
  writeFileSync(wav, data);
  // 空間感（迴聲當殘響）＋響度統一
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', wav, '-af', 'highpass=f=45,aecho=0.8:0.7:45|95|170|270|410|600:0.32|0.26|0.2|0.15|0.1|0.06,loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-b:a', '160k', mp3]);
  execFileSync('rm', [wav]);
  console.log(`${name}: ${sec.toFixed(0)} 秒 → ${mp3}`);
}

for (const [name, T] of Object.entries(TRACKS)) if (!only.length || only.includes(name)) render(name, T);
