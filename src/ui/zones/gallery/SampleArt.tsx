export type SampleArtName = 'sun' | 'leaf'

/**
 * Two code-authored sample paintings for the gallery wall. They are decorative
 * only: the visible caption carries the meaning, so the SVG is hidden from
 * assistive technology. Palette values come from the notebook theme.
 */
export function SampleArt({ name }: { name: SampleArtName }) {
  return (
    <svg
      className="gallery-sample-art"
      viewBox="0 0 96 72"
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      {name === 'sun' ? <SunArt /> : <LeafArt />}
    </svg>
  )
}

function SunArt() {
  return (
    <>
      <rect className="sample-sky" x="0" y="0" width="96" height="46" />
      <circle className="sample-sun" cx="68" cy="18" r="11" />
      <path className="sample-hill-back" d="M0 46 28 24l24 22 18-15 26 18v23H0Z" />
      <path className="sample-hill-front" d="M0 54 20 40l24 14 20-9 32 17v10H0Z" />
      <path className="sample-flower" d="M19 54v-9m0 4-4-4m4 2 4-5" />
      <circle className="sample-flower-head" cx="19" cy="43" r="2.4" />
    </>
  )
}

function LeafArt() {
  return (
    <>
      <rect className="sample-paper" x="0" y="0" width="96" height="72" />
      <path className="sample-branch" d="M20 64c15-9 26-22 32-38m-8 15c-11 1-19-4-22-12 10-2 18 3 22 12Zm8-2c1-11 8-18 17-19 0 10-6 17-17 19Zm-17 13c-10 0-17-5-19-13 9-1 16 4 19 13Zm13-6c1-10 7-16 15-17 0 9-5 15-15 17Z" />
      <circle className="sample-berry" cx="30" cy="56" r="3" />
      <circle className="sample-berry" cx="38" cy="49" r="2.4" />
    </>
  )
}
