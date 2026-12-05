import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const deviconRoot = resolve(root, 'node_modules', 'devicon', 'icons')
const simpleIconsRoot = resolve(root, 'node_modules', 'simple-icons')
const outputRoot = resolve(root, 'public', 'skill-icons')

const iconSources = [
  { slug: 'java', devicon: 'java' },
  { slug: 'javascript', devicon: 'javascript' },
  { slug: 'typescript', devicon: 'typescript' },
  { slug: 'php', devicon: 'php' },
  { slug: 'csharp', devicon: 'csharp' },
  { slug: 'cplusplus', devicon: 'cplusplus' },
  { slug: 'dart', devicon: 'dart' },
  { slug: 'react', devicon: 'react' },
  { slug: 'vuejs', devicon: 'vuejs' },
  { slug: 'vuetify', devicon: 'vuetify', fallback: 'vuetify' },
  { slug: 'nodejs', devicon: 'nodejs' },
  { slug: 'supabase', devicon: 'supabase', fallback: 'supabase' },
  { slug: 'html5', devicon: 'html5' },
  { slug: 'css3', devicon: 'css3' },
  { slug: 'arduino', devicon: 'arduino' },
  { slug: 'espressif', simpleIcon: 'espressif' },
  { slug: 'raspberrypi', devicon: 'raspberrypi', fallback: 'raspberrypi' },
  { slug: 'git', devicon: 'git' },
  { slug: 'github', devicon: 'github', fallback: 'github' },
  { slug: 'flutter', devicon: 'flutter' },
  { slug: 'googlegemini', simpleIcon: 'googlegemini' },
  { slug: 'claude', simpleIcon: 'claude' },
  { slug: 'githubcopilot', simpleIcon: 'githubcopilot' },
]

const simpleIconsData = JSON.parse(
  await readFile(resolve(simpleIconsRoot, 'data', 'simple-icons.json'), 'utf8'),
)
const simpleIconsBySlug = new Map(simpleIconsData.map((icon) => [icon.slug, icon]))

await mkdir(outputRoot, { recursive: true })

const missing = []

for (const item of iconSources) {
  const destination = resolve(outputRoot, `${item.slug}.svg`)
  const deviconPath = item.devicon
    ? resolve(deviconRoot, item.devicon, `${item.devicon}-original.svg`)
    : null

  if (deviconPath) {
    try {
      await copyFile(deviconPath, destination)
      console.log(`Copied Devicon ${item.devicon} -> ${item.slug}.svg`)
      continue
    } catch (error) {
      if (error.code !== 'ENOENT' || !item.fallback) {
        missing.push(`${item.slug}: Devicon source not found (${deviconPath})`)
        continue
      }
      console.warn(`Devicon ${item.devicon} missing; using Simple Icons ${item.fallback}.`)
    }
  }

  const simpleSlug = item.simpleIcon ?? item.fallback
  const metadata = simpleSlug ? simpleIconsBySlug.get(simpleSlug) : null
  const simplePath = simpleSlug ? resolve(simpleIconsRoot, 'icons', `${simpleSlug}.svg`) : null

  if (!metadata || !simplePath) {
    missing.push(`${item.slug}: no Simple Icons source or metadata for ${simpleSlug ?? 'fallback'}`)
    continue
  }

  try {
    const source = await readFile(simplePath, 'utf8')
    if (!/<svg\b/.test(source)) throw new Error('Source does not contain an SVG root')
    const colored = source.replace(/<svg\b/, `<svg fill="#${metadata.hex}"`)
    await writeFile(destination, colored, 'utf8')
    console.log(`Copied Simple Icon ${simpleSlug} (#${metadata.hex}) -> ${item.slug}.svg`)
  } catch (error) {
    missing.push(`${item.slug}: could not read Simple Icons source (${simplePath}): ${error.message}`)
  }
}

if (missing.length) {
  console.error('Missing skill icon sources:')
  for (const item of missing) console.error(`- ${item}`)
  process.exitCode = 1
} else {
  console.log(`Generated ${iconSources.length} local skill logos in public/skill-icons.`)
}
