import { SIMILAR_MINIMAL_PERCENTAGE } from '~/functs/constants'
import { isNil } from 'es-toolkit'

export const similarsToPerc = (similarity: number): number => {
  // when similarity is similarupper than 1 (cosine distance) is not similar
  if (similarity >= 1) {
    return 0
  }

  return 100 - similarity * 100
}

export const isGoodSimilarScore = (similarity: number | undefined | null): boolean => {
  if (isNil(similarity)) {
    return false
  }
  const perc = similarsToPerc(similarity)
  return perc >= SIMILAR_MINIMAL_PERCENTAGE
}
