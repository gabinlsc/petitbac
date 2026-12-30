import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CATEGORIES,
  LIMITS,
  STOP_COUNTDOWN_SECONDS,
  answerStatus,
  type RoomView,
} from '@petitbac/shared';
import { Check } from '../components/Icons';
import { RoundHeader } from '../components/RoundHeader';
import { useClient } from '../net/context';
import ui from '../styles/ui.module.css';
import styles from './game.module.css';

const LABELS = new Map(CATEGORIES.map((c) => [c.id, c.label]));

export function Play({ view }: { view: RoomView }) {
  const client = useClient();
  const letter = view.letter ?? '';
  const cats = view.settings.categories;
  // Local copy: typing never waits for the network. The server copy only matters after a reload.
  const [answers, setAnswers] = useState<Record<string, string>>(() => ({ ...view.myAnswers }));
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(answers);
  latest.current = answers;

  const flush = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    client.setAnswers(latest.current);
  };
  const change = (id: string, text: string) => {
    setAnswers((a) => ({ ...a, [id]: text }));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, 300);
  };
  useEffect(() => {
    inputs.current[cats[0] ?? '']?.focus();
    return () => {
      // leaving the screen (end of the round) must never lose the last keystrokes
      if (timer.current) client.setAnswers(latest.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const states = useMemo(
    () => Object.fromEntries(cats.map((c) => [c, answerStatus(answers[c] ?? '', letter)])),
    [answers, cats, letter],
  );
  const complete = cats.every((c) => states[c] === 'ok');
  const stopper = view.players.find((p) => p.id === view.stopBy);
  const bacByMe = view.stopBy === view.me;

  const done = cats.filter((c) => states[c] === 'ok').length;

  return (
    <main className={styles.page}>
      <div className={styles.paper}>
        <RoundHeader
          view={view}
          label={
            stopper
              ? `${bacByMe ? 'Tu as' : `${stopper.name} a`} crié Bac !`
              : `Un mot en ${letter} par ligne`
          }
          total={stopper ? STOP_COUNTDOWN_SECONDS : view.settings.roundSeconds}
        />
        <p className={styles.sr} role="alert">
          {stopper && !bacByMe ? `${stopper.name} a crié Bac ! Termine vite.` : ''}
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          {cats.map((id, i) => {
            const status = states[id];
            return (
              <div key={id} className={styles.line}>
                <label htmlFor={`f-${id}`} className={styles.inMargin}>
                  {LABELS.get(id) ?? id}
                </label>
                <div className={`${styles.write} ${ui.ruled}`}>
                  <input
                    id={`f-${id}`}
                    ref={(el) => {
                      inputs.current[id] = el;
                    }}
                    className={`${ui.input} ${status === 'wrong_letter' ? styles.struck : ''}`}
                    value={answers[id] ?? ''}
                    maxLength={LIMITS.answerMaxLength}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    aria-describedby={`s-${id}`}
                    enterKeyHint={i === cats.length - 1 ? 'done' : 'next'}
                    onChange={(e) => change(id, e.target.value)}
                    onBlur={flush}
                    onKeyDown={(e) => {
                      if (e.key !== 'Enter') return;
                      e.preventDefault();
                      const next = cats[i + 1];
                      if (next) inputs.current[next]?.focus();
                      else (e.target as HTMLInputElement).blur();
                    }}
                  />
                  <span id={`s-${id}`} className={styles.mark}>
                    {status === 'ok' ? (
                      <span className={styles.good}>
                        <Check />
                        <span className={styles.sr}>Bonne lettre</span>
                      </span>
                    ) : status === 'wrong_letter' ? (
                      <span className={styles.bad}>pas en {letter}</span>
                    ) : null}
                  </span>
                </div>
              </div>
            );
          })}
        </form>

        <div className={styles.action}>
          <p className={styles.waiting}>
            {done} sur {cats.length} {done > 1 ? 'remplies' : 'remplie'}
          </p>
          <button
            type="button"
            className={`${ui.button} ${styles.bac}`}
            disabled={!complete || view.stopBy !== null}
            onClick={() => {
              flush();
              void client.bac();
            }}
          >
            {view.stopBy ? 'Bac déjà crié' : 'Bac !'}
          </button>
        </div>
      </div>
    </main>
  );
}
