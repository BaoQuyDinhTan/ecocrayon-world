import { expect, it } from 'vitest'
import { COPY } from '../../../src/game/data/copy.vi'
import {
  LANDMARK_SIGN_KEYS,
  SIGN_CANVAS_HEIGHT,
  drawSignBoard,
  fitSignText,
  signCanvasWidth,
} from '../../../src/engine/village/signage'

it('provides the five approved Vietnamese landmark signboards from copy keys', () => {
  expect(Object.fromEntries(
    Object.entries(LANDMARK_SIGN_KEYS).map(([zone, key]) => [zone, COPY[key]]),
  )).toEqual({
    school: 'LỚP HỌC',
    garden: 'KHU VƯỜN',
    factory: 'XƯỞNG BÚT MÀU',
    studio: 'XƯỞNG VẼ',
    gallery: 'PHÒNG TRANH',
  })
  for (const key of Object.values(LANDMARK_SIGN_KEYS)) {
    expect(COPY[key]).toBe(COPY[key].toLocaleUpperCase('vi'))
  }
})


it('draws every signboard with a Vietnamese-capable heavy font stack and the exact copy text', () => {
  const drawn: string[] = []
  const fonts: string[] = []
  const context = {
    clearRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {}, closePath() {},
    fill() {}, stroke() {}, arc() {},
    fillStyle: '', strokeStyle: '', lineWidth: 1, globalAlpha: 1, textAlign: 'center', textBaseline: 'middle',
    letterSpacing: '0px',
    set font(value: string) { fonts.push(value) },
    get font() { return fonts.at(-1) ?? '' },
    measureText(text: string) { return { width: text.length * 64 } },
    fillText(text: string) { drawn.push(text) },
  }
  const canvas = { width: 768, height: 256, getContext: () => context } as unknown as HTMLCanvasElement
  expect(drawSignBoard(canvas, COPY['sign.garden'], '#4CAF50')).toBe(true)
  expect(drawn.sort()).toEqual([COPY['sign.garden'], COPY['sign.garden']].sort())
  expect(fonts.at(-1)).toContain('900')
  expect(fonts.at(-1)).toContain('Nunito')
  expect(fonts.at(-1)).toContain('Noto Sans')
  expect(fonts.at(-1)).toContain('sans-serif')
})


it('fits and centres text by actual ink bounds including stacked diacritics', () => {
  const box = { x: 20, y: 24, width: 360, height: 110 }
  const metrics = (text: string) => (font: string, spacing: number) => {
    const size = Number(/ (\d+)px/.exec(font)?.[1] ?? 40)
    const width = text.length * size * 0.58 + Math.max(0, text.length - 1) * spacing
    return {
      width,
      actualBoundingBoxLeft: 2,
      actualBoundingBoxRight: width + 2,
      // Vietnamese marks rise well above the cap line.
      actualBoundingBoxAscent: size * 1.05,
      actualBoundingBoxDescent: size * 0.24,
    }
  }
  const tall = fitSignText('LỚP HỌC', box, metrics('LỚP HỌC'), { maxFontSize: 140, minFontSize: 20 })
  expect(tall.inkWidth).toBeLessThanOrEqual(box.width + 0.5)
  expect(tall.inkHeight).toBeLessThanOrEqual(box.height + 0.5)
  expect(tall.baselineY - tall.ascent).toBeGreaterThanOrEqual(box.y - 0.5)
  expect(tall.baselineY + tall.descent).toBeLessThanOrEqual(box.y + box.height + 0.5)
  const left = tall.anchorX - 2
  expect(left).toBeGreaterThanOrEqual(box.x - 0.5)
  expect(left + tall.inkWidth).toBeLessThanOrEqual(box.x + box.width + 0.5)
  // Vertical optical centring: equal free space above and below the ink box.
  expect(tall.baselineY - tall.ascent - box.y).toBeCloseTo(box.y + box.height - (tall.baselineY + tall.descent), 4)

  const long = fitSignText('XƯỞNG BÚT MÀU', box, metrics('XƯỞNG BÚT MÀU'), { maxFontSize: 140, minFontSize: 20 })
  expect(long.fontSize).toBeLessThan(tall.fontSize)
  expect(long.inkWidth).toBeLessThanOrEqual(box.width + 0.5)
})

it('sizes every sign canvas to the exact world plane aspect', () => {
  for (const [width, height, expected] of [
    [2.5, 0.32, 2000],
    [0.82, 0.38, 552],
    [0.9, 0.41, 562],
    [1.86, 0.42, 1134],
    [1.3, 0.41, 812],
  ] as const) {
    expect(signCanvasWidth(width, height)).toBe(expected)
    expect(signCanvasWidth(width, height) / SIGN_CANVAS_HEIGHT).toBeCloseTo(width / height, 2)
  }
})
