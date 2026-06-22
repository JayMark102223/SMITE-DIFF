import type { ObjectiveId } from './objectives'
import background from '../assets/bg.jpg'
import baron from '../assets/baron.png'
import herald from '../assets/Rift_Herald_Render.png'
import infernalDrake from '../assets/infernal drake.png'
import mountainDrake from '../assets/Mountain_Drake_Render.png'
import hextechDrake from '../assets/Hextech_Drake_Render.png'
import chemtechDrake from '../assets/chemtech.png'
import cloudDrake from '../assets/cloud.png'
import smite from '../assets/smite.jpg'

export const ASSETS = {
  background,
  baron,
  herald,
  smite,
} as const

export const DRAGON_VARIANTS = [
  { id: 'infernal', name: 'Infernal', image: infernalDrake },
  { id: 'mountain', name: 'Mountain', image: mountainDrake },
  { id: 'hextech', name: 'Hextech', image: hextechDrake },
  { id: 'chemtech', name: 'Chemtech', image: chemtechDrake },
  { id: 'cloud', name: 'Cloud', image: cloudDrake },
] as const

export const OBJECTIVE_IMAGES: Record<ObjectiveId, string> = {
  dragon: infernalDrake,
  baron,
  herald,
  voidgrubs: chemtechDrake,
}

export function getDragonImage(seed = 0): string {
  return DRAGON_VARIANTS[seed % DRAGON_VARIANTS.length].image
}
