import './rank-tags.css';

export function InkRankTag({level, label}: {level: number; label: string}) {
  return <small className="ink-rank-tag" data-tone={level >= 3 ? 'red' : level >= 2 ? 'gold' : level >= 1 ? 'jade' : 'plain'}>{label}</small>;
}

export function InkRankSeal({position}: {position: number}) {
  return <span className="ink-board-pos" aria-label={`榜上第${position}名`}>{['一','二','三'][position-1] ?? position}</span>;
}
