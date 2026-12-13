const glyphs = {
  seed: <path d="M12 21v-8M12 16C6 16 3 12 4 7c5 0 8 3 8 8 0-6 3-10 8-10 1 5-2 9-8 10" />,
  carrot: <path d="M15 9c0-3-1-5-3-6m4 6c3 0 5-2 5-5M13 8c4-1 6 2 5 5-2 4-9 7-15 8 2-5 6-12 10-13ZM7 15l3 2m1-6 3 2" />,
  crayon: <path d="m5 16 11-12 4 4L9 20l-5 1zM12 8l4 4M5 16l4 4" />,
  star: <path d="m12 3 2.7 5.6 6.3.9-4.6 4.4 1.1 6-5.5-3-5.5 3 1.1-6L3 9.5l6.3-.9z" />,
  map: <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15" />,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" /></>,
  bag: <path d="M7 8V6a5 5 0 0 1 10 0v2M6 8h12a3 3 0 0 1 3 3v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a3 3 0 0 1 3-3Zm-3 6h18m-11 0v3h4v-3" />,
  gear: <>
    <path d="m10 3 4 0 1 3 2 1 3-.5 2 3.5-2 2 0 2 2 2-2 3.5-3-.5-2 1-1 2h-4l-1-2-2-1-3 .5-2-3.5 2-2v-2L2 10l2-3.5 3 .5 2-1z" />
    <circle cx="12" cy="12.5" r="3" />
  </>,
  pause: <path d="M8 5v14m8-14v14" strokeWidth="3" />,
  mouse: <><rect x="6" y="2" width="12" height="20" rx="6" /><path d="M12 3v6m-5 1h10" /></>,
  book: <path d="M12 6c-3-3-6-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-7-1-10 2Zm0 0v15M5 8l4 1m6 0 4-1" />,
  compass: <><circle cx="12" cy="12" r="9" /><path d="m16 7-2 7-7 3 3-7z" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2" /></>,
  cloud: <path d="M5 18a4 4 0 0 1 0-8 5 5 0 0 1 10-1 5 5 0 1 1 2 9z" />,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  check: <path d="m5 12 4 4L19 6" />,
  frame: <>
    <rect x="3" y="3" width="18" height="18" rx="1" />
    <path d="M7 7h10v10H7zM12 17v4m-3 0h6" />
  </>,
  palette: <>
    <path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2 0-1.5 1-2 2.5-2H18a3 3 0 0 0 3-3 9 9 0 0 0-9-9Z" />
    <circle cx="7.5" cy="10" r=".9" />
    <circle cx="10" cy="7" r=".9" />
    <circle cx="14" cy="7.5" r=".9" />
    <circle cx="17" cy="10.5" r=".9" />
  </>,
}

export type NotebookIconName = keyof typeof glyphs

export function NotebookIcon({ name, className }: { name: NotebookIconName; className?: string }) {
  return (
    <svg
      className={className ? `notebook-icon ${className}` : 'notebook-icon'}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {glyphs[name]}
    </svg>
  )
}
