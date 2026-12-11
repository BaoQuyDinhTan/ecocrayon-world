import registry from '../../assets/registry.json'

export type AssetEntry = Readonly<{
  id: string
  file: string
  source: string
  author: string
  license: string
  attributionRequired: boolean
  retrieved: string
  sha256: string
}>

const entriesById = new Map<string, AssetEntry>(registry.map((entry) => [entry.id, entry]))
const mediaUrls = import.meta.glob<string>(
  ['../../assets/models/**/*', '../../assets/textures/**/*', '../../assets/audio/**/*', '../../assets/fonts/**/*'],
  { eager: true, import: 'default', query: '?url' },
)

export class UnknownAssetError extends Error {
  constructor(id: string) {
    super(`Unknown asset ID "${id}"; check src/assets/registry.json.`)
    this.name = 'UnknownAssetError'
  }
}

export function getAsset(id: string): AssetEntry {
  const entry = entriesById.get(id)
  if (!entry) throw new UnknownAssetError(id)
  return entry
}

export function assetUrl(id: string): string {
  const { file } = getAsset(id)
  if (file.startsWith('generated/')) {
    const descriptor = file.slice('generated/'.length)
    return new URL(`../../assets/generated/${descriptor}`, import.meta.url).href
  }

  // The literal recursive globs let Vite rewrite even nested media paths.
  const url = mediaUrls[`../../assets/${file}`]
  if (!url) throw new Error(`Asset "${id}" refers to missing file "${file}".`)
  return new URL(url, import.meta.url).href
}
