import { RESULTS_SECONDS, type RevealEntry, type RoomView } from '@petitbac/shared';
import { ReadyBar } from '../components/ReadyBar';
import { RoundHeader } from '../components/RoundHeader';
import ui from '../styles/ui.module.css';
import styles from './game.module.css';

const comment = (e: RevealEntry): string => {
  if (e.status === 'rejected') return 'refusé';
  if (e.status === 'wrong_letter') return 'mauvaise lettre';
  if (e.status === 'valid') return e.shared ? 'en double' : 'le seul !';
  return 'rien';
};

export function Results({ view }: { view: RoomView }) {
  const names = new Map(view.players.map((p) => [p.id, p.name]));
  const last = view.round >= view.settings.rounds;
  const gained = new Map<string, number>();
  for (const c of view.reveal ?? []) {
    for (const e of c.entries)
      gained.set(e.playerId, (gained.get(e.playerId) ?? 0) + (e.points ?? 0));
  }

  return (
    <main className={styles.page}>
      <div className={styles.paper}>
        <RoundHeader
          view={view}
          label={last ? 'La dernière correction' : 'La correction'}
          total={RESULTS_SECONDS}
        />

        <section className={styles.line}>
          <h2 className={styles.inMargin}>Classement</h2>
          <ol className={styles.entries}>
            {[...view.players]
              .sort((a, b) => b.score - a.score)
              .map((p) => (
                <li key={p.id} className={`${styles.standing} ${ui.ruled}`}>
                  <span className={styles.answer}>{p.name}</span>
                  <span className={styles.points}>+{gained.get(p.id) ?? 0}</span>
                  <span className={styles.score}>{p.score}</span>
                </li>
              ))}
          </ol>
        </section>

        {(view.reveal ?? []).map((c) => (
          <section key={c.id} className={styles.line}>
            <h2 className={styles.inMargin}>{c.label}</h2>
            <ul className={styles.entries}>
              {c.entries.map((e) => (
                <li key={e.playerId} className={`${styles.entry} ${ui.ruled}`}>
                  <span className={styles.who}>
                    {e.playerId === view.me ? 'Toi' : (names.get(e.playerId) ?? '?')}
                  </span>
                  <span
                    className={`${styles.answer} ${e.status === 'valid' || e.status === 'empty' ? '' : styles.struck}`}
                  >
                    {e.status === 'empty' ? '' : e.answer}
                  </span>
                  <span className={styles.mark}>
                    <span className={styles.note}>{comment(e)}</span>
                    <span className={styles.points}>{e.points ?? 0}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <ReadyBar view={view} label={last ? 'Voir le résultat' : 'Manche suivante'} />
      </div>
    </main>
  );
}
