import type { RoomView } from '@petitbac/shared';
import { useClient } from '../net/context';
import ui from '../styles/ui.module.css';
import styles from '../screens/game.module.css';

/** Barre du bas : mon bouton « prêt » et les prénoms de ceux qu'on attend. */
export function ReadyBar({ view, label }: { view: RoomView; label: string }) {
  const client = useClient();
  const ready = view.players.find((p) => p.id === view.me)?.ready ?? false;
  const waiting = view.players.filter((p) => p.connected && !p.ready && p.id !== view.me);
  return (
    <div className={styles.action}>
      <p className={styles.waiting} role="status">
        {waiting.length === 0
          ? 'Tout le monde t’attend.'
          : waiting.length > 2
            ? `On attend encore ${waiting.length} joueurs.`
            : `On attend ${waiting.map((p) => p.name).join(' et ')}.`}
      </p>
      <button
        type="button"
        className={`${ui.button} ${ready ? '' : ui.primary}`}
        aria-pressed={ready}
        onClick={() => void client.ready(!ready)}
      >
        {ready ? 'Attendez-moi' : label}
      </button>
    </div>
  );
}
