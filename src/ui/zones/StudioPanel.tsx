import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { COPY } from '../../game/data/copy.vi'
import {
  applyPainting,
  encodePainting,
  MAX_PAINTING_BYTES,
  prunePaintings,
  writePainting,
} from '../../game/paintings'
import { practiceHeader } from '../../game/practice'
import { applyActiveEvent, useActiveSave, useSession } from '../../game/session'
import type { PaintingMeta } from '../../game/types'
import { Button } from '../common/Button'
import { NotebookIcon } from '../common/NotebookIcon'
import { PanelShell } from '../common/PanelShell'
import { useFocusTrap } from '../common/useFocusTrap'
import { StudioCanvas, renderSketchCanvas } from './studio/StudioCanvas'
import { Toolbar } from './studio/Toolbar'
import {
  DEFAULT_BRUSH,
  DEFAULT_STUDIO_COLOUR,
  PAPER_COLOUR,
  type BrushSize,
} from './studio/palette'
import {
  clear as clearSketch,
  createSketch,
  hasVisibleInk,
  isBlankImageData,
  sketchSignature,
  undo as undoStroke,
  type Sketch,
} from './studio/strokes'

/**
 * Canvas anti-aliasing leaves faint sub-level paper blends where an eraser
 * covered a stroke. Every palette colour differs from the paper colour by far
 * more than this, so treating near-paper pixels as blank cannot hide real ink.
 */
const PAPER_TOLERANCE = 4

