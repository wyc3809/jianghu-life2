/**
 * 背景音樂（真樂器採樣版，2026-12-17）：手寫五聲旋律 → MIDI → FluidR3 採樣音色庫（MIT）渲染。
 * 只寫原創旋律，唔仿任何現有作品。需要 fluidsynth、/usr/share/sounds/sf2/FluidR3_GM.sf2、ffmpeg。
 * 用法：node scripts/audio/composeBgm.mjs <輸出資料夾> [曲名…]
 */
import { writeFileSync, readFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const out = process.argv[2] ?? 'public/audio/bgm';
const only = process.argv.slice(3);
const SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2';
const PPQ = 480;
mkdirSync(out, { recursive: true });

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }

// GM 音色（FluidR3）：最接近國樂嘅幾個
const GM = { koto: 107, shamisen: 106, shakuhachi: 77, flute: 73, panflute: 75, violin: 40, viola: 41, cello: 42, harp: 46, strings: 48, slowstr: 49, horn: 60, brass: 61, timpani: 47, taiko: 116, contrabass: 43, pizz: 45 };
const DRUM = { wood: 76, woodLo: 77, crash: 49, tom: 45, tomLo: 41, shaker: 70, cymRoll: 52 };

/** 五聲音階：deg 0＝主音，可負；mode gong＝宮、yu＝羽 */
function noteOf(root, mode, deg) {
  const st = mode === 'gong' ? [0, 2, 4, 7, 9] : [0, 3, 5, 7, 10];
  const o = Math.floor(deg / 5), i = ((deg % 5) + 5) % 5;
  return root + 12 * o + st[i];
}
/** 旋律記法："0:1 1:.5 2:.5 4:2 r:1 ~3:1"；~＝由下滑上（滑音），^＝倚音 */
function parse(str) {
  return str.trim().split(/\s+/).map(tok => {
    const [d, b] = tok.split(':');
    return { rest: d === 'r', slide: d.startsWith('~'), grace: d.startsWith('^'), deg: d === 'r' ? 0 : Number(d.replace(/[~^]/, '')), beats: Number(b) };
  });
}

