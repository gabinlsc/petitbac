import type { ReactNode } from 'react';
import styles from '../screens/game.module.css';
import { Pencils } from './Icons';

/** Haut du bureau : la rainure à crayons, le logo de glsc.fr et une action (retour ou quitter). */
export function TopBar({ children }: { children: ReactNode }) {
  return (
    <>
      <div className={styles.groove} aria-hidden="true">
        <Pencils className={styles.pencils} />
      </div>
      <nav className={styles.topbar} aria-label="Navigation">
        {children}
      </nav>
    </>
  );
}
