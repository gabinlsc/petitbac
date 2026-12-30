import { useState } from 'react';
import {
  CATEGORIES,
  DEFAULT_CATEGORY_IDS,
  LIMITS,
  ROUND_SECONDS_CHOICES,
  type RoomView,
} from '@petitbac/shared';
import { Check } from '../components/Icons';
import { Players } from '../components/Players';
import { TopBar } from '../components/TopBar';
import { useClient } from '../net/context';
import { toast } from '../store/store';
import ui from '../styles/ui.module.css';
import styles from './game.module.css';

const ROUNDS = [3, 5, 7, 10];

export function Lobby({ view }: { view: RoomView }) {
  const client = useClient();
  const isHost = view.hostId === view.me;
  const { settings } = view;
  const connected = view.players.filter((p) => p.connected).length;
  const link = `${window.location.origin}/?room=${view.code}`;
  const [shared, setShared] = useState(false);

  const share = async () => {
    try {
      if (navigator.share)
        await navigator.share({
          title: 'Petit Bac',
          text: `Rejoins ma partie de Petit Bac : ${view.code}`,
          url: link,
        });
      else {
        await navigator.clipboard.writeText(link);
        setShared(true);
        setTimeout(() => setShared(false), 1500);
      }
    } catch {
      toast('Copie impossible : donne le code à voix haute.', 'error');
    }
  };

  const toggle = (id: string) => {
    const has = settings.categories.includes(id);
    const next = has ? settings.categories.filter((c) => c !== id) : [...settings.categories, id];
    if (next.length < LIMITS.minCategories)
      return toast(`Garde au moins ${LIMITS.minCategories} catégories.`, 'error');
    if (next.length > LIMITS.maxCategories)
      return toast(`${LIMITS.maxCategories} catégories au maximum.`, 'error');
    void client.updateSettings({ categories: next });
  };

  const shuffle = () => {
    const pool = CATEGORIES.map((c) => c.id).sort(() => Math.random() - 0.5);
    void client.updateSettings({ categories: pool.slice(0, settings.categories.length) });
  };

  const choice = (
    label: string,
    values: readonly number[],
    current: number,
    set: (n: number) => void,
    unit = '',
  ) => (
    <div className={`${styles.setting} ${isHost ? '' : styles.fixed}`}>
      <span className={ui.label}>{label}</span>
      {isHost ? (
        <div className={ui.segmented} role="group" aria-label={label}>
          {values.map((n) => (
            <button
              key={n}
              type="button"
              className={`${ui.segment} ${current === n ? ui.segmentActive : ''}`}
              aria-pressed={current === n}
              onClick={() => set(n)}
            >
              {n}
              {unit}
            </button>
          ))}
        </div>
      ) : (
        <span>
          {current}
          {unit}
        </span>
      )}
    </div>
  );

  return (
    <main className={styles.page}>
      <TopBar>
        <button type="button" className={styles.back} onClick={() => void client.leave()}>
          <img src="/favicon.svg?v=2" alt="" width="36" height="36" />
          Quitter le salon
        </button>
      </TopBar>

      <div className={styles.paper}>
        <section className={styles.part}>
          <h1 className={styles.partTitle}>Le salon</h1>
          <div className={styles.invite}>
            <span className={styles.code}>{view.code}</span>
            <button
              type="button"
              className={`${ui.button} ${isHost && connected >= LIMITS.minPlayers ? '' : ui.primary}`}
              onClick={() => void share()}
            >
              {shared ? 'Lien copié' : 'Inviter des amis'}
            </button>
          </div>
        </section>

        <section className={styles.part}>
          <h2 className={styles.partTitle}>
            Joueurs
            <span className={styles.note}>
              {connected} sur {LIMITS.maxPlayers}
            </span>
          </h2>
          <Players
            players={view.players}
            me={view.me}
            onKick={isHost ? (id) => void client.kick(id) : undefined}
          />
        </section>

        <section className={styles.part}>
          <h2 className={styles.partTitle}>
            Réglages
            {isHost ? null : <span className={styles.note}>choisis par l’hôte</span>}
          </h2>
          <div className={styles.stack}>
            {choice(
              'Manches',
              ROUNDS,
              settings.rounds,
              (n) => void client.updateSettings({ rounds: n }),
            )}
            {choice(
              'Temps par manche',
              ROUND_SECONDS_CHOICES,
              settings.roundSeconds,
              (n) =>
                void client.updateSettings({
                  roundSeconds: n as RoomView['settings']['roundSeconds'],
                }),
              ' s',
            )}
          </div>
        </section>

        <section className={styles.part}>
          <h2 className={styles.partTitle}>
            Catégories
            <span className={styles.note}>
              {settings.categories.length} choisies
              {isHost ? `, ${LIMITS.maxCategories} au plus` : ''}
            </span>
          </h2>
          <div className={styles.stack}>
            <ul className={styles.boxes}>
              {CATEGORIES.filter((c) => isHost || settings.categories.includes(c.id)).map((c) => (
                <li key={c.id}>
                  {isHost ? (
                    <button
                      type="button"
                      className={styles.box}
                      aria-pressed={settings.categories.includes(c.id)}
                      onClick={() => toggle(c.id)}
                    >
                      <span className={styles.tick} aria-hidden="true">
                        {settings.categories.includes(c.id) ? <Check /> : null}
                      </span>
                      {c.label}
                    </button>
                  ) : (
                    <span className={styles.box}>{c.label}</span>
                  )}
                </li>
              ))}
            </ul>
            {isHost ? (
              <div className={styles.row}>
                <button type="button" className={ui.button} onClick={shuffle}>
                  Tirer au hasard
                </button>
                <button
                  type="button"
                  className={ui.button}
                  onClick={() =>
                    void client.updateSettings({ categories: [...DEFAULT_CATEGORY_IDS] })
                  }
                >
                  Remettre les {DEFAULT_CATEGORY_IDS.length} de départ
                </button>
              </div>
            ) : null}
          </div>
        </section>

        <div className={styles.action}>
          <p className={styles.waiting} role="status">
            {connected < LIMITS.minPlayers
              ? 'Il faut être au moins deux.'
              : isHost
                ? 'Tout le monde est là ?'
                : 'L’hôte va lancer la partie.'}
          </p>
          {isHost ? (
            <button
              type="button"
              className={`${ui.button} ${ui.primary}`}
              disabled={connected < LIMITS.minPlayers}
              onClick={() => void client.start()}
            >
              Lancer la partie
            </button>
          ) : null}
        </div>
      </div>
    </main>
  );
}