function nextPaintingId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID()
  return `paint-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

/**
 * Studio panel. The sketch is an in-memory model; only a successful export
 * writes the image under the companion key and the metadata through the
 * durable event router. Practice never writes either store.
 */
export function StudioPanel({ onClose, getReturnFocus }: {
  onClose: () => void
  getReturnFocus?: () => HTMLElement | null
}) {
  const save = useActiveSave()
  const mode = useSession((session) => session.mode)
  const [sketch] = useState<Sketch>(createSketch)
  const [revision, setRevision] = useState(0)
  const [color, setColor] = useState<string>(DEFAULT_STUDIO_COLOUR)
  const [brush, setBrush] = useState<BrushSize>(DEFAULT_BRUSH)
  const [eraser, setEraser] = useState(false)
  const [status, setStatus] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const lastSavedSignature = useRef<string | null>(null)
  const confirmRef = useRef<HTMLDivElement>(null)
  const baseId = useId()
  const dialogTitleId = `${baseId}-clear-title`
  const dialogDescriptionId = `${baseId}-clear-description`
  const restoreClearFocus = useCallback(
    () => document.querySelector<HTMLElement>('[data-studio-clear]'),
    [],
  )
  useFocusTrap(confirmRef, confirmClear, restoreClearFocus)
  // Capture Escape at window level while the nested alertdialog is open so it
  // always cancels this dialog (and restores focus) instead of letting a
  // global panel shortcut close the whole Studio.
  useEffect(() => {
    if (!confirmClear) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      setConfirmClear(false)
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [confirmClear])
  const practice = mode === 'practice'
  const visibleInk = hasVisibleInk(sketch, PAPER_COLOUR)
  const signature = sketchSignature(sketch)
  const canSave = !practice && visibleInk && signature !== lastSavedSignature.current
  const canUndo = sketch.history.length > 0
  const strokeColor = eraser ? PAPER_COLOUR : color
  const header = practiceHeader({ mode }) || COPY['studio.title']
  const statusText = status || (visibleInk ? '' : COPY['studio.empty'])

  function noteSketchChange() {
    setStatus('')
    setConfirmClear(false)
    setRevision(sketch.revision)
  }

  function selectColor(nextColor: string) {
    setColor(nextColor)
    setEraser(false)
  }

  function selectBrush(nextBrush: BrushSize) {
    setBrush(nextBrush)
    setEraser(false)
  }

  function clearPainting() {
    if (visibleInk) {
      setConfirmClear(true)
      return
    }
    clearSketch(sketch)
    noteSketchChange()
  }

  function cancelClearing() {
    setConfirmClear(false)
  }

  function confirmClearing() {
    clearSketch(sketch)
    setConfirmClear(false)
    noteSketchChange()
  }

  function undoPainting() {
    undoStroke(sketch)
    noteSketchChange()
  }

  function savePainting() {
    if (practice) return
    if (!hasVisibleInk(sketch, PAPER_COLOUR)) return
    const currentSignature = sketchSignature(sketch)
    if (currentSignature === lastSavedSignature.current) return

    try {
      const canvas = renderSketchCanvas(sketch)
      const ctx = canvas.getContext('2d')
      if (ctx === null) throw new Error('Canvas 2D is unavailable')
      // Strokes can leave eraser-coloured marks over earlier colour, so the
      // exported raster is the only reliable blank test.
      const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
      if (isBlankImageData(image, PAPER_COLOUR, PAPER_TOLERANCE)) {
        setStatus(COPY['studio.empty'])
        return
      }

      const encoded = encodePainting(canvas)
      if (encoded.bytes > MAX_PAINTING_BYTES) {
        setStatus(COPY['studio.tooLarge'])
        return
      }

      const meta: PaintingMeta = {
        id: nextPaintingId(),
        title: COPY['studio.paintingTitle'],
        createdAt: Date.now(),
      }
      // Preview only: the kept-id list comes from the pure reducer, while the
      // durable commit below remains the single routed event.
      const preview = applyPainting(save, meta)
      writePainting(meta.id, encoded.dataUrl, encoded.bytes)
      prunePaintings(preview.paintings.map((painting) => painting.id))
      applyActiveEvent({ type: 'PAINTING_SAVED', meta })
      lastSavedSignature.current = currentSignature
      setStatus(COPY['studio.saved'])
    } catch {
      setStatus(COPY['studio.storageError'])
    }
  }

  return (
    <PanelShell
      title={header}
      className="studio-card"
      icon="crayon"
      getReturnFocus={getReturnFocus}
      onEscape={confirmClear ? cancelClearing : onClose}
    >
      <div className="studio-body studio-workspace" inert={confirmClear} aria-hidden={confirmClear || undefined}>
        <div className="studio-canvas-column">
          <StudioCanvas
            sketch={sketch}
            revision={revision}
            color={strokeColor}
            brush={brush}
            onSketchChange={noteSketchChange}
          />
          <p className="studio-hint">{COPY['studio.keyboardHelp']}</p>
        </div>
        <aside className="studio-rail">
          <Toolbar
            selectedColor={color}
            onColor={selectColor}
            brush={brush}
            onBrush={selectBrush}
            eraser={eraser}
            onEraser={() => setEraser((active) => !active)}
            onClear={clearPainting}
            onUndo={undoPainting}
            canUndo={canUndo}
          />
        </aside>
        <div className="studio-footer">
          <p className="studio-status" role="status" aria-live="polite">{statusText}</p>
          <Button
            aria-label={practice ? COPY['studio.practiceSave'] : COPY['studio.save']}
            disabled={!canSave}
            onClick={savePainting}
          >
            <NotebookIcon name="check" />
            {practice ? COPY['studio.practiceSave'] : COPY['studio.save']}
          </Button>
          <Button className="studio-close" variant="plain" onClick={onClose}>
            {practice ? COPY['practice.exit'] : COPY['panel.close']}
          </Button>
        </div>
      </div>
      {confirmClear && (
        <div
          className="studio-confirm-backdrop"
          onPointerDown={(event) => {
            if (event.target !== event.currentTarget) return
            // Clicking the scrim keeps focus on the safe action rather than
            // dropping it to the document body behind the modal.
            event.preventDefault()
            confirmRef.current?.querySelector<HTMLButtonElement>('button')?.focus()
          }}
        >
          <div
            className="studio-clear-confirm"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={dialogTitleId}
            aria-describedby={dialogDescriptionId}
            tabIndex={-1}
            ref={confirmRef}
            onKeyDown={(event) => {
              if (event.key !== 'Escape') return
              event.preventDefault()
              event.stopPropagation()
              cancelClearing()
            }}
          >
            <div className="studio-confirm-stamp" aria-hidden="true">
              <NotebookIcon name="bin" />
            </div>
            <h3 id={dialogTitleId}>{COPY['studio.clearConfirm']}</h3>
            <p id={dialogDescriptionId}>{COPY['studio.clearDescription']}</p>
            <div className="studio-confirm-actions">
              <Button variant="plain" onClick={cancelClearing}>
                {COPY['studio.clearCancel']}
              </Button>
              <Button className="studio-clear-yes" onClick={confirmClearing}>
                <NotebookIcon name="bin" />
                {COPY['studio.clearYes']}
              </Button>
            </div>
          </div>
        </div>
      )}
    </PanelShell>
  )
}
