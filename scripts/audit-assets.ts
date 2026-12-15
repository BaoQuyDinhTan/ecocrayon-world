import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import type { AssetEntry } from '../src/engine/assets/registry'

const mediaDirectories = new Set(['models', 'textures', 'audio', 'fonts'])
const importedLicences = new Set(['CC0-1.0', 'CC-BY-4.0', 'OFL-1.1'])
// Internal designation for original project-authored generated assets.
const projectOwned = 'PROJECT-OWNED-UNLICENSED'
const projectSource = /^project:(?:[\w-]+\/)*[\w-]+(?:\.[\w-]+)*(?:#[\w-]+)?$/
const maxGlbBytes = 1_500_000

type AuditReport = { ok: boolean; errors: string[]; warnings: string[] }

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isAssetEntry(value: unknown): value is AssetEntry {
  if (typeof value !== 'object' || value === null) return false
  const entry = value as Partial<AssetEntry>
  return isText(entry.id) && isText(entry.file) && isText(entry.source) && isText(entry.author) &&
    isText(entry.license) && typeof entry.attributionRequired === 'boolean' &&
    isText(entry.retrieved) && /^\d{4}-\d{2}-\d{2}$/.test(entry.retrieved) &&
    isText(entry.sha256) && /^[a-f0-9]{64}$/i.test(entry.sha256)
}

function isAssetPath(file: string, generated: boolean): boolean {
  if (generated) return /^generated\/[\w-]+\.json$/.test(file)
  const [directory = '', ...parts] = file.split('/')
  return mediaDirectories.has(directory) &&
    parts.length > 0 &&
    parts.every((part) => part.length > 0 && !part.startsWith('.') && !/[\\%?#]/.test(part))
}

async function findAssets(assets: string, errors: string[]): Promise<Set<string>> {
  const files = new Set<string>()

  async function walk(directory: string): Promise<void> {
    for (const entry of await readdir(join(assets, directory), { withFileTypes: true })) {
      const file = `${directory}/${entry.name}`
      if (entry.isDirectory()) await walk(file)
      else if (entry.isFile()) files.add(file)
      else errors.push(`Asset must be a regular file or directory: ${file}`)
    }
  }

  for (const entry of await readdir(assets, { withFileTypes: true })) {
    if (entry.name !== 'generated' && !mediaDirectories.has(entry.name)) continue
    if (entry.isDirectory()) await walk(entry.name)
    else errors.push(`Asset directory must be a regular directory: ${entry.name}`)
  }
  return files
}

export async function audit({ root = '.' }: { root?: string } = {}): Promise<AuditReport> {
  const errors: string[] = []
  const warnings: string[] = []
  const assets = join(root, 'src/assets')
  try {
    const registry: unknown = JSON.parse(await readFile(join(assets, 'registry.json'), 'utf8'))
    if (!Array.isArray(registry)) throw new Error('registry.json must contain an array')

    const files = await findAssets(assets, errors)
    const ids = new Set<string>()
    const registeredFiles = new Set<string>()

    for (const [index, entry] of registry.entries()) {
      if (!isAssetEntry(entry)) {
        errors.push(`Invalid registry entry at index ${index}`)
        continue
      }

      if (ids.has(entry.id)) errors.push(`Duplicate asset ID: ${entry.id}`)
      if (registeredFiles.has(entry.file)) errors.push(`Duplicate registered file: ${entry.file}`)
      ids.add(entry.id)
      registeredFiles.add(entry.file)

      const generated = entry.id.startsWith('generated.')
      if (!(generated ? entry.license === projectOwned : importedLicences.has(entry.license))) {
        errors.push(`Asset ${entry.id} has unknown licence "${entry.license}"`)
      } else if (generated && (entry.author !== 'ECOCRAYON WORLD' || !projectSource.test(entry.source))) {
        errors.push(`Asset ${entry.id} may use ${projectOwned} only with an original project source and author`)
      } else if (entry.attributionRequired !== (entry.license === 'CC-BY-4.0')) {
        errors.push(`Asset ${entry.id} has incorrect attributionRequired for ${entry.license}`)
      }
      if (!isAssetPath(entry.file, generated)) {
        errors.push(`Invalid asset path for ${entry.id}: ${entry.file}`)
        continue
      }
      if (!files.has(entry.file)) {
        errors.push(`Missing asset file: ${entry.file}`)
        continue
      }

      const bytes = await readFile(join(assets, entry.file))
      if (createHash('sha256').update(bytes).digest('hex') !== entry.sha256.toLowerCase()) {
        errors.push(`Asset hash mismatch: ${entry.file}`)
      }
      if (entry.file.toLowerCase().endsWith('.glb') && bytes.length > maxGlbBytes) {
        errors.push(`Asset exceeds the 1.5 MB GLB budget: ${entry.file}`)
      }
    }

    for (const file of [...files].sort()) {
      if (!registeredFiles.has(file)) errors.push(`Asset missing registry entry: ${file}`)
    }
  } catch (error) {
    errors.push(`Cannot audit assets: ${error instanceof Error ? error.message : String(error)}`)
  }
  return { ok: errors.length === 0, errors, warnings }
}
