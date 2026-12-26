import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { config } from './wildfind.config.js'

// The database and uploaded photos. Vite would otherwise serve them like any file in the project.
const PRIVATE_FILES = ['**/data/**']

const kebabCase = (name) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)

const escapeHtml = (text) =>
  text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`)

// Puts the name, logo, colours and background of wildfind.config.js in index.html, so every
// stylesheet can use them: colors.primaryStrong becomes --color-primary-strong.
const branding = {
  name: 'branding',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => {
      const colors = Object.entries(config.colors).map(
        ([name, value]) => `--color-${kebabCase(name)}: ${value};`
      )
      const theme = [...colors, `--background-image: url("${config.background}");`].join(' ')
      return html
        .replace('%NAME%', () => escapeHtml(config.name))
        .replace('%LOGO%', () => escapeHtml(config.logo))
        .replace('%THEME%', () => `:root { ${theme} }`)
    },
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), branding],
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', ...PRIVATE_FILES] },
    watch: { ignored: PRIVATE_FILES },
  },
})
