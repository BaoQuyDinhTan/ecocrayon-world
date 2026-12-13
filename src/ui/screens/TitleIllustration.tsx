import { NotebookIcon } from '../common/NotebookIcon'

function Tree({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <ellipse cy="9" rx="55" ry="12" fill="var(--notebook-active)" opacity=".22" />
      <path d="M-13 8-4-58l13 1L18 7z" fill="var(--notebook-edge)" />
      <path d="m5-43 5 37" stroke="var(--notebook-seam)" strokeWidth="3" opacity=".6" />
      <path d="M-42-40c-24-8-30-37-9-53-5-23 13-42 35-43 13-26 51-23 62 5 29 3 40 37 23 54 5 24-18 37-42 39z" fill="var(--notebook-active)" />
      <path d="M-47-53c-16-12-14-28 1-40-4-19 10-35 32-35 10-21 39-25 53 3 24 1 42 28 24 43-11 11-33 12-50 4-25 1-41 10-60 25z" fill="var(--notebook-map-grove)" />
      <path d="M-38-88q17-19 35-4m19-28q20 1 28 18M-24-65q14-8 29-8" fill="none" stroke="var(--notebook-map-ground)" strokeWidth="4" strokeLinecap="round" />
    </g>
  )
}

function Sprig({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <path d="M0 16Q-2 1-14-9M0 16Q5 5 17-3" fill="none" stroke="var(--notebook-active)" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="-14" cy="-9" rx="7" ry="4" transform="rotate(42 -14 -9)" fill="var(--notebook-paper)" />
      <ellipse cx="16" cy="-3" rx="7" ry="4" transform="rotate(-42 16 -3)" fill="var(--notebook-action)" />
    </g>
  )
}

