import { COPY, type CopyKey } from '../../../game/data/copy.vi'
import { Button } from '../../common/Button'
import { BRUSHES, STUDIO_PALETTE, type BrushSize } from './palette'

const BRUSH_KEYS: Record<BrushSize, CopyKey> = {
  6: 'studio.brush.small',
  14: 'studio.brush.medium',
  26: 'studio.brush.large',
}

export function Toolbar({ selectedColor, onColor, brush, onBrush, eraser, onEraser,
  onClear, onUndo, canUndo, onSave, canSave, practice }: {
  selectedColor: string
  onColor: (color: string) => void
  brush: BrushSize
  onBrush: (brush: BrushSize) => void
  eraser: boolean
  onEraser: () => void
  onClear: () => void
  onUndo: () => void
  canUndo: boolean
  onSave: () => void
  canSave: boolean
  practice: boolean
}) {
  const saveLabel = practice ? COPY['studio.practiceSave'] : COPY['studio.save']

  return (
    <div className="studio-toolbar">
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
            <span
              className="studio-swatch-chip"
              style={{ backgroundColor: swatch.color }}
              aria-hidden="true"
            />
          </Button>
        ))}
      </div>
      <div className="studio-tools" role="group" aria-label={COPY['studio.tools']}>
        {BRUSHES.map((size) => (
          <Button
            key={size}
            variant="plain"
            className="studio-brush"
            aria-label={COPY[BRUSH_KEYS[size]]}
            aria-pressed={!eraser && brush === size}
            onClick={() => onBrush(size)}
          >
            {size}
          </Button>
        ))}
        <Button
          variant="plain"
          aria-label={COPY['studio.eraser']}
          aria-pressed={eraser}
          onClick={onEraser}
        >
          {COPY['studio.eraser']}
        </Button>
        <Button variant="plain" data-studio-clear onClick={onClear}>
          {COPY['studio.clear']}
        </Button>
        <Button variant="plain" disabled={!canUndo} onClick={onUndo}>
          {COPY['studio.undo']}
        </Button>
        <Button
          aria-label={saveLabel}
          disabled={!canSave}
          onClick={onSave}
        >
          {saveLabel}
        </Button>
      </div>
    </div>
  )
}