class Song {
  constructor(bpm, seed) { this.bpm = bpm; this.tracks = []; this.r = rng(seed); }
  track(program, ch, opts = {}) {
    const t = { ch, program, ev: [], vol: opts.vol ?? 100, pan: opts.pan ?? 64, rev: opts.rev ?? 70, cho: opts.cho ?? 0 };
    this.tracks.push(t); return t;
  }
  /** 加一個音：beat 起點、長度（拍）、力度 */
  note(t, beat, m, len, vel) {
    const j = (this.r() - 0.5) * 18, start = Math.max(0, Math.round(beat * PPQ + (t.ch === 9 ? j * 0.3 : j)));
    const v = Math.max(1, Math.min(127, Math.round(vel + (this.r() - 0.5) * 12)));
    t.ev.push({ tick: start, data: [0x90 | t.ch, m, v] });
    t.ev.push({ tick: start + Math.max(20, Math.round(len * PPQ * 0.96)), data: [0x80 | t.ch, m, 0] });
  }
  bend(t, beat, value) { const v = Math.max(0, Math.min(16383, Math.round(8192 + value))); t.ev.push({ tick: Math.round(beat * PPQ), data: [0xE0 | t.ch, v & 127, v >> 7] }); }
  cc(t, beat, c, v) { t.ev.push({ tick: Math.round(beat * PPQ), data: [0xB0 | t.ch, c, Math.max(0, Math.min(127, Math.round(v)))] }); }
  /** 旋律：滑音用 pitch bend（弦樂 ±2 半音），長音加漸強漸弱 */
  melody(t, startBeat, root, mode, str, vel, { expr = true } = {}) {
    let b = startBeat;
    for (const n of parse(str)) {
      if (!n.rest) {
        const m = noteOf(root, mode, n.deg);
        if (n.grace) { this.note(t, b - 0.12, noteOf(root, mode, n.deg + 1), 0.12, vel - 15); }
        if (n.slide) { this.bend(t, b - 0.01, -2800); for (let k = 1; k <= 6; k++) this.bend(t, b + k * 0.04, -2800 + k * 466); }
        else this.bend(t, b - 0.01, 0);
        this.note(t, b, m, n.beats, vel);
        if (expr && n.beats >= 1.5) { this.cc(t, b, 11, 80); this.cc(t, b + n.beats * 0.45, 11, 118); this.cc(t, b + n.beats * 0.95, 11, 86); }
        else if (expr) this.cc(t, b, 11, 104);
      }
      b += n.beats;
    }
    return b;
  }
  toMidi() {
    const vlq = (n) => { const a = [n & 127]; while ((n >>= 7)) a.unshift((n & 127) | 128); return a; };
    const chunk = (id, bytes) => [...Buffer.from(id), ...[24, 16, 8, 0].map(s => (bytes.length >> s) & 255), ...bytes];
    const tempo = Math.round(60e6 / this.bpm);
    const conductor = [0, 0xFF, 0x51, 3, (tempo >> 16) & 255, (tempo >> 8) & 255, tempo & 255, 0, 0xFF, 0x2F, 0];
    const trks = this.tracks.map(t => {
      const head = [{ tick: 0, data: [0xC0 | t.ch, t.program] }, { tick: 0, data: [0xB0 | t.ch, 7, t.vol] }, { tick: 0, data: [0xB0 | t.ch, 10, t.pan] },
        { tick: 0, data: [0xB0 | t.ch, 91, t.rev] }, { tick: 0, data: [0xB0 | t.ch, 93, t.cho] }, { tick: 0, data: [0xB0 | t.ch, 11, 104] }];
      const ev = [...head, ...t.ev.map(e => ({ ...e, tick: Math.max(0, e.tick) }))].sort((a, b) => a.tick - b.tick || ((a.data[0] & 0xF0) === 0x80 ? -1 : 1));
      const bytes = []; let last = 0;
      for (const e of ev) { const tick = Math.max(last, e.tick); bytes.push(...vlq(tick - last), ...e.data); last = tick; }
      bytes.push(0, 0xFF, 0x2F, 0);
      return chunk('MTrk', bytes);
    });
    return Buffer.from([...chunk('MThd', [0, 1, 0, trks.length + 1, PPQ >> 8, PPQ & 255]), ...chunk('MTrk', conductor), ...trks.flat()]);
  }
}

/** 低音根音進行（每小節一個五聲級數） */
function chordTones(root, mode, deg) { return [deg, deg + 2, deg + 3, deg + 5].map(d => noteOf(root, mode, d)); }