export function TitleIllustration({ backdrop = false }: { backdrop?: boolean }) {
  return (
    <svg className="title-illustration" viewBox={backdrop ? '-270 0 1280 720' : '0 0 840 720'} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect x="-270" width="1280" height="720" fill="var(--cover-sky)" />
      <circle cx="593" cy="137" r="62" fill="var(--cover-sun)" />
      <g fill="var(--notebook-paper)" opacity=".8">
        <path d="M107 172q9-15 28-13c7-20 28-23 43-12 13-6 26 2 31 11 19-2 28 6 32 14z" />
        <path d="M667 219q8-12 22-12c7-19 24-23 39-13 12-5 24 1 31 12q22-1 32 13z" />
      </g>
      <path d="M-270 397Q-168 300-57 402q27 25 57 10c121-25 165-129 304-102 84 17 113 62 205 61 123-2 196-75 331-92 61-8 117 5 170 24v417H-270z" fill="var(--notebook-map-grove)" />
      <path d="M-270 445q115-78 218 2 28 18 52 6c132-67 233-71 337-34 110 38 163-31 264-36 94-5 168 25 239 15q90-18 170 27v295H-270z" fill="var(--notebook-map-ground)" />
      <path d="M-270 524q107-54 209 8 34 23 61 13c117-88 240-32 358-57 213-45 358-69 482 17q88 55 170 1v214H-270z" fill="var(--cover-meadow)" />
      <path d="M-270 585q136 28 270 7c87-61 183-43 245 128h-515zm789 135c90-96 191-144 321-120q100 17 170-16v136z" fill="var(--notebook-map-grove)" />
      <path d="M177 720c104-53 141-99 87-145-45-38-27-70 75-99l27 8c-70 34-48 42-4 68 78 47 98 101 50 168z" fill="var(--notebook-map-path)" />
      <path d="M55 562c73-26 131-34 211-34l9-14c-91-6-163 2-231 21zm345 20c87-42 143-49 220-53l-11-21c-89 3-148 15-239 54z" fill="var(--notebook-map-path)" />
      <path d="m260 693 25-18m43-31 21-16m25-27q19 6 33 17m-185-75 24-3" fill="none" stroke="var(--notebook-seam)" strokeWidth="4" strokeLinecap="round" />

      <Tree transform="translate(102 508) scale(.69)" />
      <Tree transform="translate(-100 505) scale(.58)" />
      <Tree transform="translate(465 458) scale(.48)" />

      {/* School and its book sign at the fork. */}
      <g transform="translate(338 466)">
        <ellipse cx="7" cy="18" rx="136" ry="18" fill="var(--notebook-active)" opacity=".2" />
        <path d="M-99 8v-128H80V8z" fill="var(--notebook-sign)" stroke="var(--notebook-edge)" strokeWidth="3" />
        <path d="M40-118h39V6H40z" fill="var(--notebook-seam)" />
        <path d="m-121-115 46-57H46l55 57z" fill="var(--cover-clay)" stroke="var(--notebook-edge)" strokeWidth="4" strokeLinejoin="round" />
        <path d="M-76-155H54m-144 16H67m-172 14H83" fill="none" stroke="var(--notebook-sign)" strokeWidth="2.5" opacity=".65" />
        <path d="m-44-152 31-35 32 35v31a7 7 0 0 1-7 7h-48a8 8 0 0 1-8-8z" fill="var(--notebook-inset)" stroke="var(--notebook-edge)" strokeWidth="3" strokeLinejoin="round" />
        <path d="M-24-134q4-4 4-10a7 7 0 0 1 14 0q0 6 4 10zm8 3h6" fill="var(--notebook-edge)" stroke="var(--notebook-edge)" strokeWidth="2" strokeLinecap="round" />
        <path d="M-33 8v-47a24 24 0 0 1 48 0V8z" fill="var(--notebook-focus)" stroke="var(--notebook-active)" strokeWidth="3" />
        <circle cx="6" cy="-18" r="3" fill="var(--notebook-action)" />
        <rect x="-31" y="-95" width="44" height="27" rx="6" fill="var(--notebook-paper)" stroke="var(--notebook-edge)" strokeWidth="2" />
        <svg x="-21" y="-94" width="24" height="24" color="var(--notebook-active)">
          <NotebookIcon name="book" />
        </svg>
        <path d="M-75-48h19v26h-19zm120 0h19v26H45z" fill="var(--cover-sky)" stroke="var(--notebook-edge)" strokeWidth="2" />
        <path d="M-66-48v26m-9-13h19m110-13v26m-9-13h19" stroke="var(--notebook-edge)" strokeWidth="2" />
      </g>

      <g transform="translate(537 487)">
        <path d="M-52 2v-63H54V2z" fill="var(--notebook-sign)" stroke="var(--notebook-edge)" strokeWidth="2" />
        <path d="m-62-58 26-40h74l25 40z" fill="var(--notebook-map-grove)" stroke="var(--notebook-active)" strokeWidth="3" strokeLinejoin="round" />
        <rect x="-12" y="-35" width="24" height="37" rx="5" fill="var(--notebook-edge)" />
      </g>
      <Tree transform="translate(651 541) scale(1.05)" />
      <Tree transform="translate(806 508) scale(.86)" />

      {/* A leaf-stamped school bag seen from behind. */}
      <g transform="translate(316 572) scale(.84)">
        <ellipse cy="46" rx="46" ry="13" fill="var(--notebook-edge)" opacity=".24" />
        <path d="M-27 12v31q0 14 16 12l11-8 11 8q16 2 16-12V12z" fill="var(--notebook-ink)" />
        <path d="M-33-7c0-22 13-30 33-30 22 0 33 12 33 29v22a68 68 0 0 1-66 0z" fill="var(--notebook-active)" />
        <path d="M-35-14q-10 6-12 24c0 15 16 16 20-1m62-23q10 6 12 24c0 15-16 16-20-1" fill="var(--notebook-active)" />
        <path d="M-30-59q2 26 30 26 27 0 30-26z" fill="var(--notebook-sign)" />
        <path d="M-36-57c-4-20 10-34 31-35 24-3 43 12 41 30-16 10-49 13-72 5z" fill="var(--notebook-active)" />
        <path d="M-31-65q25-16 58-9" fill="none" stroke="var(--notebook-map-grove)" strokeWidth="3" strokeLinecap="round" />
        <rect x="-23" y="-22" width="46" height="40" rx="13" fill="var(--cover-clay)" stroke="var(--notebook-edge)" strokeWidth="3" />
        <svg x="-12" y="-15" width="24" height="24" color="var(--notebook-paper)">
          <NotebookIcon name="seed" />
        </svg>
      </g>
      <Sprig transform="translate(126 626) scale(.9)" />
      <Sprig transform="translate(520 577) scale(.65)" />
      <Sprig transform="translate(695 655) scale(1.25)" />
      <Sprig transform="translate(-173 619) scale(1.3)" />
      <path d="m179 581 6-9m4 12 7-10m356 54 1-15m8 12 9-12m175-36 8-8" fill="none" stroke="var(--notebook-active)" strokeWidth="3" opacity=".6" strokeLinecap="round" />
    </svg>
  )
}
