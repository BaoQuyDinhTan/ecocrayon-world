import { COPY, type CopyKey } from '../../../game/data/copy.vi'
import { Button } from '../../common/Button'
import { NotebookIcon } from '../../common/NotebookIcon'
import { BRUSHES, STUDIO_PALETTE, type BrushSize } from './palette'

const BRUSH_KEYS: Record<BrushSize, CopyKey> = {
  6: 'studio.brush.small',
  14: 'studio.brush.medium',
  26: 'studio.brush.large',
}

const BRUSH_DOT: Record<BrushSize, number> = { 6: 8, 14: 14, 26: 22 }

export function Toolbar({ selectedColor, onColor, brush, onBrush, eraser, onEraser,
  onClear, onUndo, canUndo }: {
  selectedColor: string
  onColor: (color: string) => void
  brush: BrushSize
  onBrush: (brush: BrushSize) => void
  eraser: boolean
  onEraser: () => void
  onClear: () => void
  onUndo: () => void
  canUndo: boolean
}) {
  return (
    <div className="studio-toolbar">
      <section className="studio-tool-group">
        <h3>{COPY['studio.group.palette']}</h3>
        <div className="studio-palette" role="group" aria-label={COPY['studio.palette']}>
          {STUDIO_PALETTE.map((swatch) => (
            <Button
              key={swatch.id}
              variant="plain"
              className="studio-swatch"
              aria-label={COPY[swatch.nameKey]}
              aria-pressed={!eraser && selectedColor === swatch.color}
              onClick={() => onColor(swatch.color)}
            >
              <span className="studio-swatch-chip" style={{ backgroundColor: swatch.color }} aria-hidden="true" />
              <span className="studio-swatch-name">{COPY[swatch.nameKey]}</span>
              {!eraser && selectedColor === swatch.color && <NotebookIcon className="studio-selected-mark" name="check" />}
            </Button>
          ))}
        </div>
      </section>
      <section className="studio-tool-group">
        <h3>{COPY['studio.group.brushes']}</h3>
        <div className="studio-tools" role="group" aria-label={COPY['studio.group.brushes']}>
          {BRUSHES.map((size) => (
            <Button
              key={size}
              variant="plain"
              className="studio-brush"
              aria-label={COPY[BRUSH_KEYS[size]]}
              aria-pressed={!eraser && brush === size}
              onClick={() => onBrush(size)}
            >
              <span className="studio-brush-dot" style={{ width: BRUSH_DOT[size], height: BRUSH_DOT[size] }} aria-hidden="true" />
              <span>{COPY[BRUSH_KEYS[size]]}</span>
            </Button>
          ))}
        </div>
      </section>
      <section className="studio-tool-group">
        <h3>{COPY['studio.group.actions']}</h3>
        <div className="studio-actions" role="group" aria-label={COPY['studio.tools']}>
          <Button
            variant="plain"
            className="studio-eraser"
            aria-label={COPY['studio.eraser']}
            aria-pressed={eraser}
            onClick={onEraser}
          >
            <NotebookIcon name="compass" />
            {eraser ? COPY['studio.eraserActive'] : COPY['studio.eraser']}
          </Button>
          <Button variant="plain" disabled={!canUndo} onClick={onUndo}>
            <NotebookIcon name="arrow" />
            {COPY['studio.undo']}
          </Button>
          <Button variant="plain" className="studio-clear" data-studio-clear onClick={onClear}>
            <NotebookIcon name="lock" />
            {COPY['studio.clear']}
          </Button>
        </div>
      </section>
    </div>
  )
}
