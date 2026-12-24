// Writes the rendered page into docs/index.html, so it shows before (or without) JavaScript.
import { readFileSync, writeFileSync, rmSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const { render } = await import(pathToFileURL(resolve('.ssr/entry-server.js')).href)
const file = resolve('docs/index.html')
const slot = '<div id="root"></div>'
const html = readFileSync(file, 'utf8')
if (!html.includes(slot)) throw new Error(`"${slot}" not found in docs/index.html`)

writeFileSync(file, html.replace(slot, () => `<div id="root">${render()}</div>`))
rmSync(resolve('.ssr'), { recursive: true, force: true })
console.log('prerendered docs/index.html')
