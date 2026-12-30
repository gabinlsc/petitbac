/** Petits dessins du cahier. Tous décoratifs : le sens est toujours écrit à côté. */

export function Check() {
  return (
    <svg viewBox="0 0 24 24" width="1.1em" height="1.1em" aria-hidden="true">
      <path fill="none" stroke="currentColor" strokeWidth="3" d="m4 13 5 5L20 6" />
    </svg>
  );
}

export function Cross() {
  return (
    <svg viewBox="0 0 24 24" width="1.1em" height="1.1em" aria-hidden="true">
      <path fill="none" stroke="currentColor" strokeWidth="3" d="m5 5 14 14M19 5 5 19" />
    </svg>
  );
}

/** Le chat du quartier : endormi sur le cahier, bien réveillé pour la remise du bon point. */
export function Cat({
  awake = false,
  className,
}: {
  awake?: boolean;
  className?: string | undefined;
}) {
  return (
    <svg className={className} viewBox="-250 -450 420 452" aria-hidden="true">
      <path
        d="M-90-30C-190-20-240-120-190-190"
        fill="none"
        stroke="#111"
        strokeWidth="34"
        strokeLinecap="round"
      />
      <path
        fill="#111"
        d="M-120 0C-140-150-90-250 0-250C90-250 140-150 120 0ZM-104-320L-96-436L-34-382ZM104-320L96-436L34-382Z"
      />
      <ellipse cy="-296" rx="116" ry="98" fill="#111" />
      {awake ? (
        <>
          <circle cx="-48" cy="-298" r="32" fill="#FFD84D" />
          <circle cx="48" cy="-298" r="32" fill="#FFD84D" />
          <ellipse cx="-48" cy="-298" rx="9" ry="25" fill="#111" />
          <ellipse cx="48" cy="-298" rx="9" ry="25" fill="#111" />
        </>
      ) : (
        <path
          fill="none"
          stroke="#FFD84D"
          strokeWidth="12"
          strokeLinecap="round"
          d="M-76-296q28 22 56 0M20-296q28 22 56 0"
        />
      )}
    </svg>
  );
}

/** Crayon et stylo rouge dans la rainure du bureau. */
export function Pencils({ className }: { className?: string | undefined }) {
  return (
    <svg className={className} viewBox="0 0 460 26" aria-hidden="true">
      <path fill="#F0B429" d="M34 7h170v12H34z" />
      <path fill="#D99A12" d="M34 15h170v4H34z" />
      <path fill="#E58A72" d="M14 7h12v12H14z" />
      <path fill="#B9C6D6" d="M26 7h8v12h-8z" />
      <path fill="#FFE6A8" d="m204 7 24 6-24 6z" />
      <path fill="#16213F" d="m220 11 8 2-8 2z" />
      <path fill="#B32D1A" d="M290 7h112v12H290z" />
      <path fill="#FFF" d="M270 7h20v12h-20z" />
      <path fill="#8E3A27" d="M402 7h34v12h-34zM330 3h50v4h-50z" />
      <path fill="#B9C6D6" d="m270 9-14 4 14 4z" />
    </svg>
  );
}
