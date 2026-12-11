import { spawnSync } from 'node:child_process'
import { cp, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import { expect, it } from 'vitest'
import { audit } from '../../../scripts/audit-assets.js'
import { getAsset, UnknownAssetError } from '../../../src/engine/assets/registry'
import type { AssetEntry } from '../../../src/engine/assets/registry'
import { useRegisteredAsset } from '../../../src/engine/assets/useRegisteredAsset'

const failures = [
  ['missing', /missing registry entry.*unregistered\.gltf/],
  ['bad-license', /unknown licence.*unknown/],
  ['bad-hash', /hash mismatch.*fixture\.gltf/],
] as const

it.each(failures)('rejects the %s asset fixture', async (name, message) => {
  const root = `tests/fixtures/assets-${name}`
  const report = await audit({ root })
  expect(report.ok).toBe(false)
  expect(report.errors).toHaveLength(1)
  expect(report.errors[0]).toMatch(message)

  const cli = spawnSync(process.execPath, ['scripts/audit-assets.mjs', root], { encoding: 'utf8' })
  expect(cli.status).toBe(1)
  expect(cli.stderr).toMatch(message)
})

it('verifies the project-owned descriptors in the production registry', async () => {
  await expect(audit()).resolves.toEqual({ ok: true, errors: [], warnings: [] })
  for (const id of ['player', 'hero.school', 'hero.garden', 'hero.factory', 'hero.studio', 'hero.gallery']) {
    expect(getAsset(`generated.${id}`).license).toBe('PROJECT-OWNED-UNLICENSED')
  }
})

it('names an unknown ID in the lookup error', () => {
  expect(() => getAsset('toString')).toThrow(UnknownAssetError)
  expect(() => useRegisteredAsset('generated.palyer')).toThrow(/generated\.palyer.*registry/)
})

it('resolves a generated ID to its descriptor in development', async () => {
  const url = new URL(useRegisteredAsset('generated.player'))
  expect(url.pathname).toMatch(/\/src\/assets\/generated\/player\.json$/)
  const descriptor: unknown = JSON.parse(await readFile(url, 'utf8'))
  expect(descriptor).toMatchObject({ id: 'generated.player' })
})

it('resolves hashed URLs after building with a relative base', async () => {
  const root = await mkdtemp(join(tmpdir(), 'ecocrayon-assets-'))
  try {
    const fixtureAssets = 'tests/fixtures/assets-bad-license/src/assets'
    const fixtureModel = join(fixtureAssets, 'models/fixture.gltf')
    await cp('src/engine/assets', join(root, 'src/engine/assets'), { recursive: true })
    await cp('src/assets', join(root, 'src/assets'), { recursive: true })
    await mkdir(join(root, 'src/assets/models/nested'), { recursive: true })
    await cp(fixtureModel, join(root, 'src/assets/models/nested/fixture.gltf'))
    const registry = JSON.parse(await readFile(join(root, 'src/assets/registry.json'), 'utf8')) as AssetEntry[]
    const [fixture] = JSON.parse(await readFile(join(fixtureAssets, 'registry.json'), 'utf8')) as [AssetEntry]
    registry.push({ ...fixture, file: 'models/nested/fixture.gltf', license: 'CC0-1.0' })
    await writeFile(join(root, 'src/assets/registry.json'), JSON.stringify(registry))
    await expect(audit({ root })).resolves.toEqual({ ok: true, errors: [], warnings: [] })
    await writeFile(join(root, 'package.json'), '{"type":"module"}')
    await writeFile(join(root, 'entry.ts'), "export { assetUrl } from './src/engine/assets/registry'")

    await build({
      root,
      configFile: false,
      base: './',
      logLevel: 'error',
      build: {
        assetsInlineLimit: 0,
        rollupOptions: {
          input: join(root, 'entry.ts'),
          preserveEntrySignatures: 'strict',
          output: { entryFileNames: 'entry.js' },
        },
      },
    })

    const entry = pathToFileURL(join(root, 'dist/entry.js')).href
    const probe = spawnSync(process.execPath, ['--input-type=module', '-e', `
      const { assetUrl } = await import(${JSON.stringify(entry)})
      console.log(assetUrl('fixture.model'))
      console.log(assetUrl('generated.player'))
    `], { encoding: 'utf8' })
    expect(probe.stderr).toBe('')
    expect(probe.status).toBe(0)
    const [modelUrl, descriptorUrl] = probe.stdout.trim().split('\n').map((url) => new URL(url))
    expect(modelUrl?.pathname).toMatch(/\/dist\/assets\/fixture-[\w-]+\.gltf$/)
    expect(descriptorUrl?.pathname).toMatch(/\/dist\/assets\/player-[\w-]+\.json$/)
    expect(await readFile(modelUrl!, 'utf8')).toBe(await readFile(fixtureModel, 'utf8'))
    expect(await readFile(descriptorUrl!, 'utf8')).toBe(await readFile('src/assets/generated/player.json', 'utf8'))
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
