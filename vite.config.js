import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'

const galleries = {
  BrandIdentity: 'Brand Identity',
  DigitalDesign: 'Digital Design',
  Poster: 'Poster',
  SocialMediaDesign: 'Social Media Design',
}

// Rebuild the catalogue from the files present at startup or deployment.
function catalogue() {
  const entries = []
  for (const [folder, category] of Object.entries(galleries)) {
    const dir = join(process.cwd(), 'public', 'image', folder)
    const files = readdirSync(dir).filter(name => /\.(png|jpe?g|webp|avif)$/i.test(name))
      .sort((a, b) => a.localeCompare(b, 'it', { numeric: true }))
    const seen = new Set()
    for (const name of files) {
      const digest = createHash('sha256').update(readFileSync(join(dir, name))).digest('hex')
      if (seen.has(digest)) continue
      seen.add(digest)
      entries.push({
        id: folder + '-' + digest,
        digest, category,
        title: category + ' ' + String(seen.size).padStart(2, '0'),
        image: '/image/' + folder + '/' + encodeURIComponent(name),
      })
    }
  }
  return entries
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'portfolio-gallery',
      resolveId(id) {
        if (id === 'virtual:gallery') return '\0virtual:gallery'
      },
      load(id) {
        if (id === '\0virtual:gallery') return 'export default ' + JSON.stringify(catalogue())
      },
    },
  ],
})
