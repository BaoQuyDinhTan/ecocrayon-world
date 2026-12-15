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

export interface SignTextMetrics {
  width: number
  actualBoundingBoxLeft?: number
  actualBoundingBoxRight?: number
  actualBoundingBoxAscent?: number
  actualBoundingBoxDescent?: number
}

export interface SignTextBox {
  x: number
  y: number
  width: number
  height: number
}

export interface SignTextLayout {
  font: string
  fontSize: number
  letterSpacing: number
  anchorX: number
  baselineY: number
  inkWidth: number
  inkHeight: number
  ascent: number
  descent: number
}

/**
 * Fit and centre text by its actual ink bounds, not nominal font metrics.
 * Vietnamese stacked diacritics extend above cap height, so vertical centring
 * uses the measured ink box; long labels shrink deterministically to fit.
 */
export function fitSignText(
  text: string,
  box: SignTextBox,
  measure: (font: string, letterSpacing: number) => SignTextMetrics,
  options: {
    maxFontSize?: number
    minFontSize?: number
    weight?: number
    family?: string
    tracking?: number
  } = {},
): SignTextLayout {
  const weight = options.weight ?? 900
  const family = options.family ?? SIGN_FONT
  const tracking = options.tracking ?? 0.045
  const maxFontSize = Math.max(18, Math.round(options.maxFontSize ?? box.height * 1.08))
  const minFontSize = Math.max(16, Math.round(options.minFontSize ?? 24))
  let best: SignTextLayout | null = null

  for (let fontSize = maxFontSize; fontSize >= minFontSize; fontSize -= 2) {
    const letterSpacing = Math.round(fontSize * tracking)
    const font = `${weight} ${fontSize}px ${family}`
    const metrics = measure(font, letterSpacing)
    const left = metrics.actualBoundingBoxLeft ?? 0
    const right = metrics.actualBoundingBoxRight ?? metrics.width
    const ascent = metrics.actualBoundingBoxAscent ?? fontSize * 0.76
    const descent = metrics.actualBoundingBoxDescent ?? fontSize * 0.24
    // Centre the visible ink box, not the wider advance box: side bearings
    // must not shift asymmetric glyphs off the optical centre.
    const inkWidth = left + right
    const fitsWidth = Math.max(metrics.width, inkWidth)
    const inkHeight = ascent + descent
    const anchorX = box.x + (box.width - inkWidth) / 2 + left
    const baselineY = box.y + (box.height - inkHeight) / 2 + ascent
    best = {
      font,
      fontSize,
      letterSpacing,
      anchorX,
      baselineY,
      inkWidth,
      inkHeight,
      ascent,
      descent,
    }
    if (fitsWidth <= box.width + 0.5 && inkHeight <= box.height + 0.5) break
  }
  // If even the minimum size overflows, best still keeps the ink box centred.
  return best!
}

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

  // Warm timber edge, paper face and a fine inset seam.
  roundedRect(ctx, 8, 8, width - 16, height - 16, 42)
  ctx.fillStyle = SIGN_BORDER
  ctx.fill()
  roundedRect(ctx, 20, 20, width - 40, height - 40, 32)
  ctx.fillStyle = SIGN_BACKGROUND
  ctx.fill()
  roundedRect(ctx, 34, 34, width - 68, height - 68, 22)
  ctx.lineWidth = 3
  ctx.strokeStyle = SIGN_SEAM
  ctx.stroke()

  // Gentle crayon hatching in the lower margin, kept clear of the lettering.
  ctx.globalAlpha = 0.22
  ctx.strokeStyle = accent
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  for (let x = 62; x < width - 62; x += 38) {
    ctx.beginPath()
    ctx.moveTo(x, height - 42)
    ctx.lineTo(x + 15, height - 54)
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  const textBox: SignTextBox = {
    x: width * 0.075,
    y: height * 0.124,
    width: width * 0.85,
    height: height * 0.65,
  }
  const layout = fitSignText(text, textBox, (font, letterSpacing) => {
    ctx.font = font
    if ('letterSpacing' in ctx) {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${letterSpacing}px`
    }
    return ctx.measureText(text)
  }, { maxFontSize: Math.round(height * 0.7), family: SIGN_FONT })

  ctx.font = layout.font
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${layout.letterSpacing}px`
  }
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  // Soft warm offset keeps the heavy rounded lettering crisp on paper.
  const shadow = Math.max(2, Math.round(layout.fontSize * 0.035))
  ctx.fillStyle = SIGN_SEAM
  ctx.fillText(text, layout.anchorX + shadow * 0.5, layout.baselineY + shadow)
  ctx.fillStyle = SIGN_INK
  ctx.fillText(text, layout.anchorX, layout.baselineY)
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px'
  }

  // Four wax dots sit in their own reserved footer zone.
  const dots = [palette.leaf, palette.sun, palette.carrot, palette.sky]
  const dotY = height - 35
  dots.forEach((colour, index) => {
    ctx.beginPath()
    ctx.fillStyle = colour
    ctx.arc(width / 2 + (index - 1.5) * 28, dotY, 7.5, 0, Math.PI * 2)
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
  sky.addColorStop(0, '#6FC4F0')
  sky.addColorStop(0.62, '#BFE7F8')
  sky.addColorStop(1, '#FFEAC2')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#FFD45A'
  ctx.beginPath()
  ctx.arc(width * 0.72, height * 0.24, height * 0.115, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#FFFDF6'
  ctx.beginPath()
  ctx.ellipse(width * 0.25, height * 0.2, width * 0.11, height * 0.045, 0, 0, Math.PI * 2)
  ctx.ellipse(width * 0.31, height * 0.185, width * 0.075, height * 0.055, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#8EC4B4'
  ctx.beginPath()
  ctx.moveTo(0, height * 0.62)
  ctx.quadraticCurveTo(width * 0.24, height * 0.4, width * 0.5, height * 0.58)
  ctx.quadraticCurveTo(width * 0.74, height * 0.46, width, height * 0.6)
  ctx.lineTo(width, height)
  ctx.lineTo(0, height)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#7DC269'
  ctx.beginPath()
  ctx.moveTo(0, height * 0.72)
  ctx.quadraticCurveTo(width * 0.36, height * 0.62, width * 0.66, height * 0.72)
  ctx.quadraticCurveTo(width * 0.86, height * 0.78, width, height * 0.7)
  ctx.lineTo(width, height)
  ctx.lineTo(0, height)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#348642'
  ctx.lineWidth = 14
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(width * 0.18, height * 0.48)
  ctx.quadraticCurveTo(width * 0.34, height * 0.54, width * 0.6, height * 0.44)
  ctx.stroke()
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#4CAF50' : '#7DCF67'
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

function useCanvasTexture(
  draw: (canvas: HTMLCanvasElement) => boolean,
  width: number,
  height: number,
  deps: readonly unknown[],
  fontText?: string,
) {
  const surface = useMemo(() => {
    if (typeof document === 'undefined') return null
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    if (!draw(canvas)) return null
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 4
    texture.needsUpdate = true
    return { canvas, texture }
  }, deps)

  useEffect(() => () => surface?.texture.dispose(), [surface])

  useEffect(() => {
    if (!surface || fontText === undefined || typeof document === 'undefined' || !document.fonts?.load) return
    let cancelled = false
    document.fonts.load('900 72px "Nunito"', fontText)
      .then(() => document.fonts.ready)
      .then(() => {
        if (cancelled) return
        if (draw(surface.canvas)) surface.texture.needsUpdate = true
      })
      .catch(() => {
        // Fallback stack already rendered; keep it if the font cannot load.
      })
    return () => { cancelled = true }
  }, [surface, fontText])

  return surface?.texture ?? null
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
    text,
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
