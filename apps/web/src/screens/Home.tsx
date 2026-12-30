import { useEffect, useRef, useState } from 'react';
import {
  LIMITS,
  POINTS_SHARED,
  POINTS_UNIQUE,
  STOP_COUNTDOWN_SECONDS,
  normalizeRoomCode,
  roomCodeSchema,
} from '@petitbac/shared';
import { Cat } from '../components/Icons';
import { InstallButton } from '../components/InstallButton';
import { TopBar } from '../components/TopBar';
import { fetchProfile, PROFILE_PAGE, type Profile } from '../lib/profile';
import { useClient } from '../net/context';
import { useApp } from '../store/store';
import ui from '../styles/ui.module.css';
import styles from './game.module.css';

function initialCode(): string {
  const param = new URLSearchParams(window.location.search).get('room');
  return param ? normalizeRoomCode(param) : '';
}
const isCode = (code: string): boolean => roomCodeSchema.safeParse(normalizeRoomCode(code)).success;

export function Home() {
  const client = useClient();
  const saved = useApp((s) => s.name);
  const [name, setName] = useState(saved);
  const [code, setCode] = useState(initialCode);
  // Arrivé par un lien d'invitation : rejoindre passe devant.
  const [invited] = useState(() => isCode(code));
  const [profile, setProfile] = useState<Profile | null>(null);
  const [busy, setBusy] = useState(false);
  const [missing, setMissing] = useState<'name' | 'code' | null>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const codeInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchProfile().then((p) => {
      if (cancelled || !p) return;
      setProfile(p);
      setName(p.name);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const trimmed = name.trim();

  const run = async (action: () => Promise<boolean>) => {
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  };
  const create = () => {
    if (!trimmed) {
      setMissing('name');
      return nameInput.current?.focus();
    }
    void run(() => client.create(trimmed));
  };
  const join = () => {
    if (!isCode(code)) {
      setMissing('code');
      return codeInput.current?.focus();
    }
    if (!trimmed) {
      setMissing('name');
      return nameInput.current?.focus();
    }
    void run(() => client.join(normalizeRoomCode(code), trimmed));
  };

  return (
    <main className={styles.page}>
      <TopBar>
        <a className={styles.back} href="https://games.glsc.fr">
          <img src="/favicon.svg?v=2" alt="" width="36" height="36" />
          Salle de jeux
        </a>
      </TopBar>

      <div className={styles.desk}>
        <section className={styles.cover}>
          <Cat className={styles.cat} />
          <form
            className={styles.sticker}
            onSubmit={(e) => {
              e.preventDefault();
              if (invited) join();
              else create();
            }}
          >
            <h1 className={styles.title}>Petit Bac</h1>
            <p>Une lettre, des catégories, un chrono. De 2 à {LIMITS.maxPlayers} joueurs.</p>
            <div className={styles.nameLine}>
              <label htmlFor="pseudo">Nom</label>
              <input
                id="pseudo"
                ref={nameInput}
                className={`${ui.input} ${ui.ruled}`}
                value={name}
                maxLength={LIMITS.playerNameMaxLength}
                autoComplete="nickname"
                readOnly={profile !== null}
                aria-invalid={missing === 'name'}
                aria-describedby="pseudo-aide"
                onChange={(e) => {
                  setName(e.target.value);
                  setMissing(null);
                }}
              />
            </div>
            <p id="pseudo-aide" className={styles.help} aria-live="polite">
              {missing === 'name' ? (
                <strong className={styles.bad}>Écris d’abord ton pseudo sur l’étiquette.</strong>
              ) : profile ? (
                <>
                  Tu joues avec ton profil. <a href={PROFILE_PAGE}>Mon profil</a>
                </>
              ) : (
                <>
                  N’importe quel pseudo. <a href={PROFILE_PAGE}>Réserver le mien</a>
                </>
              )}
            </p>
            <button type="submit" className={`${ui.button} ${ui.primary}`} disabled={busy}>
              {invited ? `Rejoindre ${normalizeRoomCode(code)}` : 'Créer une partie'}
            </button>
            {invited ? (
              <button type="button" className={ui.button} disabled={busy} onClick={create}>
                Créer une autre partie
              </button>
            ) : null}
          </form>
        </section>

        <section className={styles.sheet}>
          {invited ? null : (
            <form
              className={styles.stack}
              onSubmit={(e) => {
                e.preventDefault();
                join();
              }}
            >
              <h2 className={styles.h2}>Rejoindre des amis</h2>
              <div className={styles.joinLine}>
                <label htmlFor="code">Code</label>
                <input
                  id="code"
                  ref={codeInput}
                  className={`${ui.input} ${ui.ruled}`}
                  value={code}
                  placeholder="PB-XXXX"
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={missing === 'code'}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setMissing(null);
                  }}
                />
                <button type="submit" className={ui.button} disabled={busy}>
                  Rejoindre
                </button>
              </div>
              {missing === 'code' ? (
                <p className={styles.bad} role="alert">
                  <strong>Le code ressemble à PB-XXXX.</strong>
                </p>
              ) : null}
            </form>
          )}
          <div className={styles.stack}>
            <h2 className={styles.h2}>La règle</h2>
            <ol className={styles.rules}>
              <li>Une lettre sort : trouve un mot pour chaque catégorie.</li>
              <li>
                Tout est rempli ? Crie «&nbsp;Bac&nbsp;!&nbsp;». Les autres n’ont plus que{' '}
                {STOP_COUNTDOWN_SECONDS} secondes.
              </li>
              <li>
                {POINTS_UNIQUE} points si personne d’autre n’a ton mot, {POINTS_SHARED} sinon.
              </li>
            </ol>
          </div>
          <InstallButton />
        </section>
      </div>
    </main>
  );
}
