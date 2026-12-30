import type { RoomView } from '@petitbac/shared';
import { Cat } from '../components/Icons';
import { TopBar } from '../components/TopBar';
import { useClient } from '../net/context';
import ui from '../styles/ui.module.css';
import styles from './game.module.css';

export function GameOver({ view }: { view: RoomView }) {
  const client = useClient();
  const isHost = view.hostId === view.me;
  const byId = new Map(view.players.map((p) => [p.id, p]));
  const order = (view.ranking ?? [])
    .map((id) => byId.get(id))
    .filter((p): p is NonNullable<typeof p> => !!p);
  let rank = 0;
  let previous = Number.NaN;
  const rows = order.map((p, i) => {
    if (p.score !== previous) rank = i + 1;
    previous = p.score;
    return { p, rank };
  });
  const winners = rows.filter((r) => r.rank === 1).map((r) => r.p.name);

  const best = rows[0]?.p.score ?? 0;

  return (
    <main className={styles.page}>
      <TopBar>
        <button type="button" className={styles.back} onClick={() => void client.leave()}>
          <img src="/favicon.svg?v=2" alt="" width="36" height="36" />
          Quitter le salon
        </button>
      </TopBar>

      <div className={styles.paper}>
        <section className={styles.award}>
          <Cat awake className={styles.awardCat} />
          <div>
            <h1 className={styles.awardTitle}>Bon point</h1>
            <p>décerné à</p>
            <p className={styles.awardName}>{winners.join(' et ')}</p>
            <p>
              {winners.length > 1 ? 'ex æquo avec' : 'pour ses'} {best} points
            </p>
          </div>
        </section>

        <section className={styles.line}>
          <h2 className={styles.inMargin}>Classement</h2>
          <ol className={styles.entries}>
            {rows.map(({ p, rank: r }) => (
              <li key={p.id} className={`${styles.standing} ${ui.ruled}`}>
                <span className={styles.rank}>{r === 1 ? '1er' : `${r}e`}</span>
                <span className={styles.answer}>{p.name}</span>
                <span className={styles.score}>{p.score}</span>
              </li>
            ))}
          </ol>
        </section>

        <div className={styles.action}>
          <p className={styles.waiting}>
            {isHost ? 'Avec les mêmes joueurs :' : 'L’hôte peut relancer une partie.'}
          </p>
          {isHost ? (
            <button
              type="button"
              className={`${ui.button} ${ui.primary}`}
              onClick={() => void client.again()}
            >
              Rejouer
            </button>
          ) : null}
        </div>
      </div>
    </main>
  );
}
