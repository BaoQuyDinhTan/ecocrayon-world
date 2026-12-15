import { expect, it } from 'vitest'
import { COPY } from '../../../src/game/data/copy.vi'
import { LANDMARK_SIGN_KEYS, SIGN_CANVAS_HEIGHT, drawSignBoard, signCanvasWidth } from '../../../src/engine/village/signage'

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
