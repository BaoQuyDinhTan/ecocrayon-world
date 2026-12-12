import type { RefObject } from 'react'
import { DEFAULT_CAMERA_SETTINGS } from '../../game/cameraSettings'
import { useSession } from '../../game/session'
import { useGame } from '../../game/store'
import { consumeInteract } from '../player/pose'
import { dragOrbit, type Orbit } from './orbit'

export type CameraStatus = 'idle' | 'pending' | 'locked' | 'failed' | 'unsupported'
export interface CameraInput {
  request(): void
  release(): boolean
}
export interface CameraInputProps {
  cameraInputRef?: RefObject<CameraInput | null>
  onCameraStatus?: (status: CameraStatus) => void
}

const settings = () => useGame.getState().state.settings.camera ?? DEFAULT_CAMERA_SETTINGS
function frozen() {
  const session = useSession.getState()
  return session.panel !== null || session.frameloop === 'never'
}

// Lock events carry no request id. Don't reuse a canvas until its previous
// native request has settled, even if the owning rig was unmounted.
const awaiting = new WeakMap<HTMLCanvasElement, () => void>()
// Legacy errors identify only the document, even across canvas replacements.
const legacyOwner = new WeakMap<Document, HTMLCanvasElement>()

export function bindCameraInput(
  canvas: HTMLCanvasElement,
  orbit: Orbit,
  keys: Set<string>,
  notify: (status: CameraStatus) => void,
  zoom: (step: number) => void,
) {
  const doc = canvas.ownerDocument
  const owns = () => doc.pointerLockElement === canvas
  let status: CameraStatus = 'idle'
  let disposed = false
  let exiting = false
  let drag: { id: number; x: number; y: number } | null = null
  notify(status)

  function publish(next: CameraStatus) {
    if (next === status) return
    status = next
    notify(next)
  }

  function cancelDrag() {
    const id = drag?.id
    drag = null
    if (id !== undefined && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id)
  }

  function clear() {
    cancelDrag()
    keys.clear()
    consumeInteract()
  }

  function exit() {
    if (!owns() || exiting) return
    exiting = true
    doc.exitPointerLock()
  }

  function release() {
    if (status !== 'pending' && status !== 'locked' && !(exiting && owns())) return false
    invalidate()
    return true
  }

  function invalidate() {
    const active = status === 'pending' || status === 'locked'
    // Ownership can become visible before the queued change event. An
    // immediate exit may leave that event observing null instead.
    if (status === 'pending' && owns()) awaiting.get(canvas)?.()
    clear()
    publish('idle')
    if (active) exit()
  }

  function lockChanged() {
    if (owns()) return
    exiting = false
    if (status === 'locked') invalidate()
  }

  function request() {
    if (disposed || frozen() || settings().mode !== 'free-look') return
    if (status === 'pending' || status === 'locked') return
    if (!canvas.requestPointerLock || !doc.exitPointerLock) return publish('unsupported')
    if (doc.pointerLockElement || awaiting.has(canvas) || legacyOwner.has(doc)) return publish('failed')
    exiting = false
    cancelDrag()
    publish('pending')

    // Only these request-local listeners survive cancellation. Legacy void
    // requests can still succeed after disposal; never exit a different canvas.
    let settled = false
    function finish() {
      settled = true
      awaiting.delete(canvas)
      if (legacyOwner.get(doc) === canvas) legacyOwner.delete(doc)
      doc.removeEventListener('pointerlockchange', acquired)
      doc.removeEventListener('pointerlockerror', failed)
    }
    function acquired() {
      if (settled || !owns()) return
      finish()
      if (disposed || status !== 'pending') {
        // Fallback drag may have started after cancellation. A disposed rig
        // must not consume the replacement world's interaction edge.
        if (!disposed) clear()
        exit()
      } else publish('locked')
    }
    function failed() {
      if (settled) return
      if (owns()) return acquired()
      finish()
      if (!disposed && status === 'pending') publish('failed')
    }
    awaiting.set(canvas, finish)
    doc.addEventListener('pointerlockchange', acquired)
    try {
      // The project's DOM declarations only describe the legacy void return.
      const result = canvas.requestPointerLock() as void | Promise<void>
      // A document error can belong to an earlier attempt. Only legacy
      // requests lack their own rejection channel.
      if (result) result.then(acquired, failed)
      else if (!settled) {
        legacyOwner.set(doc, canvas)
        doc.addEventListener('pointerlockerror', failed)
      }
    } catch {
      failed()
    }
  }

  function rotate(dx: number, dy: number) {
    const { sensitivity } = settings()
    dragOrbit(orbit, dx * sensitivity, dy * sensitivity)
  }
  function mouseMove(event: MouseEvent) {
    if (status === 'locked' && owns() && !frozen()) rotate(event.movementX, event.movementY)
  }
  function startDrag(event: PointerEvent) {
    if (frozen() || doc.pointerLockElement || status === 'pending') return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY }
    canvas.setPointerCapture(event.pointerId)
  }
  function pointerMove(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId || frozen() || doc.pointerLockElement) return
    rotate(event.clientX - drag.x, event.clientY - drag.y)
    drag.x = event.clientX
    drag.y = event.clientY
  }
  function endDrag(event: PointerEvent) {
    if (drag?.id === event.pointerId) cancelDrag()
  }
  function wheel(event: WheelEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey || frozen()) return
    event.preventDefault()
    zoom(Math.sign(event.deltaY))
  }

  const unsubscribeSession = useSession.subscribe((next, prev) => {
    if (next.panel !== prev.panel || next.frameloop !== prev.frameloop || next.worldEpoch !== prev.worldEpoch) {
      invalidate()
    }
  })
  const unsubscribeGame = useGame.subscribe((next, prev) => {
    const before = prev.state.settings.camera ?? DEFAULT_CAMERA_SETTINGS
    if ((next.state.settings.camera ?? DEFAULT_CAMERA_SETTINGS).mode !== before.mode) invalidate()
  })
  window.addEventListener('blur', invalidate)
  doc.addEventListener('pointerlockchange', lockChanged)
  doc.addEventListener('mousemove', mouseMove)
  canvas.addEventListener('wheel', wheel, { passive: false })
  canvas.addEventListener('pointerdown', startDrag)
  canvas.addEventListener('pointermove', pointerMove)
  canvas.addEventListener('pointerup', endDrag)
  canvas.addEventListener('pointercancel', endDrag)
  canvas.addEventListener('lostpointercapture', endDrag)

  function dispose() {
    disposed = true
    invalidate()
    unsubscribeSession()
    unsubscribeGame()
    window.removeEventListener('blur', invalidate)
    doc.removeEventListener('pointerlockchange', lockChanged)
    doc.removeEventListener('mousemove', mouseMove)
    canvas.removeEventListener('wheel', wheel)
    canvas.removeEventListener('pointerdown', startDrag)
    canvas.removeEventListener('pointermove', pointerMove)
    canvas.removeEventListener('pointerup', endDrag)
    canvas.removeEventListener('pointercancel', endDrag)
    canvas.removeEventListener('lostpointercapture', endDrag)
  }
  return { request, release, dispose }
}
