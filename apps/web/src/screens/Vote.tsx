import { VOTE_SECONDS, type RevealEntry, type RoomView } from '@petitbac/shared';
import { ReadyBar } from '../components/ReadyBar';
import { RoundHeader } from '../components/RoundHeader';
import { useClient } from '../net/context';
import ui from '../styles/ui.module.css';
import styles from './game.module.css';

export function Vote({ view }: { view: RoomView }) {
  const client = useClient();
  const names = new Map(view.players.map((p) => [p.id, p.name]));

  const entryRow = (categoryId: string, e: RevealEntry) => {
    const own = e.playerId === view.me;
    const reviewable = e.status === 'review';
    const refused = reviewable && e.eligible > 0 && e.rejects * 2 > e.eligible;
    const name = own ? 'Toi' : (names.get(e.playerId) ?? '?');
    return (
      <li key={e.playerId} className={`${styles.entry} ${ui.ruled}`}>
        <span className={styles.who}>{name}</span>
        <span
          className={`${styles.answer} ${refused || e.status === 'wrong_letter' ? styles.struck : ''}`}
        >
          {e.status === 'empty' ? '' : e.answer}
        </span>
        <span className={styles.mark}>
          {e.status === 'empty' ? <span className={styles.note}>rien</span> : null}
          {e.status === 'wrong_letter' ? <span className={styles.bad}>mauvaise lettre</span> : null}
          {reviewable && e.rejects > 0 ? (
            <span className={styles.bad}>
              {e.rejects} refus sur {e.eligible}
            </span>
          ) : null}
          {reviewable && !own ? (
            <button
              type="button"
              className={styles.refuse}
              aria-pressed={e.mine}
              aria-label={`Refuser « ${e.answer} » de ${name}`}
              onClick={() => void client.vote(categoryId, e.playerId, !e.mine)}
            >
              {e.mine ? 'Refusé' : 'Refuser'}
            </button>
          ) : null}
        </span>
      </li>
    );
  };

  return (
    <main className={styles.page}>
      <div className={styles.paper}>
        <RoundHeader view={view} label="Refuse les mots douteux" total={VOTE_SECONDS} />
        {(view.reveal ?? []).map((c) => (
          <section key={c.id} className={styles.line}>
            <h2 className={styles.inMargin}>{c.label}</h2>
            <ul className={styles.entries}>{c.entries.map((e) => entryRow(c.id, e))}</ul>
          </section>
        ))}
        <ReadyBar view={view} label="J’ai tout relu" />
      </div>
    </main>
  );
}