// ———————————————— 六首曲（全部原創旋律） ————————————————
const SONGS = {
  /** 鎮居：古箏流水分解＋簫主奏，弦樂薄鋪；A A' B A'' */
  home(s) {
    const R = 62, M = 'gong', bars = 32;
    const zheng = s.track(GM.koto, 0, { vol: 88, pan: 44, rev: 90 });
    const xiao = s.track(GM.shakuhachi, 1, { vol: 96, pan: 76, rev: 100 });
    const pad = s.track(GM.slowstr, 2, { vol: 58, pan: 64, rev: 110 });
    const harp = s.track(GM.harp, 3, { vol: 62, pan: 92, rev: 100 });
    const cello = s.track(GM.cello, 4, { vol: 62, pan: 54, rev: 90 });
    const prog = [0, 0, -2, -1, 0, 3, -2, 0];
    for (let bar = 0; bar < bars; bar++) {
      const d = prog[bar % 8], b0 = bar * 4;
      const ct = chordTones(R - 12, M, d);
      [0, 1, 2, 3, 2, 1, 3, 2].forEach((k, i) => s.note(zheng, b0 + i * 0.5, ct[k] + (i > 3 ? 12 : 0), 0.9, 62 + (i === 0 ? 10 : 0)));
      s.note(cello, b0, noteOf(R - 24, M, d), 4, 54);
      if (bar % 2 === 0) s.note(pad, b0, ct[0] + 12, 8, 44), s.note(pad, b0, ct[1] + 12, 8, 40), s.note(pad, b0, ct[2] + 12, 8, 38);
      if (bar >= 8 && bar < 16) [0, 1.5, 3].forEach(x => s.note(harp, b0 + x, ct[2] + 24, 1.5, 40));
    }
    const A = 'r:2 ~2:1 3:1 4:2 3:.5 2:.5 1:1 2:3 r:1 3:1 4:.5 5:.5 ^4:2 3:1 2:1 1:4 r:4';
    const B = '~5:2 6:1 5:1 4:2 3:1 2:1 3:1.5 4:.5 3:1 2:1 1:4 2:1 1:1 0:1 -1:1 ~0:4 r:4';
    let b = 0;
    b = s.melody(xiao, b, R, M, A, 74);
    b = s.melody(xiao, b, R, M, A.replace('1:4 r:4', '0:4 r:4'), 78);
    b = s.melody(xiao, b, R, M, B, 82);
    s.melody(zheng, b, R + 12, M, A, 70, { expr: false });
    s.melody(xiao, b + 16, R, M, '4:4 3:2 2:2 1:4 0:4', 66);
    return bars;
  },
  /** 主線：二胡（小提琴代）滑音主奏、豎琴＋古箏、弦樂、大提琴；帶感情 */
  story(s) {
    const R = 57, M = 'yu', bars = 32;
    const erhu = s.track(GM.violin, 0, { vol: 98, pan: 70, rev: 100 });
    const zheng = s.track(GM.koto, 1, { vol: 76, pan: 40, rev: 95 });
    const pad = s.track(GM.strings, 2, { vol: 66, rev: 110 });
    const cello = s.track(GM.cello, 3, { vol: 76, pan: 52, rev: 100 });
    const harp = s.track(GM.harp, 4, { vol: 60, pan: 90, rev: 110 });
    const flute = s.track(GM.flute, 5, { vol: 70, pan: 84, rev: 110 });
    const timp = s.track(GM.timpani, 6, { vol: 70, rev: 90 });
    const prog = [0, 4, 3, 0, 2, 3, 4, 0];
    for (let bar = 0; bar < bars; bar++) {
      const d = prog[bar % 8], b0 = bar * 4, ct = chordTones(R - 12, M, d);
      [0, 2, 3, 2].forEach((k, i) => s.note(harp, b0 + i, ct[k] + 12, 1.4, 50));
      if (bar % 2 === 0) ct.slice(0, 3).forEach(m => s.note(pad, b0, m + 12, 8, 46 + (bar >= 16 ? 14 : 0)));
      s.note(cello, b0, noteOf(R - 24, M, d), 4, 58 + (bar >= 16 ? 12 : 0));
      if (bar >= 16 && bar % 4 === 0) s.note(timp, b0, noteOf(R - 24, M, d), 2, 64);
    }
    const A = 'r:4 ~0:2 1:1 2:1 ~3:3 2:1 1:2 0:1 -1:1 ~0:6 r:2 2:1 3:1 4:2 ^3:2 2:1 1:1 2:4 1:2 -1:2 ~0:8';
    const B = '~4:3 5:1 4:2 3:2 ~2:3 3:1 4:4 5:2 4:1 3:1 2:2 1:2 ~2:4 r:2 1:1 0:1 -1:2 0:2 1:4 ~0:8';
    let b = s.melody(erhu, 0, R + 12, M, A, 82);
    b = s.melody(erhu, b, R + 12, M, B, 92);
    // 第二段笛對答，古箏撥主題
    s.melody(zheng, b, R + 12, M, A.replace('r:4', 'r:4'), 66, { expr: false });
    s.melody(flute, b + 2, R + 12, M, 'r:14 4:2 3:2 2:4 r:10 5:2 4:2 2:4 r:16', 64);
    return bars;
  },
  /** 同遊（市集茶館）：三味線（琵琶代）跳音、排簫旋律、木魚；輕快 */
  live(s) {
    const R = 67, M = 'gong', bars = 32;
    const pipa = s.track(GM.shamisen, 0, { vol: 84, pan: 46, rev: 70 });
    const flute = s.track(GM.panflute, 1, { vol: 92, pan: 80, rev: 85 });
    const zheng = s.track(GM.koto, 2, { vol: 70, pan: 90, rev: 80 });
    const pizz = s.track(GM.pizz, 3, { vol: 70, pan: 60, rev: 70 });
    const perc = s.track(0, 9, { vol: 80, rev: 50 });
    const prog = [0, 3, 1, 4, 0, 3, -1, 0];
    for (let bar = 0; bar < bars; bar++) {
      const d = prog[bar % 8], b0 = bar * 4, ct = chordTones(R - 12, M, d);
      [0, 2, 1, 2, 3, 2, 1, 2].forEach((k, i) => s.note(pipa, b0 + i * 0.5, ct[k], 0.4, i % 2 ? 54 : 70));
      [0, 2].forEach(x => s.note(pizz, b0 + x, noteOf(R - 24, M, d), 0.8, 70));
      [0, 1, 2, 3].forEach(x => s.note(perc, b0 + x, x % 2 ? DRUM.woodLo : DRUM.wood, 0.2, x === 0 ? 76 : 56));
      if (bar % 2) s.note(perc, b0 + 3.5, DRUM.shaker, 0.2, 50);
    }
    const A = '0:1 1:.5 2:.5 4:1 2:1 3:.5 4:.5 3:.5 2:.5 1:2 2:1 3:1 4:1.5 5:.5 4:1 2:1 1:.5 2:.5 0:3 r:1';
    const B = '5:1 4:.5 5:.5 6:2 5:1 4:1 2:1 3:1 4:2 r:1 3:.5 2:.5 1:1 2:1 3:1 4:1 2:1 1:1 0:2 r:2';
    let b = 0; for (const p of [A, A, B, A]) b = s.melody(flute, b, R + 12, M, p, 84);
    s.melody(zheng, 0, R + 12, M, 'r:64 ' + A + ' ' + B, 62, { expr: false });
    return bars;
  },
  /** 野外：尺八孤吹、古箏泛音般稀疏撥、低弦震音、太鼓心跳 */
  wild(s) {
    const R = 57, M = 'yu', bars = 32;
    const xiao = s.track(GM.shakuhachi, 0, { vol: 100, pan: 70, rev: 115 });
    const zheng = s.track(GM.koto, 1, { vol: 70, pan: 40, rev: 110 });
    const low = s.track(GM.strings, 2, { vol: 64, rev: 100 });
    const cb = s.track(GM.contrabass, 3, { vol: 70, rev: 90 });
    const taiko = s.track(GM.taiko, 4, { vol: 86, rev: 90 });
    const prog = [0, 0, 3, 4, 0, 2, 4, 0];
    for (let bar = 0; bar < bars; bar++) {
      const d = prog[bar % 8], b0 = bar * 4;
      // 低弦十六分震音
      for (let i = 0; i < 16; i++) s.note(low, b0 + i * 0.25, noteOf(R - 24, M, d), 0.22, 40 + (i % 4 === 0 ? 10 : 0));
      s.note(cb, b0, noteOf(R - 24, M, d), 4, 56);
      s.note(taiko, b0, 45, 1, 78); if (bar % 2) s.note(taiko, b0 + 2.5, 45, 1, 58);
      if (bar % 2 === 0) [0, 3, 5].forEach((dd, i) => s.note(zheng, b0 + 1 + i * 0.75, noteOf(R + 12, M, d + dd), 2, 46));
    }
    const A = 'r:4 ~0:3 -1:1 0:4 r:2 2:1 1:1 ~3:4 2:2 1:2 0:6 r:2 ~4:3 3:1 2:2 3:1 2:1 ~1:4 0:2 -1:2 ~0:8';
    let b = s.melody(xiao, 0, R + 12, M, A, 86);
    s.melody(xiao, b, R + 12, M, A.replace('~4:3', '~5:3'), 92);
    return bars;
  },
  /** 交手：太鼓＋定音鼓節奏、三味線十六分固定音型、弦樂跳弓、小提琴主奏、銅管重音 */
  combat(s) {
    const R = 57, M = 'yu', bars = 48;
    const pipa = s.track(GM.shamisen, 0, { vol: 84, pan: 44, rev: 60 });
    const lead = s.track(GM.violin, 1, { vol: 100, pan: 74, rev: 80 });
    const str = s.track(GM.strings, 2, { vol: 80, rev: 80 });
    const brass = s.track(GM.brass, 3, { vol: 78, pan: 56, rev: 80 });
    const taiko = s.track(GM.taiko, 4, { vol: 100, rev: 70 });
    const timp = s.track(GM.timpani, 5, { vol: 90, rev: 80 });
    const cb = s.track(GM.contrabass, 6, { vol: 80, rev: 70 });
    const perc = s.track(0, 9, { vol: 80, rev: 50 });
    const prog = [0, 0, 3, 4, 0, 0, 2, 4];
    for (let bar = 0; bar < bars; bar++) {
      const d = prog[bar % 8], b0 = bar * 4, ct = chordTones(R - 12, M, d);
      [0, 0, 2, 0, 3, 0, 2, 1, 0, 0, 2, 0, 3, 2, 1, 2].forEach((k, i) => s.note(pipa, b0 + i * 0.25, ct[k], 0.2, i % 4 === 0 ? 78 : 58));
      [0, 0.75, 1.5, 2, 3, 3.5].forEach(x => s.note(str, b0 + x, ct[0], 0.3, 70));
      [0, 0.75, 1.5, 2, 3, 3.5].forEach(x => s.note(cb, b0 + x, noteOf(R - 24, M, d), 0.3, 72));
      [0, 1.5, 2, 3].forEach((x, i) => s.note(taiko, b0 + x, i === 0 ? 41 : 45, 0.6, i === 0 ? 110 : 84));
      if (bar % 2 === 0) s.note(timp, b0, noteOf(R - 24, M, d), 1, 96);
      [0.5, 1, 2.5, 3.5].forEach(x => s.note(perc, b0 + x, DRUM.wood, 0.1, 50));
      if (bar % 4 === 0) { s.note(perc, b0, DRUM.crash, 1, 70); ct.slice(0, 3).forEach(m => s.note(brass, b0, m, 2, 86)); }
    }
    const A = 'r:8 0:1 2:1 3:1 4:1 ~5:3 4:1 3:2 2:2 ~3:3 2:.5 1:.5 0:4 2:1 3:1 4:2 ~5:2 6:1 5:1 4:2 3:2 2:1 3:1 ~0:6 r:2';
    const B = '~7:2 6:1 5:1 6:2 5:2 4:1 5:1 4:1 3:1 2:4 3:1 4:1 5:1 6:1 ~7:4 6:1 5:1 4:2 3:2 4:2 ~0:8';
    let b = 0; for (const p of [A, B, A, B]) b = s.melody(lead, b, R + 12, M, p, 96);
    return bars;
  },
  /** 世界首領：低音銅管、定音鼓、太鼓、低弦固定音型、尺八嘶吼；更沉更重 */
  boss(s) {
    const R = 50, M = 'yu', bars = 48;
    const str = s.track(GM.strings, 0, { vol: 88, rev: 90 });
    const cello = s.track(GM.cello, 1, { vol: 90, pan: 50, rev: 90 });
    const brass = s.track(GM.brass, 2, { vol: 92, pan: 60, rev: 100 });
    const horn = s.track(GM.horn, 3, { vol: 90, pan: 78, rev: 110 });
    const taiko = s.track(GM.taiko, 4, { vol: 110, rev: 80 });
    const timp = s.track(GM.timpani, 5, { vol: 100, rev: 90 });
    const xiao = s.track(GM.shakuhachi, 6, { vol: 96, pan: 70, rev: 110 });
    const perc = s.track(0, 9, { vol: 86, rev: 80 });
    const prog = [0, 0, 1, 0, 0, 0, 4, 3];
    for (let bar = 0; bar < bars; bar++) {
      const d = prog[bar % 8], b0 = bar * 4, ct = chordTones(R - 12, M, d);
      [0, 0, 1, 0, 2, 0, 1, 3].forEach((k, i) => s.note(cello, b0 + i * 0.5, ct[k] - 12, 0.45, i % 2 ? 66 : 86));
      ct.slice(0, 3).forEach(m => s.note(str, b0, m + 12, 4, 60 + (bar % 8 >= 6 ? 20 : 0)));
      [0, 1, 1.5, 2.5, 3].forEach((x, i) => s.note(taiko, b0 + x, i % 2 ? 45 : 41, 0.6, i === 0 ? 118 : 90));
      s.note(timp, b0, noteOf(R - 24, M, d), 1, 104); if (bar % 2) s.note(timp, b0 + 3.5, noteOf(R - 24, M, d), 0.5, 90);
      if (bar % 2 === 0) [0, 2].forEach(dd => s.note(brass, b0, noteOf(R - 12, M, d + dd), 3, 92));
      if (bar % 8 === 0) s.note(perc, b0, DRUM.cymRoll, 2, 80);
    }
    const A = 'r:16 ~0:4 1:2 0:2 ~2:3 1:1 0:4 r:2 ~3:2 2:2 1:2 ~0:8 r:8';
    const H = '0:2 0:1 1:1 2:4 1:2 0:2 -1:4 ~0:8 3:2 2:2 1:4 ~0:4 r:4 2:2 3:2 ~4:4 3:4 ~0:8';
    let b = 0; for (const p of [A, H]) b = s.melody(xiao, b, R + 12, M, p, 100);
    s.melody(horn, 96, R, M, H, 90);
    return bars;
  },
};
const META = { home: [66, 11], story: [60, 23], live: [96, 37], wild: [80, 41], combat: [138, 53], boss: [116, 67] };

