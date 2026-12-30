import type { RoomView } from '@petitbac/shared';
import { useCountdown } from '../lib/useCountdown';
import styles from '../screens/game.module.css';

/** L'ardoise avec la lettre, le compteur de manches et le temps : une règle graduée qui raccourcit. */
export function RoundHeader({
  view,
  label,
  total,
}: {
  view: RoomView;
  label: string;
  total?: number;
}) {
  const left = useCountdown(view.deadline);
  const urgent = left > 0 && left <= 10;
  return (
    <header className={styles.round}>
      <div className={styles.roundHead}>
        <div className={styles.letter} role="img" aria-label={`Lettre ${view.letter ?? ''}`}>
          {view.letter}
        </div>
        <div>
          <p className={styles.note}>
            Manche {view.round} sur {view.settings.rounds}
          </p>
          <h1 className={styles.roundTitle}>{label}</h1>
        </div>
        <div
          className={`${styles.timer} ${urgent ? styles.urgent : ''}`}
          role="timer"
          aria-live="off"
        >
          {left}
          <span className={styles.unit}>s</span>
        </div>
      </div>
      {total ? (
        <div className={styles.ruler} aria-hidden="true">
          <div
            className={`${styles.rulerFill} ${urgent ? styles.urgent : ''}`}
            style={{ width: `${Math.min(100, (left / total) * 100)}%` }}
          />
        </div>
      ) : null}
    </header>
  );
}
