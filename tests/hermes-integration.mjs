// Optional integration check against a local upstream Hermes checkout with its
// normal node_modules installed. All generated code lives in a temporary folder.
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import plugin from '../desktop/plugin.js'

const source = process.env.HERMES_SOURCE
if (!source) throw new Error('Set HERMES_SOURCE to the upstream Hermes checkout')
const root = path.resolve(source)
// npm hoists esbuild to the root, pnpm keeps it in the Desktop workspace.
const bundlers = ['node_modules', 'apps/desktop/node_modules'].map(dir => path.join(root, dir, 'esbuild/lib/main.js'))
const present = await Promise.all(bundlers.map(file => fs.access(file).then(() => true, () => false)))
const {build} = await import(pathToFileURL(bundlers[Math.max(0, present.indexOf(true))]).href)
const temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'hermes-uk-integration-'))
try {
  const alias = {'@': path.join(root, 'apps/desktop/src')}
  alias['@hermes/shared'] = path.join(root, 'apps/shared/src/index.ts')
  for (const file of ['ansi','billing-types','color','i18n','translucency']) {
    alias[`@hermes/shared/${file}`] = path.join(root, `apps/shared/src/${file}.ts`)
  }
  const outfile = path.join(temporary, 'registry.mjs')
  const registry = path.join(root, 'apps/desktop/src/i18n/registry.ts')
  const english = path.join(root, 'apps/desktop/src/i18n/en.ts')
  const languages = path.join(root, 'apps/desktop/src/i18n/languages.ts')
  await build({stdin: {contents: `export * from ${JSON.stringify(registry)}; export {en} from ${JSON.stringify(english)}; export {normalizeLocale,isSupportedLocaleValue} from ${JSON.stringify(languages)};`, resolveDir:root},
    bundle:true, format:'esm', platform:'node', target:'node22', alias, outfile, logLevel:'silent'})
  const api = await import(pathToFileURL(outfile).href)
  api.resetAppLocaleRegistry()
  plugin.register({i18n: {registerAppLocale: (id, value) => api.registerAppLocale(id, value, `plugin:${plugin.id}`)}})
  assert.equal(api.isSupportedLocaleValue('uk'), true)
  assert.equal(api.normalizeLocale('uk'), 'uk')
  assert.equal(api.normalizeLocale('en'), 'en')
  const reference = JSON.parse(await fs.readFile(new URL('./reference/desktop.json', import.meta.url), 'utf8'))
  const read = (tree, parts) => parts.reduce((node, key) => node?.[key], tree)
  for (const mode of ['no-backend', 'backend-first', 'backend-last']) {
    api.resetAppLocaleRegistry()
    const backend = {'sidebar.nav.capabilities':'Можливості', 'sidebar.nav.new-session':'Новий сеанс'}
    const register = () => plugin.register({i18n:{registerAppLocale:(id,value) => api.registerAppLocale(id,value,`plugin:${plugin.id}`)}})
    if (mode === 'backend-first') api.registerAppLocale('uk', {translations:backend}, 'backend')
    register()
    if (mode === 'backend-last') api.registerAppLocale('uk', {translations:backend}, 'backend')
    const resolved = api.resolveTranslations('uk')
    for (const [key, item] of Object.entries(reference)) {
      const actual = read(resolved, item.path)
      // The redesigned shell formats `redesign.*` pack strings itself and ignores functions there.
      const expected = item.path[0] === 'redesign' && item.type === 'function' ? 'string' : item.type
      assert.equal(Array.isArray(actual) ? 'array' : typeof actual, expected, `${mode}: ${key}`)
    }
    assert.equal(resolved.sidebar.nav.capabilities, 'Можливості')
    assert.match(resolved.intro.stock.none[0], /^Опишіть/)
    assert.match(resolved.composer.newSessionPlaceholders[0], /^Що/)
    assert.match(resolved.desktop.yoloSystem(false), /вимкнено/)
    assert.match(resolved.firstRun.useName('Приклад'), /Приклад/)
    assert.ok(!resolved.firstRun.useName('Приклад').includes('{0}'))
    console.log(`PASS: upstream Desktop registry, ${mode}, ${Object.keys(reference).length} entry types`)
  }
} finally {
  await fs.rm(temporary, {recursive:true, force:true})
}