/** 讀 WAV（16-bit 立體聲），將循環點之後嘅殘響摺返開頭，無縫循環 */
function foldLoop(wavPath, loopSec) {
  const buf = readFileSync(wavPath);
  let off = 12, fmt = null, dataOff = 0, dataLen = 0;
  while (off < buf.length - 8) {
    const id = buf.toString('ascii', off, off + 4), len = buf.readUInt32LE(off + 4);
    if (id === 'fmt ') fmt = { ch: buf.readUInt16LE(off + 10), sr: buf.readUInt32LE(off + 12), bits: buf.readUInt16LE(off + 22) };
    if (id === 'data') { dataOff = off + 8; dataLen = len; break; }
    off += 8 + len + (len % 2);
  }
  if (!fmt || fmt.bits !== 16) throw new Error('需要 16-bit WAV');
  const frames = Math.floor(Math.min(dataLen, buf.length - dataOff) / (2 * fmt.ch));
  const loop = Math.min(frames, Math.round(loopSec * fmt.sr)), n = loop * fmt.ch;
  const pcm = new Float32Array(n);
  for (let i = 0; i < n; i++) pcm[i] = buf.readInt16LE(dataOff + i * 2);
  for (let i = n; i < frames * fmt.ch; i++) pcm[i - n] += buf.readInt16LE(dataOff + i * 2);
  let peak = 1; for (const v of pcm) peak = Math.max(peak, Math.abs(v));
  const g = Math.min(1, 31000 / peak), o = Buffer.alloc(44 + n * 2);
  o.write('RIFF', 0); o.writeUInt32LE(36 + n * 2, 4); o.write('WAVEfmt ', 8); o.writeUInt32LE(16, 16); o.writeUInt16LE(1, 20); o.writeUInt16LE(fmt.ch, 22);
  o.writeUInt32LE(fmt.sr, 24); o.writeUInt32LE(fmt.sr * fmt.ch * 2, 28); o.writeUInt16LE(fmt.ch * 2, 32); o.writeUInt16LE(16, 34); o.write('data', 36); o.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) o.writeInt16LE(Math.round(pcm[i] * g), 44 + i * 2);
  writeFileSync(wavPath, o);
}

