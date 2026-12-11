import { assetUrl } from './registry'

export function useRegisteredAsset(id: string): string {
  return assetUrl(id)
}
