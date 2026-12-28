import { legalPlayerCounts, listOptions, optionValueKey, optionValueOf, optionValueSpecs, resolveOptions } from '@gamepark/rules-api'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { SkyTeamOptionsSpecV2 as spec } from '../SkyTeamOptions'

const publicFolder = fileURLToPath(new URL('../../../app/public', import.meta.url))
const folder = `${publicFolder}/options`
const readJson = (file: string) => JSON.parse(readFileSync(`${folder}/${file}`, 'utf8'))

/** Keys that must have a text, then those that may have one: the platform derives them from the spec */
const required: string[] = (spec.rules ?? []).map((rule) => rule.message)
const optional: string[] = []
const illustrated: string[] = []
for (const { key, option } of listOptions(spec)) {
  required.push(`option.${key}`)
  optional.push(`option.${key}.help`, `option.${key}.warn`)
  illustrated.push(`option.${key}`)
  for (const { value } of optionValueSpecs(option)) {
    const valueKey = `option.${key}.${optionValueKey(value)}`
    illustrated.push(valueKey)
    if (option.kind === 'boolean') continue
    required.push(valueKey)
    optional.push(`${valueKey}.help`)
  }
}
for (const concept of ['identities', 'teams'] as const) {
  const values = spec[concept]?.values
  if (!values) continue
  const valueKeys = values.map((value) => `${concept}.${optionValueKey(optionValueOf(value))}`)
  required.push(concept, ...valueKeys)
  optional.push(`${concept}.help`)
  illustrated.push(...valueKeys)
}

/** Real size of a WebP or a PNG, read in its header */
const imageSize = (file: string) => {
  const data = readFileSync(file)
  if (data.toString('latin1', 1, 4) === 'PNG') return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) }
  const format = data.toString('latin1', 12, 16)
  if (format === 'VP8X') return { width: data.readUIntLE(24, 3) + 1, height: data.readUIntLE(27, 3) + 1 }
  if (format === 'VP8L') return { width: (data.readUInt32LE(21) & 0x3fff) + 1, height: ((data.readUInt32LE(21) >>> 14) & 0x3fff) + 1 }
  if (format === 'VP8 ') return { width: data.readUInt16LE(26) & 0x3fff, height: data.readUInt16LE(28) & 0x3fff }
  throw new Error(`${file}: use WebP or PNG`)
}

describe('Options', () => {
  it('can be resolved at every table size', () => {
    for (const count of legalPlayerCounts(spec)) expect(resolveOptions(spec, {}, count).issues, `${count} players`).toEqual([])
  })

  it.each(readdirSync(folder).filter((file) => /^[a-z]{2}\.json$/.test(file)))('%s has every text and no other', (file) => {
    const texts = readJson(file)
    expect(required.filter((key) => !texts[key])).toEqual([])
    expect(Object.keys(texts).filter((key) => !required.includes(key) && !optional.includes(key))).toEqual([])
  })

  it.each(readdirSync(folder).filter((file) => /^[a-z]{2}\.json$/.test(file)))('%s names each scenario differently', (file) => {
    const names = Object.entries(readJson(file)).flatMap(([key, text]) => (/^option\.scenario\.[a-z-]+$/.test(key) ? [text] : []))
    expect(new Set(names).size).toBe(names.length)
  })

  it('images.json: known keys, existing files, real sizes, every identity', () => {
    const images: Record<string, { src: string; width: number; height: number }> = readJson('images.json')
    expect(Object.keys(images).filter((key) => !illustrated.includes(key))).toEqual([])
    expect(illustrated.filter((key) => !key.startsWith('option.') && !images[key])).toEqual([])
    for (const [key, { src, width, height }] of Object.entries(images)) {
      expect(existsSync(publicFolder + src), `${key}: ${src}`).toBe(true)
      expect({ key, width, height }).toEqual({ key, ...imageSize(publicFolder + src) })
    }
  })
})
