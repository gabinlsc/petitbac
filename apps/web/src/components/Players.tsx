import type { PlayerView } from '@petitbac/shared';
import styles from '../screens/game.module.css';
import { Check, Cross } from './Icons';

/** Gommettes : une couleur par place à la table (8 joueurs au plus). */
const COLORS = [
  '#f0b429',
  '#8fd0a5',
  '#9dbdf0',
  '#ee9c86',
  '#c2b1ea',
  '#8fd0d0',
  '#ffe08a',
  '#e6adc9',
];

interface Props {
  readonly players: readonly PlayerView[];
  readonly me: string;
  /** Host-only: kick buttons. */
  readonly onKick?: ((playerId: string) => void) | undefined;
}

export function Players({ players, me, onKick }: Props) {
  return (
    <ul>
      {players.map((p, i) => (
        <li key={p.id} className={`${styles.player} ${p.connected ? '' : styles.away}`}>
          <span
            className={styles.dot}
            style={{ background: COLORS[i % COLORS.length] }}
            aria-hidden="true"
          >
            {p.name.slice(0, 1).toUpperCase()}
          </span>
          <span className={styles.pname}>{p.name}</span>
          <span className={styles.note}>
            {p.profile ? (
              <span className={styles.good} title="Profil glsc.fr">
                <Check />
                <span className={styles.sr}>Profil glsc.fr</span>
              </span>
            ) : null}
            {[p.id === me ? 'toi' : '', p.isHost ? 'hôte' : '', p.connected ? '' : 'déconnecté']
              .filter(Boolean)
              .join(', ')}
          </span>
          {onKick && p.id !== me ? (
            <button
              type="button"
              className={styles.kick}
              onClick={() => onKick(p.id)}
              aria-label={`Retirer ${p.name}`}
              title={`Retirer ${p.name}`}
            >
              <Cross />
            </button>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
