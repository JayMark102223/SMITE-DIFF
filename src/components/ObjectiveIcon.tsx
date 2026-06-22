import { OBJECTIVE_IMAGES } from '../data/assets'
import type { ObjectiveId } from '../data/objectives'

interface ObjectiveIconProps {
  id: ObjectiveId
  dragonImage?: string
  size?: 'sm' | 'md' | 'lg' | 'hero'
  className?: string
  alt?: string
}

const SIZE_CLASS = {
  sm: 'objective-icon--sm',
  md: 'objective-icon--md',
  lg: 'objective-icon--lg',
  hero: 'objective-icon--hero',
} as const

export function ObjectiveIcon({
  id,
  dragonImage,
  size = 'md',
  className = '',
  alt,
}: ObjectiveIconProps) {
  const src = id === 'dragon' && dragonImage ? dragonImage : OBJECTIVE_IMAGES[id]
  const label = alt ?? id

  return (
    <img
      src={src}
      alt={label}
      className={`objective-icon ${SIZE_CLASS[size]} ${className}`.trim()}
      draggable={false}
    />
  )
}
