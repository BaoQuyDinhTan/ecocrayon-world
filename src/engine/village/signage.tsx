import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { COPY, type CopyKey } from '../../game/data/copy.vi'
import { artPalette, palette } from '../../theme'
import type { HeroZoneId } from '../worldLayout'

export const LANDMARK_SIGN_KEYS = {
  school: 'sign.school',
  garden: 'sign.garden',
  factory: 'sign.factory',
  studio: 'sign.studio',
  gallery: 'sign.gallery',
} as const satisfies Record<HeroZoneId, CopyKey>

const SIGN_ACCENTS: Record<HeroZoneId, string> = {
  school: palette.leaf,
  garden: palette.leaf,
  factory: palette.carrot,
  studio: palette.sky,
  gallery: artPalette.leafDark,
}

const SIGN_BACKGROUND = palette.cream
const SIGN_BORDER = '#806548'
const SIGN_INK = palette.ink
const SIGN_SEAM = '#D1BD96'
export const SIGN_CANVAS_HEIGHT = 256
/** Canvas width proportional to the world plane aspect (square pixels). */
export function signCanvasWidth(width: number, height: number): number {
  return Math.max(256, Math.round(SIGN_CANVAS_HEIGHT * width / height))
}
const SIGN_FONT = '"Nunito", "Baloo 2", "Quicksand", "Trebuchet MS", "Adwaita Sans", "Noto Sans", sans-serif'

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + width - r, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + r)
  ctx.lineTo(x + width, y + height - r)
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
  ctx.lineTo(x + r, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function canvasContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D | null {
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return null
  try {
    return canvas.getContext('2d')
  } catch {
    return null
  }
}

/** Draws a readable, code-generated wooden signboard with Vietnamese marks. */
export function drawSignBoard(canvas: HTMLCanvasElement, text: string, accent: string): boolean {
  const ctx = canvasContext(canvas)
  if (ctx === null) return false
  const width = canvas.width
  const height = canvas.height
  ctx.clearRect(0, 0, width, height)
  roundedRect(ctx, 10, 10, width - 20, height - 20, 44)
  ctx.fillStyle = SIGN_BACKGROUND
  ctx.fill()
  ctx.lineWidth = 16
  ctx.strokeStyle = SIGN_BORDER
  ctx.stroke()
  roundedRect(ctx, 30, 30, width - 60, height - 60, 28)
  ctx.lineWidth = 3
  ctx.strokeStyle = SIGN_SEAM
  ctx.stroke()

  // Subtle paper tooth keeps the board from reading as a flat UI chip.
  ctx.globalAlpha = 0.16
  ctx.strokeStyle = accent
  ctx.lineWidth = 4
  for (let x = 54; x < width - 54; x += 34) {
    ctx.beginPath()
    ctx.moveTo(x, height - 66)
    ctx.lineTo(x + 18, height - 52)
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  let fontSize = Math.round(height * 0.62)
  const fontFor = (size: number) => `900 ${size}px ${SIGN_FONT}`
  const spacing = 'letterSpacing' in ctx
  const setFont = (size: number) => {
    ctx.font = fontFor(size)
    if (spacing) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${Math.round(size * 0.055)}px`
  }
  setFont(fontSize)
  while (fontSize > 32 && ctx.measureText(text).width > width - 112) {
    fontSize -= 4
    setFont(fontSize)
  }
  ctx.fillStyle = SIGN_INK
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  // A soft warm offset keeps the heavy display lettering crisp on the grain.
  ctx.fillStyle = SIGN_SEAM
  ctx.fillText(text, width / 2, height / 2 - 14)
  ctx.fillStyle = SIGN_INK
  ctx.fillText(text, width / 2, height / 2 - 18)
  if (spacing) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px'

  // Four wax dots are a quiet landmark accent rather than extra copy.
  const dots = [palette.leaf, palette.sun, palette.carrot, palette.sky]
  dots.forEach((colour, index) => {
    ctx.beginPath()
    ctx.fillStyle = colour
    ctx.arc(width / 2 + (index - 1.5) * 30, height - 56, 9, 0, Math.PI * 2)
    ctx.fill()
  })
  return true
}

export function drawGalleryMural(canvas: HTMLCanvasElement): boolean {
  const ctx = canvasContext(canvas)
  if (ctx === null) return false
  const width = canvas.width
  const height = canvas.height
  const sky = ctx.createLinearGradient(0, 0, 0, height * 0.72)
  sky.addColorStop(0, '#9BD8F1')
  sky.addColorStop(1, '#F8E8C0')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = palette.sun
  ctx.beginPath()
  ctx.arc(width * 0.72, height * 0.25, height * 0.115, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = artPalette.distant
  ctx.beginPath()
  ctx.moveTo(0, height * 0.62)
  ctx.quadraticCurveTo(width * 0.24, height * 0.4, width * 0.5, height * 0.58)
  ctx.quadraticCurveTo(width * 0.74, height * 0.46, width, height * 0.6)
  ctx.lineTo(width, height)
  ctx.lineTo(0, height)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = artPalette.meadow
  ctx.beginPath()
  ctx.moveTo(0, height * 0.72)
  ctx.quadraticCurveTo(width * 0.36, height * 0.62, width * 0.66, height * 0.72)
  ctx.quadraticCurveTo(width * 0.86, height * 0.78, width, height * 0.7)
  ctx.lineTo(width, height)
  ctx.lineTo(0, height)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = artPalette.leafDark
  ctx.lineWidth = 14
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(width * 0.18, height * 0.48)
  ctx.quadraticCurveTo(width * 0.34, height * 0.54, width * 0.6, height * 0.44)
  ctx.stroke()
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? artPalette.leaf : artPalette.leafLight
    ctx.beginPath()
    ctx.ellipse(
      width * (0.22 + i * 0.08),
      height * (0.48 + (i % 2) * 0.05),
      width * 0.065,
      height * 0.026,
      -0.5,
      0,
      Math.PI * 2,
    )
    ctx.fill()
  }
  ctx.fillStyle = palette.carrot
  ctx.beginPath()
  ctx.moveTo(width * 0.45, height * 0.76)
  ctx.lineTo(width * 0.54, height * 0.76)
  ctx.lineTo(width * 0.49, height * 0.92)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = palette.leaf
  ctx.lineWidth = 10
  for (const dx of [-26, 0, 26]) {
    ctx.beginPath()
    ctx.moveTo(width * 0.495, height * 0.76)
    ctx.quadraticCurveTo(width * 0.495 + dx, height * 0.67, width * 0.495 + dx * 1.4, height * 0.63)
    ctx.stroke()
  }
  return true
}

function useCanvasTexture(draw: (canvas: HTMLCanvasElement) => boolean, width: number, height: number, deps: readonly unknown[]) {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    if (!draw(canvas)) return null
    const next = new CanvasTexture(canvas)
    next.colorSpace = SRGBColorSpace
    next.anisotropy = 4
    next.needsUpdate = true
    return next
  }, deps)
  useEffect(() => () => texture?.dispose(), [texture])
  return texture
}

/** Textured signboard plane mounted over the authored wooden sign geometry. */
export function LandmarkSign({ zone, width, height, position, rotation = [0, 0, 0] }: {
  zone: HeroZoneId
  width: number
  height: number
  position: [number, number, number]
  rotation?: [number, number, number]
}) {
  const text = COPY[LANDMARK_SIGN_KEYS[zone]]
  const accent = SIGN_ACCENTS[zone]
  const canvasHeight = SIGN_CANVAS_HEIGHT
  // Match the world plane aspect exactly so glyphs and wax dots keep uniform
  // proportions on every signboard, including narrow signposts and the arch.
  const canvasWidth = signCanvasWidth(width, height)
  const texture = useCanvasTexture(
    (canvas) => drawSignBoard(canvas, text, accent),
    canvasWidth,
    canvasHeight,
    [text, accent, canvasWidth],
  )
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height]} />
      {texture !== null
        ? <meshBasicMaterial map={texture} toneMapped={false} />
        : <meshBasicMaterial color={SIGN_BACKGROUND} toneMapped={false} />}
    </mesh>
  )
}

/** Storybook mural inside the gallery's exterior frame. */
export function GalleryMural({ position, rotation, width, height }: {
  position: [number, number, number]
  rotation?: [number, number, number]
  width: number
  height: number
}) {
  const texture = useCanvasTexture(drawGalleryMural, 768, 768, [])
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height]} />
      {texture !== null
        ? <meshBasicMaterial map={texture} toneMapped={false} />
        : <meshBasicMaterial color={artPalette.cream} toneMapped={false} />}
    </mesh>
  )
}
