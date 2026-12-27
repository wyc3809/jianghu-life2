import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { BreakthroughResult } from '@core/life/cultivation';
import { hpView } from '@core/life/hpView';
import type { RewardStat } from '../../fx/highlight/types';
import { useLifeStore } from '../../store/lifeStore';
import { useSkipJsAnimation } from '../../hooks/useStillMode';
import { inkArtUrl, sealUrlForText } from '../../ui/inkAssets';
import { motionReduced } from '../../ui/inkMotion';
import { sweepResults } from '../../ui/resultSweep';
import { playInkBreakthrough } from '../../audio/inkAudio';
import { InkModal } from './InkModal';
import styles from './InkBreakthroughModal.module.css';

type Props = {
  result: BreakthroughResult;
  stats?: RewardStat[];
  onClose: () => void;
};

const icons: Record<string, string> = {
  武學: 'book', 氣血上限: 'blood', 內力上限: 'qi', 修為: 'censer', 氣血: 'blood', 內力: 'qi',
};

function MountainScene({ success }: { success: boolean }) {
  return <div className={styles.scene} aria-hidden>
    <img className={styles.painting} alt="" draggable={false} fetchPriority="high"
      src={inkArtUrl('art/breakthrough/' + (success ? 'rise' : 'fall') + '.webp')} />
    <div className={styles.current} />
    {success && <div className={styles.sunlight} />}
    <div className={styles.fog} />
    <div className={styles.fog} />
    {Array.from({ length: 9 }, (_, i) => (
      <i key={i} className={styles.fleck} style={{
        '--i': i, '--dx': ((i * 5) % 9 - 4) * 10 + 'cqi', '--dy': (i % 4 * 9 + 19) + 'cqi',
      } as CSSProperties} />
    ))}
  </div>;
}

export function InkBreakthroughModal({ result, stats, onClose }: Props) {
  const still = useSkipJsAnimation();
  const character = useLifeStore(s => s.state?.character);
  const list = useRef<HTMLUListElement>(null);
  const ok = result.success;
  const seal = sealUrlForText(ok ? '破' : '危');
  const [realm, stage] = (result.newTierName ?? result.oldTierName).split('・');
  const title = ok ? realm! : '未能破關';
  const rows: [string, number][] = [];
  if (ok) {
    for (const stat of stats ?? []) rows.push([stat.label.replace(/上限$/, ''), stat.to - stat.from]);
  } else {
    if (result.setback) rows.push(['修為', -result.setback]);
    if (result.hpLoss != null) rows.push(['氣血', -hpView(result.hpLoss, character)]);
    if (result.qiLoss != null) rows.push(['內力', -hpView(result.qiLoss, character)]);
  }

  useEffect(() => { playInkBreakthrough(ok); }, [ok]);
  useLayoutEffect(() => {
    if (still || motionReduced() || document.hidden || !list.current) return;
    return sweepResults(list.current);
  }, [result, still]);

  return createPortal(
    <InkModal onDismiss={onClose} onClick={onClose} className={styles.root}
      aria-label={ok ? '突破關口：' + result.newTierName : '突破未成，修為受損'}>
      <div className={styles.stage} data-outcome={ok ? 'rise' : 'fall'} data-minor={result.minor || undefined} data-still={still || undefined}>
        <div className={styles.plate}>
          <MountainScene success={ok} />
          <div className={styles.title}>
            <span className={styles.kicker}>{ok ? result.minor ? '內息精進' : '境界突破' : '內息逆行'}</span>
            <strong>{Array.from(title, (ch, i) => (
              <span key={i} style={{ animationDelay: (130 + i * 95) + 'ms' }}>{ch}</span>
            ))}</strong>
            {seal && <img className={styles.seal} src={seal} alt="" draggable={false} />}
          </div>
        </div>
        <section className={styles.body}>
          <h2>{ok ? stage ? '晉入' + stage : '原境・' + result.oldTierName : result.oldTierName}</h2>
          <ul ref={list} className={styles.changes}>
            {rows.map(([label, amount]) => {
              const value = (amount < 0 ? '−' : '＋') + Math.abs(amount).toLocaleString('zh-Hant');
              return <li key={label}>
                <span><img src={inkArtUrl('art/icons/ui-' + icons[label] + '-64.webp')} alt="" />{label}</span>
                <b><span>{value}</span><span data-roll={value} aria-hidden>{value}</span></b>
              </li>;
            })}
          </ul>
          {ok ? <>
            {!!result.reserveReleased && <p>儲備修為轉入　＋{Math.floor(result.reserveReleased).toLocaleString('zh-Hant')}</p>}
            {!!result.jadeGain && <p className={styles.reward}><img src={inkArtUrl('art/icons/ui-jade-64.webp')} alt="" />
              首破獎勵　免費玉石 ＋{result.jadeGain.toLocaleString('zh-Hant')}</p>}
          </> : <>
            <p>修為儲滿後，可再試一次。</p>
            {result.chance != null && <p className={styles.note}>本次成功率約 {Math.round(result.chance * 100)}% · 根骨、悟性越高越易</p>}
          </>}
        </section>
        <button type="button" className={styles.ack}>{ok ? '繼續' : '返回'}</button>
      </div>
    </InkModal>, document.body,
  );
}