for (const [name, compose] of Object.entries(SONGS)) {
  if (only.length && !only.includes(name)) continue;
  const [bpm, seed] = META[name], s = new Song(bpm, seed), bars = compose(s);
  const mid = join(out, `${name}.mid`), wav = join(out, `${name}.wav`), mp3 = join(out, `${name}.mp3`);
  writeFileSync(mid, s.toMidi());
  execFileSync('fluidsynth', ['-ni', '-q', '-F', wav, '-T', 'wav', '-O', 's16', '-r', '44100', '-g', '0.7',
    '-o', 'synth.reverb.active=1', '-o', 'synth.reverb.room-size=0.82', '-o', 'synth.reverb.damp=0.35', '-o', 'synth.reverb.level=0.75', '-o', 'synth.reverb.width=0.9',
    '-o', 'synth.chorus.active=0', SF2, mid], { stdio: 'pipe' });
  foldLoop(wav, bars * 4 * 60 / bpm);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', wav, '-af', 'highpass=f=35,loudnorm=I=-17:TP=-1.5:LRA=11', '-ar', '44100', '-b:a', '160k', mp3]);
  rmSync(wav); rmSync(mid);
  console.log(`${name}: ${(bars * 4 * 60 / bpm).toFixed(0)} 秒 → ${mp3}`);
}
