import {
  useCallback,
  forwardRef,
  useImperativeHandle,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'

const BASE = import.meta.env.BASE_URL
const ALWAYS_WALK = false

/* ───────────────────────── Icons ───────────────────────── */

type IconProps = {
  children: ReactNode
  size?: number
}

function Icon({ children, size = 20 }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
      xmlns="http://www.w3.org/2000/svg"
    >
      {children}
    </svg>
  )
}

const MailIcon = ({ size = 20 }: { size?: number }) => (
  <Icon size={size}>
    <rect height="15" rx="1.5" stroke="currentColor" strokeWidth="2" width="19" x="2.5" y="4.5" />
    <path d="m4 7 8 6 8-6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
  </Icon>
)

const ArrowIcon = () => (
  <Icon size={16}>
    <path d="M5 12h14M14 7l5 5-5 5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
  </Icon>
)

const ExternalIcon = () => (
  <Icon size={16}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
  </Icon>
)

const ExpandIcon = () => (
  <Icon size={16}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
  </Icon>
)

const ChevronIcon = () => (
  <Icon size={18}>
    <path d="m6 9 6 6 6-6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" />
  </Icon>
)

const PinIcon = () => (
  <Icon size={18}>
    <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" stroke="currentColor" strokeWidth="2" />
    <circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="2" />
  </Icon>
)

const DownloadIcon = () => (
  <Icon size={18}>
    <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 20h14" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
  </Icon>
)

/* ───────────────────────── Data ───────────────────────── */

const roles = ['Web Developer', 'Software Developer', 'Problem Solver']
const heroPhotos = [
  { src: `${BASE}hero/dessery.webp`, alt: 'Dessery pop cake shop website', caption: 'Dessery — Pop cake shop website' },
  { src: `${BASE}hero/fact-or-fiction.webp`, alt: 'Daily Bugle Fact or Fiction quiz stats', caption: 'Fact or Fiction — Daily Bugle Blog App' },
  { src: `${BASE}hero/cherry-water-site.webp`, alt: 'Cherry Water Refilling Station website', caption: 'Cherry Water — Station website' },
  { src: `${BASE}hero/stop-look-listen.webp`, alt: "STOP.LOOK'nLiSTEN vehicle log dashboard", caption: "STOP.LOOK'nLiSTEN — RFID logs" },
  { src: `${BASE}hero/cherry-water-dashboard.webp`, alt: 'Cherry Water sales dashboard', caption: 'Cherry Water —  POS and bookkeeping app' },
]

/**
 * SKILLS
 * `level` is 1–5 (Learning → Expert). Adjust these to match how you honestly rate yourself —
 * the blurbs are written from your resume, so edit them in your own voice.
 */
type SkillCategory = 'Code' | 'Web' | 'Hardware' | 'Tools'
type SkillGeneric = 'database' | 'api' | 'chip' | 'network' | 'pulse' | 'headset'
type Skill = {
  name: string
  glyph: string
  icon?: string
  generic?: SkillGeneric
  accent: string
  related: string[]
  category: SkillCategory
  level: 1 | 2 | 3 | 4 | 5
  blurb: string
  goodFor: string[]
}

const levelNames = ['', 'Learning', 'Familiar', 'Skilled', 'Advanced', 'Expert']
const skillCategories: SkillCategory[] = ['Code', 'Web', 'Hardware', 'Tools']
const skillIcon = (slug: string) => `${BASE}skill-icons/${slug}.svg`

const skills: Skill[] = [
  // Code
  { name: 'Java', glyph: 'JA', icon: skillIcon('java'), accent: '#E76F00', related: ['C#', 'C++'], category: 'Code', level: 2, blurb: 'Object-oriented programming and the logic behind it — classes, data structures, and clean problem solving.', goodFor: ['Core logic', 'OOP', 'Algorithms'] },
  { name: 'JavaScript', glyph: 'JS', icon: skillIcon('javascript'), accent: '#F7DF1E', related: ['TypeScript', 'React', 'Node.js'], category: 'Code', level: 3, blurb: 'The language of the web. I use it to make pages respond, handle data, and connect front ends to APIs.', goodFor: ['Interactivity', 'DOM', 'Async code'] },
  { name: 'TypeScript', glyph: 'TS', icon: skillIcon('typescript'), accent: '#3178C6', related: ['React', 'JavaScript', 'Node.js'], category: 'Code', level: 2, blurb: 'JavaScript with guard rails. Types help me catch mistakes early and keep bigger projects readable.', goodFor: ['Type safety', 'React apps', 'Refactoring'] },
  { name: 'PHP', glyph: 'PH', icon: skillIcon('php'), accent: '#777BB4', related: ['SQL', 'HTML5', 'REST APIs'], category: 'Code', level: 2, blurb: 'Server-side scripting for web apps — forms, sessions, logins, and talking to a database.', goodFor: ['Back end', 'Forms & auth', 'CRUD apps'] },
  { name: 'C#', glyph: 'C#', icon: skillIcon('csharp'), accent: '#9B4F96', related: ['Java', 'C++'], category: 'Code', level: 2, blurb: 'A strongly typed, object-oriented language for application logic and desktop software.', goodFor: ['Desktop apps', 'OOP', 'Structured code'] },
  { name: 'C++', glyph: 'C+', icon: skillIcon('cplusplus'), accent: '#00599C', related: ['Arduino', 'Microprocessors'], category: 'Code', level: 2, blurb: 'Closer to the metal. Handy for performance-minded code and for understanding what hardware is really doing.', goodFor: ['Embedded', 'Performance', 'Fundamentals'] },
  { name: 'SQL', glyph: 'SQ', generic: 'database', accent: '#E5A83F', related: ['PHP', 'Supabase'], category: 'Code', level: 3, blurb: 'Designing tables and asking databases the right questions — queries, joins, and keeping records tidy.', goodFor: ['Queries', 'Schema design', 'Data records'] },
  { name: 'Dart', glyph: 'DA', icon: skillIcon('dart'), accent: '#0175C2', related: ['Flutter'], category: 'Code', level: 3, blurb: 'The language behind Flutter. I use it for mobile app screens and the logic that drives them.', goodFor: ['Flutter', 'Mobile apps', 'UI logic'] },

  // Web
  { name: 'React', glyph: 'RE', icon: skillIcon('react'), accent: '#61DAFB', related: ['TypeScript', 'JavaScript', 'REST APIs'], category: 'Web', level: 3, blurb: 'Component-based interfaces. I like building small reusable pieces and composing them into whole pages — this portfolio is one.', goodFor: ['Components', 'State', 'Single-page apps'] },
  { name: 'Vue.js', glyph: 'VU', icon: skillIcon('vuejs'), accent: '#42B883', related: ['Vuetify', 'JavaScript'], category: 'Web', level: 2, blurb: 'An approachable framework for reactive interfaces that stay easy to read and maintain.', goodFor: ['Reactive UI', 'Dashboards', 'Rapid builds'] },
  { name: 'Vuetify', glyph: 'VF', icon: skillIcon('vuetify'), accent: '#1867C0', related: ['Vue.js', 'CSS3'], category: 'Web', level: 2, blurb: 'Material-style component library for Vue. Gets polished, consistent interfaces on screen fast.', goodFor: ['UI kits', 'Forms & tables', 'Consistency'] },
  { name: 'Node.js', glyph: 'ND', icon: skillIcon('nodejs'), accent: '#5FA04E', related: ['JavaScript', 'REST APIs', 'Supabase'], category: 'Web', level: 3, blurb: 'JavaScript on the server — small services, tooling, and the glue between front end and data.', goodFor: ['APIs', 'Tooling', 'Scripts'] },
  { name: 'REST APIs', glyph: 'AP', generic: 'api', accent: '#3F7355', related: ['Node.js', 'Supabase', 'PHP'], category: 'Web', level: 4, blurb: 'Designing and consuming endpoints. JSON over HTTP is how most of my apps talk to each other.', goodFor: ['JSON', 'HTTP', 'Integrations'] },
  { name: 'Supabase', glyph: 'SB', icon: skillIcon('supabase'), accent: '#3ECF8E', related: ['SQL', 'REST APIs', 'React'], category: 'Web', level: 3, blurb: 'An open-source backend with Postgres, auth, and storage — lets me ship a full app without running servers.', goodFor: ['Auth', 'Database', 'Storage'] },
  { name: 'HTML5', glyph: 'H5', icon: skillIcon('html5'), accent: '#E34F26', related: ['CSS3', 'JavaScript'], category: 'Web', level: 5, blurb: 'The structure of every page. I care about semantic, accessible markup before anything else.', goodFor: ['Semantics', 'Accessibility', 'Structure'] },
  { name: 'CSS3', glyph: 'C3', icon: skillIcon('css3'), accent: '#1572B6', related: ['HTML5', 'Vuetify'], category: 'Web', level: 4, blurb: 'Layout, color, and motion. Grid, flexbox, and small details that make an interface feel considered.', goodFor: ['Responsive layout', 'Animation', 'Theming'] },

  // Hardware
  { name: 'Arduino', glyph: 'AR', icon: skillIcon('arduino'), accent: '#00979D', related: ['C++', 'ESP32'], category: 'Hardware', level: 3, blurb: 'Microcontroller prototyping — reading sensors, driving outputs, and getting ideas into the physical world.', goodFor: ['Sensors', 'Prototyping', 'Automation'] },
  { name: 'ESP32', glyph: 'ES', icon: skillIcon('espressif'), accent: '#E7352C', related: ['Arduino', 'Networking', 'C++'], category: 'Hardware', level: 4, blurb: 'A Wi-Fi and Bluetooth microcontroller that makes IoT builds practical and affordable.', goodFor: ['IoT', 'Wireless', 'Connected devices'] },
  { name: 'Raspberry Pi', glyph: 'PI', icon: skillIcon('raspberrypi'), accent: '#C51A4A', related: ['Networking', 'Microprocessors'], category: 'Hardware', level: 2, blurb: 'A tiny Linux computer for projects that need more brains than a microcontroller.', goodFor: ['Linux', 'Prototypes', 'Local servers'] },
  { name: 'Microprocessors', glyph: 'MP', generic: 'chip', accent: '#D27560', related: ['C++', 'Arduino'], category: 'Hardware', level: 3, blurb: 'Understanding how processors fetch, decode, and execute — the foundation under every line of code.', goodFor: ['Architecture', 'Low-level', 'Fundamentals'] },
  { name: 'Networking', glyph: 'NW', generic: 'network', accent: '#5A7FA0', related: ['ESP32', 'Diagnostics'], category: 'Hardware', level: 2, blurb: 'IP configuration, connectivity troubleshooting, and getting machines to talk to each other.', goodFor: ['IP setup', 'Connectivity', 'Troubleshooting'] },
  { name: 'Diagnostics', glyph: 'DG', generic: 'pulse', accent: '#D27560', related: ['Networking', 'Technical Support'], category: 'Hardware', level: 3, blurb: 'Failure analysis using test equipment and data — find the real cause, then fix it for good.', goodFor: ['Failure analysis', 'Test equipment', 'Root cause'] },

  // Tools
  { name: 'Git', glyph: 'GI', icon: skillIcon('git'), accent: '#F05032', related: ['GitHub'], category: 'Tools', level: 3, blurb: 'Version control for every project. Branches, commits, and the freedom to experiment safely.', goodFor: ['Branching', 'History', 'Collaboration'] },
  { name: 'GitHub', glyph: 'GH', icon: skillIcon('github'), accent: '#6E7681', related: ['Git'], category: 'Tools', level: 3, blurb: 'Where code lives and teams meet — repos, pull requests, and project hosting.', goodFor: ['Repos', 'Pull requests', 'Hosting'] },
  { name: 'Flutter', glyph: 'FL', icon: skillIcon('flutter'), accent: '#02569B', related: ['Dart'], category: 'Tools', level: 3, blurb: 'One codebase for beautiful mobile apps. Pairs with Dart for fast UI iteration.', goodFor: ['Mobile UI', 'Cross-platform', 'Hot reload'] },
  { name: 'Gemini', glyph: 'GE', icon: skillIcon('googlegemini'), accent: '#8E75B2', related: ['Claude'], category: 'Tools', level: 4, blurb: 'An AI assistant I use for brainstorming, research, and sanity-checking ideas.', goodFor: ['Brainstorming', 'Research', 'Drafting'] },
  { name: 'Claude', glyph: 'CL', icon: skillIcon('claude'), accent: '#D97757', related: ['Gemini', 'Git'], category: 'Tools', level: 4, blurb: 'My AI pair-programmer for exploring approaches, debugging, and shipping faster.', goodFor: ['Pair coding', 'Debugging', 'Prototyping'] },
  { name: 'GitHub Copilot', glyph: 'GC', icon: skillIcon('githubcopilot'), accent: '#000000', related: ['Claude', 'GitHub', 'TypeScript'], category: 'Tools', level: 4, blurb: 'An AI coding assistant I use for inline suggestions, code explanations, and speeding up implementation.', goodFor: ['Code suggestions', 'Code explanations', 'Pair programming'] },
  { name: 'Technical Support', glyph: 'TS', generic: 'headset', accent: '#A9BF5C', related: ['Networking', 'Diagnostics'], category: 'Tools', level: 3, blurb: 'Day-to-day IT support — PC and laptop setup, printers, passwords, and patient explanations.', goodFor: ['Setup', 'Troubleshooting', 'User support'] },
]

/** Project cards and viewer data. Fill liveUrl, repoUrl, and stack as projects are deployed. */
type Project = {
  id: string
  number: string
  title: string
  type: string
  category: 'Website' | 'Web app' | 'Embedded'
  description: string
  features: string[]
  accent: 'green' | 'amber'
  art: 'clinic' | 'rfid'
  stack: string[]
  embed: 'live' | 'screenshots'
  liveUrl?: string
  repoUrl?: string
  images: string[]
}

const projects: Project[] = [
  {
    id: 'dessery',
    number: '01',
    title: 'Dessery',
    type: 'Website',
    category: 'Website',
    description: 'A sweet, playful website for a pop-cake shop — menu, gallery and pre-order info in one place.',
    features: ['Menu & gallery pages', 'Pre-order details', 'Playful pastel design'],
    accent: 'amber',
    art: 'clinic',
    stack: [],
    embed: 'live',
    liveUrl: 'https://dessery-website.vercel.app/',
    repoUrl: '',
    images: [`${BASE}hero/dessery.webp`],
  },
  {
    id: 'fact-or-fiction',
    number: '02',
    title: 'Fact or Fiction',
    type: 'Web Application',
    category: 'Web app',
    description: 'A newspaper-styled quiz game where players judge headlines as fact or fiction, with accuracy and performance stats.',
    features: ['News-style quiz game', 'Accuracy & performance stats', 'Timed questions'],
    accent: 'green',
    art: 'rfid',
    stack: [],
    embed: 'live',
    liveUrl: 'https://applejuice67.github.io/blog_app/',
    repoUrl: '',
    images: [`${BASE}hero/fact-or-fiction.webp`],
  },
  {
    id: 'cherry-water-site',
    number: '03',
    title: 'Cherry Water Website',
    type: 'Website',
    category: 'Website',
    description: 'A clean brand website for a water refilling station, built to explain its services and make contact easy.',
    features: ['Branded landing page', 'Services & contact pages', 'Clear calls to action'],
    accent: 'green',
    art: 'clinic',
    stack: [],
    embed: 'live',
    liveUrl: 'https://cherry-water.vercel.app/',
    repoUrl: '',
    images: [`${BASE}hero/cherry-water-site.webp`],
  },
  {
    id: 'cherry-water-dashboard',
    number: '04',
    title: 'Cherry Water Dashboard',
    type: 'Web Application',
    category: 'Web app',
    description: 'A business dashboard for the station: orders, sales history, inventory, expenses and weekly sales at a glance.',
    features: ['Sales, orders & expenses', 'Weekly sales chart', 'Inventory & backup tools'],
    accent: 'amber',
    art: 'clinic',
    stack: [],
    embed: 'screenshots',
    liveUrl: 'https://cherry-water-management-system.vercel.app/#/dashboard',
    repoUrl: '',
    images: [`${BASE}hero/cherry-water-dashboard.webp`],
  },
  {
    id: 'stop-look-listen',
    number: '05',
    title: "STOP.LOOK'nLiSTEN",
    type: 'RFID Notification System',
    category: 'Embedded',
    description: 'A real-time vehicle monitoring system that turns RFID scans into clear visual and audio notifications.',
    features: ['Live vehicle display', 'Text & audio alerts', 'Authentication & data logs'],
    accent: 'amber',
    art: 'rfid',
    stack: [],
    embed: 'screenshots',
    liveUrl: '',
    repoUrl: '',
    images: [`${BASE}hero/stop-look-listen.webp`],
  },
]

/**
 * EXPERIENCE — listed oldest → newest, because the trail is walked from the top down.
 */
type Milestone = {
  years: string
  place: string
  title: string
  kind: 'work' | 'school'
  summary: string
  details: string[]
  tags: string[]
}

const milestones: Milestone[] = [
  {
    years: '2021 — 2025',
    place: 'Technological University of the Philippines',
    title: 'Bachelor of Engineering Technology',
    kind: 'school',
    summary: 'Major in Computer Engineering · Manila, Philippines',
    details: [
      'Major in Computer Engineering.',
      'Built academic projects including STOP.LOOK’nLiSTEN.',
    ],
    tags: ['Computer Engineering', 'Web apps', 'Embedded & IoT'],
  },
  {
    years: '2024 — 2025',
    place: 'XRC Mall Developer',
    title: 'IT Helpdesk Assistant Intern',
    kind: 'work',
    summary: 'Computer setup, IP configuration, network troubleshooting, and day-to-day user support.',
    details: [
      'Configured IP addresses, set up new computers, and supported PCs, laptops, and printers.',
      'Troubleshot internet connectivity and basic computer and network issues.',
      'Handled day-to-day IT support and helped users with password changes.',
    ],
    tags: ['IT support', 'Networking', 'Troubleshooting'],
  },
  {
    years: '2025 — 2026',
    place: 'Analog Devices',
    title: 'Equipment Maintenance Technician',
    kind: 'work',
    summary: 'Failure analysis, diagnostics, cross-functional troubleshooting, and technical documentation.',
    details: [
      'Supported failure analysis using automated test equipment and diagnostic systems.',
      'Investigated issues through troubleshooting and data analysis, then implemented fixes and workarounds.',
      'Worked with Engineering, Manufacturing, and Planning teams to keep operations efficient.',
      'Prepared technical reports and documentation, and trained new team members.',
    ],
    tags: ['Failure analysis', 'Diagnostics', 'Documentation'],
  },
]

/* ───────────────────────── Hero photo deck ───────────────────────── */

const PLAY_ENTRANCE = true
const POKES_NEEDED = 5
const POKE_WINDOW = 1200
const EGG_COOLDOWN = 5000
const HABIT_DELAY_MIN = 8000
const HABIT_DELAY_MAX = 12000
const HABIT_COOLDOWN = 8000

type HeroGuideState = 'idle' | 'habit' | 'cta' | 'wave' | 'hop' | 'egg' | 'walk'
type HeroGuideHabit = 'look-around' | 'wave' | 'stretch' | 'wander'
type HeroSlideSource = 'manual' | 'auto'
type HeroCtaName = 'explore' | 'message'
type HeroCtaPhase = 'enter' | 'leave'

const HERO_GUIDE_STATES: Record<HeroGuideState, { sheet: 'facing' | 'front' | 'cheer' | 'side'; priority: number }> = {
  idle: { sheet: 'facing', priority: 1 },
  habit: { sheet: 'facing', priority: 1.5 },
  cta: { sheet: 'cheer', priority: 1.8 },
  wave: { sheet: 'front', priority: 2 },
  hop: { sheet: 'cheer', priority: 2.5 },
  egg: { sheet: 'front', priority: 2.6 },
  walk: { sheet: 'side', priority: 3 },
}

const HERO_GUIDE_HABITS: { name: HeroGuideHabit; weight: number }[] = [
  { name: 'look-around', weight: 35 },
  { name: 'wave', weight: 25 },
  { name: 'stretch', weight: 20 },
  { name: 'wander', weight: 20 },
]

function dispatchHeroCta(name: HeroCtaName, phase: HeroCtaPhase) {
  window.dispatchEvent(new CustomEvent('hero-cta', { detail: { name, phase } }))
}

function useHeroGuide() {
  const laneRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const actorRef = useRef<HTMLDivElement>(null)
  const spriteRef = useRef<HTMLDivElement>(null)
  const emoteRef = useRef<HTMLDivElement>(null)
  const markerRef = useRef<HTMLDivElement>(null)
  const fractionRef = useRef(0.14)
  const activeStateRef = useRef<HeroGuideState>('idle')
  const facingRef = useRef<'front' | 'left' | 'right'>('front')
  const stateTransitionRef = useRef<(previous: HeroGuideState, next: HeroGuideState) => void>(() => {})
  const entrancePlayedRef = useRef(false)
  const pokeCountRef = useRef(0)
  const lastPokeTimeRef = useRef(0)
  const eggCooldownUntilRef = useRef(0)

  const setFacing = useCallback((nextFacing: 'front' | 'left' | 'right') => {
    const sprite = spriteRef.current
    if (!sprite || facingRef.current === nextFacing) return
    facingRef.current = nextFacing
    sprite.dataset.facing = nextFacing
  }, [])

  const setState = useCallback((name: HeroGuideState, force = false) => {
    const previous = activeStateRef.current
    if (!force && HERO_GUIDE_STATES[name].priority < HERO_GUIDE_STATES[previous].priority) return
    activeStateRef.current = name
    const sprite = spriteRef.current
    if (!sprite) return
    sprite.dataset.state = name
    if (actorRef.current) actorRef.current.dataset.state = name
    if (HERO_GUIDE_STATES[name].sheet === 'front' || HERO_GUIDE_STATES[name].sheet === 'cheer') {
      setFacing('front')
    }
    if (previous !== name) stateTransitionRef.current(previous, name)
  }, [setFacing])

  useEffect(() => {
    const lane = laneRef.current
    const strip = stripRef.current
    const actor = actorRef.current
    const sprite = spriteRef.current
    const emote = emoteRef.current
    const marker = markerRef.current
    if (!lane || !strip || !actor || !sprite || !emote || !marker) return

    const guideEmoteRightExtent = 10 + 16 * 1.15
    const setEmoteVisible = (visible: boolean) => {
      if (visible) {
        const laneRight = lane.getBoundingClientRect().right
        const actorLeft = actor.getBoundingClientRect().left
        const px = Number.parseFloat(getComputedStyle(actor).getPropertyValue('--px'))
        emote.dataset.placement = actorLeft + guideEmoteRightExtent * px > laneRight ? 'left' : 'right'
      }
      emote.dataset.visible = String(visible)
    }

    setState('idle', true)
    actor.removeAttribute('data-habit')
    actor.dataset.teleporting = 'false'
    setFacing('front')

    const coarsePointer = window.matchMedia('(pointer: coarse)')
    const finePointer = window.matchMedia('(pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const smallScreen = window.matchMedia('(max-width: 600px)')
    const hero = lane.closest<HTMLElement>('.hero')
    let bounds = sprite.getBoundingClientRect()
    let isHovered = false
    let hoverWaveActive = false
    let isAlert = false
    let pageVisible = !document.hidden
    let heroVisible = false
    let heroEntranceVisible = false
    const entranceActiveRef = { current: false }
    let entrancePending = PLAY_ENTRANCE && !entrancePlayedRef.current && !smallScreen.matches
    let entranceWalking = false
    let entranceSilent = false
    let entrancePhase: 'walk' | 'wave' | 'fade' | null = null
    let entranceWaitingForVisible = false
    let ctaEngaged = false
    let ctaEngagementCount = 0
    let pointerIsTouch = false
    let pointerNearGuide = false
    let hasPointerPosition = false
    let pointerX = 0
    let pointerY = 0
    let lastPointerMoveAt = 0
    let laneWidth = 0
    let laneLeft = 0
    let walkTargetFraction = fractionRef.current
    let markerTargetFraction = fractionRef.current
    let markerMode: 'hidden' | 'hover' | 'target' = 'hidden'
    let animationFrame = 0
    let walkFrame = 0
    let markerPulseFrame = 0
    let lastWalkTime = 0
    let enterTimeout = 0
    let waveTimeout = 0
    let hopTimeout = 0
    let alertTimeout = 0
    let alertFadeTimeout = 0
    let teleportTimeout = 0
    let habitScheduleTimeout = 0
    let habitActionTimeout = 0
    let entranceStartTimeout = 0
    let entranceFadeTimeout = 0
    let entranceActionTimeout = 0
    let ctaPoseTimeout = 0
    let ctaStarTimeout = 0
    let ctaStarFadeTimeout = 0
    let pokeHopTimeout = 0
    let pokeClickTimeout = 0
    let eggApexTimeout = 0
    let eggConfettiTimeout = 0
    let eggStarTimeout = 0
    let eggStarFadeTimeout = 0
    let eggPhaseTimeout = 0
    let eggFinishTimeout = 0
    let entranceFadeFrame = 0
    let touchPointerId: number | null = null
    let lastPokeStamp = -1
    let lastPokePointerId: number | null = null
    let lastPokeX = 0
    let lastPokeY = 0
    let pendingPokeClick = false
    let cooldownUntil = 0
    let lastReactionAt = 0
    let lastHabitAt = 0
    let activeHabit: HeroGuideHabit | null = null
    let previousHabit: HeroGuideHabit | null = null
    let lastCtaStartedAt = 0
    let scheduleHabitDelay = (_delay?: number, _retry?: boolean) => {}
    let resetHabitDelay = () => {}
    let cancelHabit = () => {}
    let completeHabit = () => {}
    let cancelEntrance = (_stopWalk?: boolean) => {}
    let cancelCta = () => {}
    let startEgg = () => {}
    let finishEgg = () => {}
    let clearPokeClick = () => {}
    let finishEntranceWalk = () => {}
    let maybeScheduleEntrance = () => {}
    let beginEntrance = () => {}

    const refreshBounds = () => {
      bounds = sprite.getBoundingClientRect()
    }

    const clampX = (x: number) => Math.max(laneWidth * 0.08, Math.min(laneWidth * 0.92, x))

    const applyPosition = () => {
      actor.style.left = '0px'
      actor.style.transform = `translateX(${fractionRef.current * laneWidth}px) translateX(-50%)`
    }

    const setMarkerMode = (mode: 'hidden' | 'hover' | 'target') => {
      markerMode = mode
      marker.dataset.mode = mode
    }

    const setMarkerX = (x: number) => {
      marker.style.transform = `translate(${x}px, 50%)`
    }

    const setDirection = (direction: 'left' | 'right') => {
      if (sprite.dataset.dir !== direction) sprite.dataset.dir = direction
    }

    const hideMarker = () => {
      window.cancelAnimationFrame(markerPulseFrame)
      markerPulseFrame = 0
      marker.dataset.pulsing = 'false'
      setMarkerMode('hidden')
    }

    const refreshLayout = () => {
      const laneBounds = lane.getBoundingClientRect()
      laneWidth = laneBounds.width
      laneLeft = laneBounds.left
      applyPosition()
      refreshBounds()

      if (markerMode === 'target') {
        setMarkerX(markerTargetFraction * laneWidth)
      } else if (markerMode === 'hover' && finePointer.matches) {
        setMarkerX(clampX(pointerX - laneLeft))
      }

      if (hasPointerPosition) {
        pointerNearGuide = containsPointer(140)
        if (pointerNearGuide) {
          cancelHabit()
          resetHabitDelay()
        }
      }
    }

    const containsPointer = (padding: number) =>
      pointerX >= bounds.left - padding &&
      pointerX <= bounds.right + padding &&
      pointerY >= bounds.top - padding &&
      pointerY <= bounds.bottom + padding

    const setHovered = (nextHovered: boolean) => {
      if (isHovered === nextHovered) return
      if (activeStateRef.current === 'egg') {
        isHovered = nextHovered
        return
      }
      if (nextHovered) {
        cancelEntrance(true)
        cancelCta()
        cancelHabit()
      }
      isHovered = nextHovered
      resetHabitDelay()
      if (isAlert) return
      emote.dataset.emote = 'heart'
      setEmoteVisible(nextHovered)
    }

    const updatePointerState = () => {
      animationFrame = 0
      if (activeStateRef.current === 'walk') refreshBounds()
      pointerNearGuide = containsPointer(140)
      if (pointerNearGuide) {
        cancelHabit()
        resetHabitDelay()
      }
      if (
        activeStateRef.current === 'walk' ||
        activeStateRef.current === 'egg' ||
        activeStateRef.current === 'habit' ||
        coarsePointer.matches ||
        pointerIsTouch
      ) return

      if (isHovered) {
        if (!containsPointer(24)) leaveGuide()
      } else if (containsPointer(14) && Date.now() >= cooldownUntil) {
        if (!enterTimeout) {
          enterTimeout = window.setTimeout(() => {
            enterTimeout = 0
            if (
              activeStateRef.current !== 'walk' &&
              !isHovered &&
              containsPointer(14) &&
              Date.now() >= cooldownUntil
            ) {
              startWave(3000)
            }
          }, 60)
        }
      } else {
        window.clearTimeout(enterTimeout)
        enterTimeout = 0
      }
    }

    const finishWave = () => {
      waveTimeout = 0
      hoverWaveActive = false
      if (activeStateRef.current !== 'wave') return
      setState('idle', true)
      setFacing('front')
    }

    const startWave = (duration: number) => {
      setHovered(true)
      hoverWaveActive = true
      setState('wave')
      window.clearTimeout(waveTimeout)
      waveTimeout = window.setTimeout(finishWave, duration)
    }

    const showAlert = () => {
      cancelHabit()
      cancelCta()
      window.clearTimeout(alertTimeout)
      window.clearTimeout(alertFadeTimeout)
      alertTimeout = 0
      alertFadeTimeout = 0
      isAlert = true
      emote.dataset.emote = 'alert'
      setEmoteVisible(true)
      alertTimeout = window.setTimeout(() => {
        alertTimeout = 0
        setEmoteVisible(false)
        alertFadeTimeout = window.setTimeout(() => {
          alertFadeTimeout = 0
          isAlert = false
          emote.dataset.emote = 'heart'
          setEmoteVisible(isHovered)
        }, 250)
      }, 1100)
    }

    cancelCta = () => {
      if (activeStateRef.current === 'egg') return
      window.clearTimeout(ctaPoseTimeout)
      ctaPoseTimeout = 0
      window.clearTimeout(ctaStarTimeout)
      ctaStarTimeout = 0
      window.clearTimeout(ctaStarFadeTimeout)
      ctaStarFadeTimeout = 0
      if (activeStateRef.current === 'cta') {
        setState('idle', true)
        setFacing('front')
      }
      if (emote.dataset.emote === 'star') {
        setEmoteVisible(false)
        ctaStarFadeTimeout = window.setTimeout(() => {
          ctaStarFadeTimeout = 0
          if (emote.dataset.emote === 'star') {
            emote.dataset.emote = 'heart'
            setEmoteVisible(isHovered)
          }
        }, 250)
      }
    }

    clearPokeClick = () => {
      window.clearTimeout(pokeClickTimeout)
      pokeClickTimeout = 0
      pendingPokeClick = false
      lastPokePointerId = null
    }

    const resetEggEmote = () => {
      if (emote.dataset.emote !== 'star') return
      setEmoteVisible(false)
      emote.dataset.emote = 'heart'
      setEmoteVisible(isHovered)
    }

    finishEgg = () => {
      if (activeStateRef.current !== 'egg') return
      window.clearTimeout(eggApexTimeout)
      window.clearTimeout(eggConfettiTimeout)
      window.clearTimeout(eggStarTimeout)
      window.clearTimeout(eggStarFadeTimeout)
      window.clearTimeout(eggPhaseTimeout)
      window.clearTimeout(eggFinishTimeout)
      eggApexTimeout = 0
      eggConfettiTimeout = 0
      eggStarTimeout = 0
      eggStarFadeTimeout = 0
      eggPhaseTimeout = 0
      eggFinishTimeout = 0
      actor.classList.remove('is-celebrating')
      actor.removeAttribute('data-egg-phase')
      resetEggEmote()
      eggCooldownUntilRef.current = Date.now() + EGG_COOLDOWN
      setState('idle', true)
      setFacing('front')
      resetHabitDelay()
    }

    startEgg = () => {
      cancelHabit()
      cancelCta()
      hideMarker()
      window.clearTimeout(ctaStarFadeTimeout)
      ctaStarFadeTimeout = 0
      window.clearTimeout(enterTimeout)
      window.clearTimeout(waveTimeout)
      window.clearTimeout(hopTimeout)
      window.clearTimeout(pokeHopTimeout)
      window.clearTimeout(alertTimeout)
      window.clearTimeout(alertFadeTimeout)
      enterTimeout = 0
      waveTimeout = 0
      hopTimeout = 0
      pokeHopTimeout = 0
      alertTimeout = 0
      alertFadeTimeout = 0
      hoverWaveActive = false
      isHovered = false
      isAlert = false
      touchPointerId = null
      actor.removeAttribute('data-poke')
      sprite.removeAttribute('data-poke')
      actor.classList.remove('is-celebrating')
      emote.dataset.emote = 'star'
      setEmoteVisible(false)
      setState('egg')
      setFacing('front')

      if (reducedMotion.matches) {
        actor.dataset.eggPhase = 'cheer'
        setEmoteVisible(true)
        eggStarTimeout = window.setTimeout(() => {
          eggStarTimeout = 0
          setEmoteVisible(false)
          eggStarFadeTimeout = window.setTimeout(() => {
            eggStarFadeTimeout = 0
            resetEggEmote()
          }, 250)
        }, 1150)
        eggFinishTimeout = window.setTimeout(finishEgg, 1400)
        return
      }

      actor.dataset.eggPhase = 'jumps'
      eggApexTimeout = window.setTimeout(() => {
        eggApexTimeout = 0
        if (activeStateRef.current !== 'egg') return
        actor.classList.add('is-celebrating')
        eggConfettiTimeout = window.setTimeout(() => {
          eggConfettiTimeout = 0
          actor.classList.remove('is-celebrating')
        }, 900)
        setEmoteVisible(true)
        eggStarTimeout = window.setTimeout(() => {
          eggStarTimeout = 0
          setEmoteVisible(false)
          eggStarFadeTimeout = window.setTimeout(() => {
            eggStarFadeTimeout = 0
            resetEggEmote()
          }, 250)
        }, 1450)
      }, 275)
      eggPhaseTimeout = window.setTimeout(() => {
        eggPhaseTimeout = 0
        if (activeStateRef.current === 'egg') actor.dataset.eggPhase = 'cheer'
      }, 1650)
      eggFinishTimeout = window.setTimeout(finishEgg, 2350)
    }

    const startPokeHop = () => {
      window.clearTimeout(hopTimeout)
      window.clearTimeout(pokeHopTimeout)
      hopTimeout = 0
      actor.removeAttribute('data-poke')
      sprite.removeAttribute('data-poke')
      void sprite.offsetWidth
      actor.dataset.poke = 'true'
      sprite.dataset.poke = 'true'
      setState('hop')
      setFacing('front')
      pokeHopTimeout = window.setTimeout(() => {
        pokeHopTimeout = 0
        actor.removeAttribute('data-poke')
        sprite.removeAttribute('data-poke')
        if (activeStateRef.current !== 'hop') return
        setState(isHovered && hoverWaveActive ? 'wave' : 'idle', true)
        setFacing('front')
      }, 350)
    }

    const countPoke = (event: PointerEvent): number | null => {
      const now = Date.now()
      if (event.button !== 0 || !containsPointer(6)) return null

      lastPokeStamp = event.timeStamp
      lastPokePointerId = event.pointerId
      lastPokeX = event.clientX
      lastPokeY = event.clientY
      pendingPokeClick = true
      window.clearTimeout(pokeClickTimeout)
      pokeClickTimeout = window.setTimeout(clearPokeClick, 5000)

      if (
        smallScreen.matches ||
        !pageVisible ||
        document.hidden ||
        !heroVisible ||
        entrancePending ||
        entranceActiveRef.current ||
        activeStateRef.current === 'walk' ||
        activeStateRef.current === 'egg' ||
        now < eggCooldownUntilRef.current
      ) return null

      if (now - lastPokeTimeRef.current > POKE_WINDOW) pokeCountRef.current = 0
      lastPokeTimeRef.current = now
      pokeCountRef.current += 1
      const count = pokeCountRef.current
      cancelHabit()
      resetHabitDelay()

      if (count === POKES_NEEDED) {
        pokeCountRef.current = 0
        lastPokeTimeRef.current = 0
        startEgg()
      } else if (!reducedMotion.matches) {
        if (count === 3) showAlert()
        if (!(event.pointerType === 'touch' && count === 1)) startPokeHop()
      }
      return count
    }

    const startCta = () => {
      const now = Date.now()
      if (
        !heroVisible ||
        activeStateRef.current === 'walk' ||
        HERO_GUIDE_STATES[activeStateRef.current].priority >= HERO_GUIDE_STATES.cta.priority ||
        now - lastCtaStartedAt < 800
      ) return

      lastCtaStartedAt = now
      cancelHabit()
      window.clearTimeout(alertTimeout)
      window.clearTimeout(alertFadeTimeout)
      alertTimeout = 0
      alertFadeTimeout = 0
      isAlert = false
      window.clearTimeout(ctaStarFadeTimeout)
      ctaStarFadeTimeout = 0
      emote.dataset.emote = 'star'
      setEmoteVisible(true)
      ctaStarTimeout = window.setTimeout(() => {
        ctaStarTimeout = 0
        if (emote.dataset.emote !== 'star') return
        setEmoteVisible(false)
        ctaStarFadeTimeout = window.setTimeout(() => {
          ctaStarFadeTimeout = 0
          if (emote.dataset.emote === 'star') {
            emote.dataset.emote = 'heart'
            setEmoteVisible(isHovered)
          }
        }, 250)
      }, 1000)

      if (!reducedMotion.matches) {
        setState('cta')
        ctaPoseTimeout = window.setTimeout(() => {
          ctaPoseTimeout = 0
          if (activeStateRef.current !== 'cta') return
          setState('idle', true)
          setFacing('front')
        }, 2500)
      }
    }

    const react = (source: HeroSlideSource) => {
      const now = Date.now()
      if (
        activeStateRef.current === 'hop' ||
        activeStateRef.current === 'egg' ||
        now - lastReactionAt < 700
      ) return
      lastReactionAt = now
      showAlert()

      if (source !== 'manual' || reducedMotion.matches || activeStateRef.current === 'walk') return

      setState('hop')
      hopTimeout = window.setTimeout(() => {
        hopTimeout = 0
        if (activeStateRef.current !== 'hop') return
        const nextState = isHovered && hoverWaveActive ? 'wave' : 'idle'
        setState(nextState, true)
        setFacing('front')
      }, 900)
    }

    const resetState = () => {
      setState('idle', true)
      setFacing('front')
    }

    const suspendHover = () => {
      window.clearTimeout(enterTimeout)
      enterTimeout = 0
      window.clearTimeout(waveTimeout)
      waveTimeout = 0
      hoverWaveActive = false
      setHovered(false)
    }

    const leaveGuide = () => {
      window.clearTimeout(enterTimeout)
      enterTimeout = 0
      hoverWaveActive = false
      if (isHovered) {
        setHovered(false)
        cooldownUntil = Date.now() + 1200
      }
      window.clearTimeout(waveTimeout)
      waveTimeout = 0
      if (activeStateRef.current === 'wave') {
        setState('idle', true)
        setFacing('front')
      }
    }

    const finishWalk = () => {
      walkFrame = 0
      lastWalkTime = 0
      fractionRef.current = walkTargetFraction
      applyPosition()
      refreshBounds()
      actor.dataset.teleporting = 'false'
      hideMarker()
      if (entranceWalking) {
        finishEntranceWalk()
      } else if (activeHabit === 'wander') {
        completeHabit()
      } else {
        resetState()
      }
      updatePointerState()
    }

    const stopWalking = () => {
      window.cancelAnimationFrame(walkFrame)
      walkFrame = 0
      lastWalkTime = 0
      if (activeStateRef.current === 'walk') resetState()
    }

    const animateWalk = (time: number) => {
      walkFrame = 0
      if (activeStateRef.current !== 'walk') return
      if (!lastWalkTime) lastWalkTime = time
      const deltaTime = Math.min((time - lastWalkTime) / 1000, 0.05)
      lastWalkTime = time

      if (!laneWidth) {
        finishWalk()
        return
      }

      const currentX = fractionRef.current * laneWidth
      const targetX = walkTargetFraction * laneWidth
      const distance = targetX - currentX
      const px = Number.parseFloat(getComputedStyle(actor).getPropertyValue('--px'))
      const step = 170 * (px / 3) * deltaTime
      if (Math.abs(distance) <= step) {
        finishWalk()
        return
      }

      const direction = distance < 0 ? -1 : 1
      setDirection(direction < 0 ? 'left' : 'right')
      setFacing(direction < 0 ? 'left' : 'right')
      fractionRef.current = (currentX + direction * step) / laneWidth
      applyPosition()
      walkFrame = window.requestAnimationFrame(animateWalk)
    }

    const updateTargetMarker = (x: number, pulse: boolean) => {
      setMarkerX(x)
      setMarkerMode('target')
      window.cancelAnimationFrame(markerPulseFrame)
      markerPulseFrame = 0
      marker.dataset.pulsing = 'false'
      if (pulse && !reducedMotion.matches) {
        markerPulseFrame = window.requestAnimationFrame(() => {
          markerPulseFrame = 0
          marker.dataset.pulsing = 'true'
        })
      }
    }

    const requestWalk = (clientX: number, showMarker = true): boolean => {
      const laneBounds = lane.getBoundingClientRect()
      laneWidth = laneBounds.width
      laneLeft = laneBounds.left
      if (!laneWidth) return false

      const targetX = clampX(clientX - laneLeft)
      const targetFraction = targetX / laneWidth
      const currentX = fractionRef.current * laneWidth
      if (Math.abs(targetX - currentX) <= 20) return false

      pointerX = clientX
      hasPointerPosition = true
      walkTargetFraction = targetFraction
      markerTargetFraction = targetFraction
      if (showMarker) updateTargetMarker(targetX, true)
      else hideMarker()
      suspendHover()

      if (reducedMotion.matches) {
        stopWalking()
        resetState()
        actor.dataset.teleporting = 'true'
        if (!teleportTimeout) {
          teleportTimeout = window.setTimeout(() => {
            teleportTimeout = 0
            fractionRef.current = walkTargetFraction
            applyPosition()
            refreshBounds()
            actor.dataset.teleporting = 'false'
            resetState()
            hideMarker()
            updatePointerState()
          }, 120)
        }
        return true
      }

      if (teleportTimeout) {
        window.clearTimeout(teleportTimeout)
        teleportTimeout = 0
        actor.dataset.teleporting = 'false'
      }
      if (activeStateRef.current !== 'walk') setState('walk')
      const direction = targetX < currentX ? 'left' : 'right'
      setDirection(direction)
      setFacing(direction)
      if (!walkFrame) {
        lastWalkTime = 0
        walkFrame = window.requestAnimationFrame(animateWalk)
      }
      return true
    }

    const clearHabitSchedule = () => {
      window.clearTimeout(habitScheduleTimeout)
      habitScheduleTimeout = 0
    }

    const randomHabitDelay = () => {
      const randomDelay =
        HABIT_DELAY_MIN + Math.floor(Math.random() * (HABIT_DELAY_MAX - HABIT_DELAY_MIN + 1))
      const cooldownRemaining = Math.max(0, lastHabitAt + HABIT_COOLDOWN - Date.now())
      return Math.max(randomDelay, cooldownRemaining)
    }

    const canRunHabit = () =>
      pageVisible &&
      !document.hidden &&
      heroVisible &&
      !entrancePending &&
      !entranceActiveRef.current &&
      !ctaEngaged &&
      activeStateRef.current === 'idle' &&
      !pointerNearGuide &&
      emote.dataset.visible !== 'true' &&
      Number.parseFloat(getComputedStyle(emote).opacity) <= 0.01 &&
      Date.now() - lastPointerMoveAt >= 6000

    scheduleHabitDelay = (delay = randomHabitDelay(), retry = false) => {
      clearHabitSchedule()
      if (
        !pageVisible ||
        entrancePending ||
        entranceActiveRef.current ||
        activeStateRef.current !== 'idle'
      ) return
      habitScheduleTimeout = window.setTimeout(() => {
        habitScheduleTimeout = 0
        if (!canRunHabit()) {
          scheduleHabitDelay(retry ? randomHabitDelay() : 2000, !retry)
          return
        }
        runHabit()
      }, delay)
    }

    resetHabitDelay = () => scheduleHabitDelay()

    completeHabit = () => {
      if (!activeHabit) return
      window.clearTimeout(habitActionTimeout)
      habitActionTimeout = 0
      lastHabitAt = Date.now()
      previousHabit = activeHabit
      activeHabit = null
      delete actor.dataset.habit
      if (activeStateRef.current === 'habit' || activeStateRef.current === 'walk') {
        setState('idle', true)
      }
      setFacing('front')
    }

    cancelHabit = () => {
      if (!activeHabit) return
      const wasWalking = activeHabit === 'wander' && activeStateRef.current === 'walk'
      window.clearTimeout(habitActionTimeout)
      habitActionTimeout = 0
      lastHabitAt = Date.now()
      previousHabit = activeHabit
      activeHabit = null
      delete actor.dataset.habit

      if (wasWalking) {
        window.cancelAnimationFrame(walkFrame)
        walkFrame = 0
        lastWalkTime = 0
        hideMarker()
        actor.dataset.teleporting = 'false'
        applyPosition()
        refreshBounds()
      }

      if (activeStateRef.current === 'habit' || wasWalking) {
        setState('idle', true)
        setFacing('front')
      }
    }

    const chooseHabit = (): HeroGuideHabit | null => {
      const options = HERO_GUIDE_HABITS.filter(
        ({ name }) =>
          name !== previousHabit &&
          (!reducedMotion.matches || name === 'look-around'),
      )
      const totalWeight = options.reduce((total, { weight }) => total + weight, 0)
      if (!totalWeight) return null

      let choice = Math.random() * totalWeight
      for (const option of options) {
        choice -= option.weight
        if (choice < 0) return option.name
      }
      return options[options.length - 1].name
    }

    const runHabit = () => {
      const habit = chooseHabit()
      if (!habit) {
        scheduleHabitDelay()
        return
      }

      activeHabit = habit
      actor.dataset.habit = habit
      setState('habit')

      if (habit === 'look-around') {
        setFacing('left')
        habitActionTimeout = window.setTimeout(() => {
          if (activeHabit !== 'look-around') return
          setFacing('right')
          habitActionTimeout = window.setTimeout(() => {
            if (activeHabit !== 'look-around') return
            setFacing('front')
            completeHabit()
          }, 900)
        }, 900)
      } else if (habit === 'wave') {
        setFacing('front')
        habitActionTimeout = window.setTimeout(completeHabit, 1500)
      } else if (habit === 'stretch') {
        setFacing('front')
        habitActionTimeout = window.setTimeout(completeHabit, 1200)
      } else {
        const currentX = fractionRef.current * laneWidth
        const distance = 60 + Math.random() * 80
        const direction = Math.random() < 0.5 ? -1 : 1
        let targetX = clampX(currentX + direction * distance)
        if (Math.abs(targetX - currentX) <= 20) {
          targetX = clampX(currentX - direction * distance)
        }
        if (Math.abs(targetX - currentX) <= 20 || !requestWalk(laneLeft + targetX)) {
          completeHabit()
        }
      }
    }

    const finishEntrance = () => {
      window.clearTimeout(entranceFadeTimeout)
      window.clearTimeout(entranceActionTimeout)
      entranceFadeTimeout = 0
      entranceActionTimeout = 0
      entranceActiveRef.current = false
      entranceWalking = false
      entrancePending = false
      entrancePhase = null
      entrancePlayedRef.current = true
      actor.removeAttribute('data-entrance')
      actor.style.removeProperty('opacity')
      if (activeStateRef.current !== 'idle') setState('idle', true)
      setFacing('front')
      if (!isAlert && emote.dataset.emote === 'heart') setEmoteVisible(isHovered)
      scheduleHabitDelay(6000 + Math.floor(Math.random() * 3001))
    }

    const startEntranceWave = () => {
      if (!entranceActiveRef.current) return
      if (entranceSilent || reducedMotion.matches || !heroEntranceVisible) {
        finishEntrance()
        return
      }
      entrancePhase = 'wave'
      setState('wave', true)
      setFacing('front')
      if (!isAlert) {
        emote.dataset.emote = 'heart'
        setEmoteVisible(true)
      }
      entranceActionTimeout = window.setTimeout(() => {
        entranceActionTimeout = 0
        if (!entranceActiveRef.current || entrancePhase !== 'wave') return
        finishEntrance()
      }, 1500)
    }

    const fadeInEntrance = (afterFade: () => void) => {
      entrancePhase = 'fade'
      actor.dataset.entrance = 'true'
      actor.style.opacity = '0'
      window.cancelAnimationFrame(entranceFadeFrame)
      entranceFadeFrame = window.requestAnimationFrame(() => {
        entranceFadeFrame = 0
        actor.style.opacity = '1'
      })
      entranceFadeTimeout = window.setTimeout(() => {
        entranceFadeTimeout = 0
        afterFade()
      }, 150)
    }

    finishEntranceWalk = () => {
      entranceWalking = false
      if (entranceSilent || reducedMotion.matches) {
        finishEntrance()
      } else {
        startEntranceWave()
      }
    }

    cancelEntrance = (stopWalk = true) => {
      if (!entrancePending && !entranceActiveRef.current) return
      entrancePending = false
      entrancePlayedRef.current = true
      window.clearTimeout(entranceStartTimeout)
      entranceStartTimeout = 0
      window.clearTimeout(entranceFadeTimeout)
      entranceFadeTimeout = 0
      window.clearTimeout(entranceActionTimeout)
      entranceActionTimeout = 0
      window.cancelAnimationFrame(entranceFadeFrame)
      entranceFadeFrame = 0
      const wasEntranceWalking = entranceActiveRef.current && entranceWalking
      entranceActiveRef.current = false
      entranceWalking = false
      entrancePhase = null
      actor.removeAttribute('data-entrance')
      actor.style.removeProperty('opacity')

      if (wasEntranceWalking && stopWalk) {
        window.cancelAnimationFrame(walkFrame)
        walkFrame = 0
        lastWalkTime = 0
        hideMarker()
        actor.dataset.teleporting = 'false'
        resetState()
        refreshBounds()
      } else if (activeStateRef.current === 'wave' && !hoverWaveActive) {
        resetState()
      }
      if (!isAlert && emote.dataset.emote === 'heart') setEmoteVisible(isHovered)
      if (activeStateRef.current === 'idle') {
        scheduleHabitDelay(6000 + Math.floor(Math.random() * 3001))
      }
    }

    beginEntrance = () => {
      if (
        !entrancePending ||
        entrancePlayedRef.current ||
        !pageVisible ||
        !heroEntranceVisible ||
        smallScreen.matches
      ) return

      entrancePending = false
      entrancePlayedRef.current = true
      entranceActiveRef.current = true
      entranceSilent = false
      clearHabitSchedule()
      refreshLayout()

      const copy = hero?.querySelector<HTMLElement>('.hero-copy')
      const available = copy
        ? laneLeft - copy.getBoundingClientRect().right - 8
        : -1

      fractionRef.current = 0.14
      applyPosition()
      refreshBounds()

      if (reducedMotion.matches || available < 60 || !laneWidth) {
        fadeInEntrance(() => {
          if (reducedMotion.matches) finishEntrance()
          else startEntranceWave()
        })
        return
      }

      const actorWidth = actor.getBoundingClientRect().width
      const startLeft = -Math.min(available, 140)
      fractionRef.current = (startLeft + actorWidth / 2) / laneWidth
      applyPosition()
      refreshBounds()
      fadeInEntrance(() => {})
      entrancePhase = 'walk'
      entranceWalking = true
      if (!requestWalk(laneLeft + laneWidth * 0.14, false)) {
        entranceWalking = false
        startEntranceWave()
      }
    }

    maybeScheduleEntrance = () => {
      if (
        !entrancePending ||
        entrancePlayedRef.current ||
        entranceWaitingForVisible ||
        document.readyState !== 'complete' ||
        !heroEntranceVisible ||
        smallScreen.matches ||
        !pageVisible
      ) return
      if (!entranceStartTimeout) {
        entranceStartTimeout = window.setTimeout(() => {
          entranceStartTimeout = 0
          if (!pageVisible) {
            entranceWaitingForVisible = true
            return
          }
          beginEntrance()
        }, 400)
      }
    }

    stateTransitionRef.current = (_previous, next) => {
      if (next === 'idle') {
        if (!entrancePending && !entranceActiveRef.current) scheduleHabitDelay()
      } else {
        clearHabitSchedule()
      }
    }

    const onStripPointerEnter = (event: PointerEvent) => {
      if (
        activeStateRef.current === 'egg' ||
        !finePointer.matches ||
        event.pointerType === 'touch' ||
        markerMode === 'target'
      ) return
      setMarkerX(clampX(event.clientX - laneLeft))
      setMarkerMode('hover')
    }

    const onStripPointerMove = (event: PointerEvent) => {
      if (
        activeStateRef.current === 'egg' ||
        !finePointer.matches ||
        event.pointerType === 'touch' ||
        markerMode === 'target'
      ) return
      setMarkerX(clampX(event.clientX - laneLeft))
      setMarkerMode('hover')
    }

    const onStripPointerLeave = () => {
      if (markerMode === 'hover') hideMarker()
    }

    const onStripClick = (event: MouseEvent) => {
      const isPokeClick =
        event.timeStamp === lastPokeStamp ||
        (pendingPokeClick &&
          Math.abs(event.clientX - lastPokeX) <= 10 &&
          Math.abs(event.clientY - lastPokeY) <= 10)
      if (isPokeClick) {
        clearPokeClick()
        return
      }
      if (activeStateRef.current === 'egg') return
      cancelHabit()
      resetHabitDelay()
      if (event.button !== 0) return
      cancelEntrance(false)
      cancelCta()
      pointerX = event.clientX
      pointerY = event.clientY
      requestWalk(event.clientX)
    }

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX
      pointerY = event.clientY
      lastPointerMoveAt = Date.now()
      pointerIsTouch = event.pointerType === 'touch'
      hasPointerPosition = true
      if (!animationFrame) animationFrame = window.requestAnimationFrame(updatePointerState)
    }

    const onPointerDown = (event: PointerEvent) => {
      clearPokeClick()
      lastPokeStamp = -1
      pointerX = event.clientX
      pointerY = event.clientY
      hasPointerPosition = true
      pointerNearGuide = containsPointer(140)
      if (pointerNearGuide) {
        cancelHabit()
        resetHabitDelay()
      }
      const pokeCount = countPoke(event)
      if (activeStateRef.current === 'walk') return
      if (activeStateRef.current === 'egg') return
      if (!coarsePointer.matches && event.pointerType !== 'touch') return
      pointerIsTouch = true
      if (containsPointer(14) && Date.now() >= cooldownUntil) {
        touchPointerId = event.pointerId
        if (pokeCount === null || pokeCount === 1) startWave(1500)
      }
    }

    const onPointerUp = (event: PointerEvent) => {
      if (lastPokePointerId === event.pointerId && pendingPokeClick) {
        lastPokeX = event.clientX
        lastPokeY = event.clientY
        window.clearTimeout(pokeClickTimeout)
        pokeClickTimeout = window.setTimeout(clearPokeClick, 500)
      }
      if (touchPointerId !== event.pointerId) return
      touchPointerId = null
      setHovered(false)
      cooldownUntil = Date.now() + 1200
    }

    const onPointerLeave = () => {
      window.cancelAnimationFrame(animationFrame)
      animationFrame = 0
      touchPointerId = null
      pointerNearGuide = false
      hasPointerPosition = false
      leaveGuide()
    }

    const onHeroSlide = (event: Event) => {
      const { source } = (event as CustomEvent<{ source: HeroSlideSource }>).detail
      if (source === 'manual') {
        cancelHabit()
        resetHabitDelay()
      }
      react(source)
    }

    const onHeroCta = (event: Event) => {
      const { name, phase } = (event as CustomEvent<{ name: HeroCtaName; phase: HeroCtaPhase }>).detail
      if (phase === 'enter') {
        ctaEngagementCount += 1
        ctaEngaged = true
        resetHabitDelay()
        if (name === 'explore') startCta()
        return
      }

      ctaEngagementCount = Math.max(0, ctaEngagementCount - 1)
      ctaEngaged = ctaEngagementCount > 0
      resetHabitDelay()
      if (name === 'explore') cancelCta()
    }

    const onVisibilityChange = () => {
      pageVisible = !document.hidden
      if (pageVisible) {
        if (entranceWaitingForVisible) {
          entranceWaitingForVisible = false
          if (heroEntranceVisible) beginEntrance()
          else maybeScheduleEntrance()
        } else {
          maybeScheduleEntrance()
          scheduleHabitDelay()
        }
      } else {
        clearHabitSchedule()
        cancelHabit()
        clearPokeClick()
        if (pokeHopTimeout) {
          window.clearTimeout(pokeHopTimeout)
          pokeHopTimeout = 0
          actor.removeAttribute('data-poke')
          sprite.removeAttribute('data-poke')
          if (activeStateRef.current === 'hop') {
            setState('idle', true)
            setFacing('front')
          }
        }
        if (activeStateRef.current === 'egg') finishEgg()
        window.clearTimeout(alertTimeout)
        window.clearTimeout(alertFadeTimeout)
        alertTimeout = 0
        alertFadeTimeout = 0
        isAlert = false
        if (emote.dataset.emote === 'alert') {
          emote.dataset.emote = 'heart'
          setEmoteVisible(isHovered)
        }
        if (entranceActiveRef.current) {
          entranceSilent = true
          if (entrancePhase === 'wave') finishEntrance()
        }
      }
    }

    const onReducedMotionChange = () => {
      if (reducedMotion.matches && activeHabit && activeHabit !== 'look-around') {
        cancelHabit()
      }
    }

    const heroObserver = hero
      ? new IntersectionObserver((entries) => {
          const wasVisible = heroVisible
          const entry = entries.find((candidate) => candidate.target === hero)
          const ratio = entry?.intersectionRatio ?? 0
          heroVisible = Boolean(entry?.isIntersecting && ratio >= 0.2)
          heroEntranceVisible = Boolean(entry?.isIntersecting && ratio >= 0.35)
          if (!heroEntranceVisible && entranceStartTimeout) {
            window.clearTimeout(entranceStartTimeout)
            entranceStartTimeout = 0
          }
          if (entranceActiveRef.current && !heroEntranceVisible) {
            entranceSilent = true
            if (entrancePhase === 'wave') finishEntrance()
          }
          if (!heroVisible) {
            clearHabitSchedule()
            cancelHabit()
          } else if (!wasVisible && activeStateRef.current === 'idle') {
            scheduleHabitDelay()
          }
          maybeScheduleEntrance()
        }, { threshold: [0, 0.2, 0.35] })
      : null
    if (hero) heroObserver?.observe(hero)

    const onReadyStateChange = () => maybeScheduleEntrance()
    const onSmallScreenChange = () => {
      if (!smallScreen.matches) return
      if (entrancePending && !entranceActiveRef.current) {
        entrancePending = false
        entrancePlayedRef.current = true
        window.clearTimeout(entranceStartTimeout)
        entranceStartTimeout = 0
      } else if (entranceActiveRef.current) {
        entranceSilent = true
        if (entrancePhase === 'wave') finishEntrance()
      }
    }

    if (PLAY_ENTRANCE && smallScreen.matches && !entrancePlayedRef.current) {
      entrancePending = false
      entrancePlayedRef.current = true
    }
    refreshLayout()
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    window.addEventListener('hero-slide', onHeroSlide)
    window.addEventListener('hero-cta', onHeroCta)
    window.addEventListener('resize', refreshLayout)
    window.addEventListener('scroll', refreshLayout, { capture: true, passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    strip.addEventListener('pointerenter', onStripPointerEnter)
    strip.addEventListener('pointermove', onStripPointerMove)
    strip.addEventListener('pointerleave', onStripPointerLeave)
    strip.addEventListener('click', onStripClick)
    document.addEventListener('visibilitychange', onVisibilityChange)
    reducedMotion.addEventListener('change', onReducedMotionChange)
    smallScreen.addEventListener('change', onSmallScreenChange)
    document.addEventListener('readystatechange', onReadyStateChange)
    window.addEventListener('load', onReadyStateChange)
    scheduleHabitDelay()
    maybeScheduleEntrance()

    return () => {
      cancelHabit()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('hero-slide', onHeroSlide)
      window.removeEventListener('hero-cta', onHeroCta)
      window.removeEventListener('resize', refreshLayout)
      window.removeEventListener('scroll', refreshLayout, true)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      strip.removeEventListener('pointerenter', onStripPointerEnter)
      strip.removeEventListener('pointermove', onStripPointerMove)
      strip.removeEventListener('pointerleave', onStripPointerLeave)
      strip.removeEventListener('click', onStripClick)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      reducedMotion.removeEventListener('change', onReducedMotionChange)
      smallScreen.removeEventListener('change', onSmallScreenChange)
      document.removeEventListener('readystatechange', onReadyStateChange)
      window.removeEventListener('load', onReadyStateChange)
      heroObserver?.disconnect()
      window.cancelAnimationFrame(animationFrame)
      window.cancelAnimationFrame(walkFrame)
      window.cancelAnimationFrame(markerPulseFrame)
      window.cancelAnimationFrame(entranceFadeFrame)
      window.clearTimeout(enterTimeout)
      window.clearTimeout(waveTimeout)
      window.clearTimeout(hopTimeout)
      window.clearTimeout(alertTimeout)
      window.clearTimeout(alertFadeTimeout)
      window.clearTimeout(teleportTimeout)
      window.clearTimeout(entranceStartTimeout)
      window.clearTimeout(entranceFadeTimeout)
      window.clearTimeout(entranceActionTimeout)
      window.clearTimeout(ctaPoseTimeout)
      window.clearTimeout(ctaStarTimeout)
      window.clearTimeout(ctaStarFadeTimeout)
      window.clearTimeout(pokeHopTimeout)
      window.clearTimeout(pokeClickTimeout)
      window.clearTimeout(eggApexTimeout)
      window.clearTimeout(eggConfettiTimeout)
      window.clearTimeout(eggStarTimeout)
      window.clearTimeout(eggStarFadeTimeout)
      window.clearTimeout(eggPhaseTimeout)
      window.clearTimeout(eggFinishTimeout)
      clearHabitSchedule()
      window.clearTimeout(habitActionTimeout)
      actor.classList.remove('is-celebrating')
      actor.removeAttribute('data-poke')
      actor.removeAttribute('data-egg-phase')
      sprite.removeAttribute('data-poke')
      stateTransitionRef.current = () => {}
    }
  }, [setFacing, setState])

  return { laneRef, stripRef, actorRef, spriteRef, emoteRef, markerRef, setState }
}

function HeroGuide() {
  const guide = useHeroGuide()
  return (
    <div aria-hidden="true" className="guide-lane" ref={guide.laneRef}>
      <div aria-hidden="true" className="ledge-strip" ref={guide.stripRef} />
      <div
        aria-hidden="true"
        className="ledge-marker"
        data-mode="hidden"
        data-pulsing="false"
        ref={guide.markerRef}
      >
        <div className="ledge-marker-diamond" />
      </div>
      <div
        className="guide-actor"
        data-state="idle"
        data-teleporting="false"
        ref={guide.actorRef}
        style={{
          '--guide-front': `url("${BASE}sprites/rommel-sprite.png")`,
          '--guide-side': `url("${BASE}sprites/rommel-side.png")`,
          '--guide-emote': `url("${BASE}sprites/emotes-tail.png")`,
        } as CSSProperties}
      >
        <div aria-hidden="true" className="guide-shadow" />
        <div aria-hidden="true" className="guide-confetti">
          <i /><i /><i /><i /><i /><i /><i /><i />
        </div>
        <div className="guide-frame">
          <div
            className="guide-sprite"
            data-dir="right"
            data-facing="front"
            data-state="idle"
            ref={guide.spriteRef}
          />
          <div
            aria-hidden="true"
            className="guide-emote"
            data-emote="heart"
            data-placement="right"
            data-visible="false"
            ref={guide.emoteRef}
          >
            <div className="guide-emote-sprite" />
          </div>
        </div>
      </div>
    </div>
  )
}

function HeroDeck() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [leavingIndex, setLeavingIndex] = useState<number | null>(null)
  const [isHovered, setIsHovered] = useState(false)
  const [hasFocus, setHasFocus] = useState(false)
  const [isDocumentVisible, setIsDocumentVisible] = useState(true)
  const [timerReset, setTimerReset] = useState(0)
  const previousIndexRef = useRef(activeIndex)
  const slideSourceRef = useRef<HeroSlideSource>('auto')

  const startSwap = (nextIndex: number) => {
    if (leavingIndex !== null) return
    if (nextIndex === activeIndex) {
      setTimerReset((current) => current + 1)
      return
    }
    slideSourceRef.current = 'manual'
    setLeavingIndex(activeIndex)
    setActiveIndex(nextIndex)
  }

  useEffect(() => {
    heroPhotos.forEach(({ src }) => {
      const image = new Image()
      image.src = src
    })
  }, [])

  useEffect(() => {
    const updateVisibility = () => setIsDocumentVisible(!document.hidden)
    updateVisibility()
    document.addEventListener('visibilitychange', updateVisibility)
    return () => document.removeEventListener('visibilitychange', updateVisibility)
  }, [])

  useEffect(() => {
    if (isHovered || hasFocus || !isDocumentVisible) return
    const timeout = window.setTimeout(() => {
      slideSourceRef.current = 'auto'
      setLeavingIndex(activeIndex)
      setActiveIndex((current) => (current + 1) % heroPhotos.length)
    }, 7000)
    return () => window.clearTimeout(timeout)
  }, [activeIndex, hasFocus, isDocumentVisible, isHovered, timerReset])

  useEffect(() => {
    if (previousIndexRef.current === activeIndex) return
    previousIndexRef.current = activeIndex
    window.dispatchEvent(
      new CustomEvent('hero-slide', {
        detail: { index: activeIndex, source: slideSourceRef.current },
      }),
    )
  }, [activeIndex])

  useEffect(() => {
    if (leavingIndex === null) return
    const timeout = window.setTimeout(() => setLeavingIndex(null), 600)
    return () => window.clearTimeout(timeout)
  }, [leavingIndex])

  return (
    <div
      className="hero-deck"
      onBlurCapture={(event) => {
        const relatedTarget = event.relatedTarget
        if (!(relatedTarget instanceof Node) || !event.currentTarget.contains(relatedTarget)) {
          setHasFocus(false)
        }
      }}
      onFocusCapture={() => setHasFocus(true)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="hero-deck-stage">
        {heroPhotos.map((photo, index) => {
          const offset = (index - activeIndex + heroPhotos.length) % heroPhotos.length
          const isFront = offset === 0
          return (
            <button
              aria-hidden={!isFront}
              aria-label="Next photo"
              className={`hero-card${index === leavingIndex ? ' is-leaving' : ''}`}
              data-offset={Math.min(offset, 3)}
              key={photo.src}
              onClick={isFront ? () => startSwap((activeIndex + 1) % heroPhotos.length) : undefined}
              tabIndex={isFront ? 0 : -1}
              type="button"
            >
              <img alt={photo.alt} src={photo.src} />
            </button>
          )
        })}
      </div>
      <div aria-label="Choose a photo" className="hero-deck-dots" role="group">
        {heroPhotos.map((photo, index) => (
          <button
            aria-current={index === activeIndex ? 'true' : undefined}
            aria-label={`Show photo ${index + 1}: ${photo.caption}`}
            className="hero-deck-dot"
            key={photo.src}
            onClick={() => startSwap(index)}
            type="button"
          />
        ))}
      </div>
      <span aria-live="polite" className="sr-only">
        Photo {activeIndex + 1} of {heroPhotos.length}
      </span>
      <div className="scene-plaque">
        <span>Project Built</span>
        <strong>{heroPhotos[activeIndex]?.caption}</strong>
        <HeroGuide />
      </div>
    </div>
  )
}

/* ───────────────────────── About: portrait ───────────────────────── */

function Portrait() {
  const [failed, setFailed] = useState(false)

  return (
    <div className="portrait-card">
      <span className="portrait-tape" aria-hidden="true" />
      <div className="portrait-sky">
        {!failed ? (
          <img
            alt="Rommel Laman"
            className="portrait-photo"
            onError={() => setFailed(true)}
            src={`${BASE}rommel.jpg`}
          />
        ) : (
          <div className="pixel-avatar" aria-hidden="true">
            <div className="avatar-hair" />
            <div className="avatar-face"><i /><i /></div>
            <div className="avatar-shirt">RL</div>
          </div>
        )}
      </div>
      <div className="portrait-info">
        <strong>Rommel Laman</strong>
        <span><PinIcon /> Quezon City, Philippines</span>
      </div>
    </div>
  )
}

function useReveal<T extends HTMLElement>(delay: number) {
  const ref = useRef<T>(null)
  const [isRevealed, setIsRevealed] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') {
      setIsRevealed(true)
      return
    }

    let timeout: number | undefined
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect()
        timeout = window.setTimeout(() => setIsRevealed(true), delay)
      }
    }, { threshold: 0.12 })
    observer.observe(element)
    return () => {
      observer.disconnect()
      if (timeout !== undefined) window.clearTimeout(timeout)
    }
  }, [delay])

  return {
    className: `about-reveal${isRevealed ? ' is-revealed' : ''}`,
    ref,
  }
}

type AboutSide = 'hardware' | 'software' | 'embedded'

const aboutSideDetails: Record<AboutSide, { label: string; items: string[] }> = {
  hardware: { label: 'Hardware', items: ['Arduino', 'ESP32', 'Networking'] },
  software: { label: 'Software', items: ['React', 'PHP', 'SQL'] },
  embedded: { label: 'Embedded', items: ['Where code meets hardware'] },
}

const aboutSides: Array<{ side: AboutSide; label: string }> = [
  { side: 'hardware', label: 'Hardware' },
  { side: 'software', label: 'Software' },
  { side: 'embedded', label: 'Embedded' },
]

function FieldStudyCard() {
  const [selectedSide, setSelectedSide] = useState<AboutSide>('embedded')
  const [pulseSide, setPulseSide] = useState<AboutSide | null>(null)
  const cardReveal = useReveal<HTMLElement>(480)
  const selectedDetails = aboutSideDetails[selectedSide]
  const nodeColor = (side: AboutSide) => selectedSide === side ? '#e5a83f' : '#cfb572'
  const pinColor = (side: AboutSide) => pulseSide === side ? '#e5a83f' : '#cfb572'
  const pinClass = (side: AboutSide) => `about-circuit-pins${pulseSide === side ? ' is-pulsing' : ''}`

  useEffect(() => {
    if (pulseSide === null) return
    const timeout = window.setTimeout(() => setPulseSide(null), 520)
    return () => window.clearTimeout(timeout)
  }, [pulseSide])

  const selectSide = (side: AboutSide) => {
    setSelectedSide(side)
    setPulseSide(side)
  }

  return (
    <article className={`about-card about-field-card ${cardReveal.className}`} ref={cardReveal.ref}>
      <span className="about-card-label">Field of study</span>
      <h4 className="about-card-title">Computer Engineering Technology</h4>
      <div className="about-circuit-board">
        <svg aria-hidden="true" shapeRendering="crispEdges" viewBox="0 0 360 220">
          <path d="M109 107H56" fill="none" stroke={nodeColor('hardware')} strokeWidth="4" />
          <path d="M212 49V32H292" fill="none" stroke={nodeColor('software')} strokeWidth="4" />
          <path d="M212 171V188H292" fill="none" stroke={nodeColor('embedded')} strokeWidth="4" />
          <rect fill={nodeColor('hardware')} height="14" width="14" x="42" y="100" />
          <rect fill={nodeColor('software')} height="14" width="14" x="292" y="25" />
          <rect fill={nodeColor('embedded')} height="14" width="14" x="292" y="181" />
          <rect fill="#244c3c" height="90" width="110" x="125" y="65" />
          <rect fill="none" height="82" stroke="#3f7355" strokeWidth="2" width="102" x="129" y="69" />
          <g className={pinClass('hardware')}>
            <rect fill={pinColor('hardware')} height="14" width="16" x="109" y="79" />
            <rect fill={pinColor('hardware')} height="14" width="16" x="109" y="100" />
            <rect fill={pinColor('hardware')} height="14" width="16" x="109" y="121" />
          </g>
          <g className={pinClass('software')}>
            <rect fill={pinColor('software')} height="16" width="14" x="145" y="49" />
            <rect fill={pinColor('software')} height="16" width="14" x="175" y="49" />
            <rect fill={pinColor('software')} height="16" width="14" x="205" y="49" />
          </g>
          <g className={pinClass('embedded')}>
            <rect fill={pinColor('embedded')} height="16" width="14" x="145" y="155" />
            <rect fill={pinColor('embedded')} height="16" width="14" x="175" y="155" />
            <rect fill={pinColor('embedded')} height="16" width="14" x="205" y="155" />
          </g>
          <g aria-hidden="true">
            <rect fill="#cfb572" height="14" width="16" x="235" y="79" />
            <rect fill="#cfb572" height="14" width="16" x="235" y="100" />
            <rect fill="#cfb572" height="14" width="16" x="235" y="121" />
          </g>
          <text fill="#e5a83f" fontFamily="var(--pixel)" fontSize="24" textAnchor="middle" x="180" y="121">CE</text>
        </svg>
        {aboutSides.map(({ side, label }) => (
          <button
            aria-pressed={selectedSide === side}
            className={`about-circuit-node about-circuit-node-${side}${selectedSide === side ? ' is-selected' : ''}`}
            key={side}
            onClick={() => selectSide(side)}
            onFocus={() => selectSide(side)}
            onMouseEnter={() => selectSide(side)}
            type="button"
          >
            {label}
          </button>
        ))}
      </div>
      <div className="about-circuit-info" key={selectedSide}>
        {selectedSide === 'embedded' ? (
          <span className="about-circuit-note">{selectedDetails.items[0]}</span>
        ) : (
          selectedDetails.items.map((item) => <span className="about-chip" key={item}>{item}</span>)
        )}
      </div>
      <span aria-live="polite" className="sr-only">
        {selectedDetails.label}: {selectedDetails.items.join(', ')}
      </span>
    </article>
  )
}

function QuickToAdaptCard() {
  const tools = ['Flutter', 'Supabase', 'Vue.js', 'ESP32']
  const [toolIndex, setToolIndex] = useState(0)
  const [runKey, setRunKey] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const cardReveal = useReveal<HTMLButtonElement>(560)
  const tool = tools[toolIndex]

  useEffect(() => {
    if (!isRunning) return
    const timeout = window.setTimeout(() => {
      setIsRunning(false)
      setAnnouncement(`Adapted to ${tool}`)
    }, 1200)
    return () => window.clearTimeout(timeout)
  }, [isRunning, runKey, tool])

  const replay = () => {
    if (isRunning) return
    const nextToolIndex = (toolIndex + 1) % tools.length
    const nextTool = tools[nextToolIndex]
    setToolIndex(nextToolIndex)
    setRunKey((current) => current + 1)

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setAnnouncement(`Adapted to ${nextTool}`)
      return
    }

    setAnnouncement('')
    setIsRunning(true)
  }

  return (
    <button
      aria-label="Quick to adapt — replay"
      className={`about-card about-adapt-card ${cardReveal.className}${isRunning ? ' is-running' : ''}`}
      onClick={replay}
      onFocus={(event) => {
        if (event.currentTarget.matches(':focus-visible')) replay()
      }}
      onMouseEnter={replay}
      ref={cardReveal.ref}
      type="button"
    >
      <span className="about-adapt-heading">
        <span className="about-card-label">Special skill</span>
        <span className={`about-adapt-status${isRunning ? ' is-learning' : ''}`}>
          {isRunning ? 'LEARNING…' : 'READY ✓'}
        </span>
      </span>
      <span className="about-card-title about-adapt-title">Quick to adapt</span>
      <span className="about-terminal">
        <span className="about-terminal-bar">
          <span aria-hidden="true" className="about-terminal-lights">
            <i /><i /><i />
          </span>
          <span className="about-terminal-name">adapt.log</span>
        </span>
        <span className={`about-terminal-body${isRunning ? ' is-running' : ''}`} key={runKey}>
          <span className="about-terminal-line">&gt; new tool: {tool}</span>
          <span className="about-terminal-line about-terminal-path">&gt; web → embedded → IT</span>
          <span className="about-terminal-line about-terminal-learning">
            <span>&gt; learning</span>
            <span aria-hidden="true" className="about-progress-track"><span className="about-progress-fill" /></span>
          </span>
          <span className="about-terminal-line about-terminal-done">&gt; adapted. ready to build ✓</span>
          <span className="about-terminal-line about-terminal-prompt">$ <i /></span>
        </span>
      </span>
      <span aria-live="polite" className="sr-only">{announcement}</span>
    </button>
  )
}

function AboutSection() {
  const sectionHeadingReveal = useReveal<HTMLDivElement>(0)
  const portraitReveal = useReveal<HTMLDivElement>(80)
  const copyHeadingReveal = useReveal<HTMLHeadingElement>(160)
  const firstParagraphReveal = useReveal<HTMLParagraphElement>(240)
  const secondParagraphReveal = useReveal<HTMLParagraphElement>(320)
  const educationReveal = useReveal<HTMLElement>(400)

  return (
    <section className="section about" id="about">
      <div
        className={`section-heading ${sectionHeadingReveal.className}`}
        ref={sectionHeadingReveal.ref}
      >
        <span className="section-number">01</span>
        <div>
          <p className="overline">Player profile</p>
          <h2>A little about me</h2>
        </div>
      </div>
      <div className="about-grid">
        <div
          className={`about-portrait-reveal ${portraitReveal.className}`}
          ref={portraitReveal.ref}
        >
          <Portrait />
        </div>
        <div className="about-copy">
          <h3
            className={copyHeadingReveal.className}
            ref={copyHeadingReveal.ref}
          >
            Engineer by training.<br /><em className="about-builder">Builder</em> by heart.
          </h3>
          <p
            className={firstParagraphReveal.className}
            ref={firstParagraphReveal.ref}
          >
            I’m a B.S. Computer Engineering Technology graduate from the Technological University
            of the Philippines. I enjoy creating user-friendly, efficient, and innovative
            applications that solve real problems.
          </p>
          <p
            className={secondParagraphReveal.className}
            ref={secondParagraphReveal.ref}
          >
            From web and mobile applications to embedded systems and hands-on troubleshooting,
            I’m driven by curiosity, continuous learning, and the satisfaction of making things work.
          </p>
          <div className="about-cards">
            <article
              className={`about-card about-education-card ${educationReveal.className}`}
              ref={educationReveal.ref}
            >
              <img
                alt="Technological University of the Philippines logo"
                className="about-education-logo"
                height={96}
                src={`${BASE}tup-logo.webp`}
                width={96}
              />
              <div className="about-education-info">
                <span className="about-card-label">Education</span>
                <h4 className="about-card-title">Technological University of the Philippines</h4>
                <div className="about-education-meta">
                  <span>Class of 2025</span>
                  <span>Manila, Philippines</span>
                  <span className="about-since-chip">Since 1901</span>
                </div>
              </div>
            </article>
            <FieldStudyCard />
            <QuickToAdaptCard />
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── Skills ───────────────────────── */

function GenericSkillIcon({ type, size }: { type: SkillGeneric; size: number }) {
  const iconProps = {
    'aria-hidden': true as const,
    fill: 'none',
    height: size,
    shapeRendering: 'crispEdges' as const,
    stroke: 'currentColor',
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
    strokeWidth: 2,
    viewBox: '0 0 24 24',
    width: size,
    xmlns: 'http://www.w3.org/2000/svg',
  }

  switch (type) {
    case 'database':
      return (
        <svg {...iconProps}>
          <ellipse cx="12" cy="5.5" rx="8" ry="3.5" />
          <path d="M4 5.5v13c0 1.9 3.6 3.5 8 3.5s8-1.6 8-3.5v-13M4 12c0 1.9 3.6 3.5 8 3.5s8-1.6 8-3.5" />
        </svg>
      )
    case 'api':
      return (
        <svg {...iconProps}>
          <path d="M8 4H5v16h3M16 4h3v16h-3M9 8h6m0 0-2-2m2 2-2 2M15 16H9m0 0 2-2m-2 2 2 2" />
        </svg>
      )
    case 'chip':
      return (
        <svg {...iconProps}>
          <rect height="10" width="10" x="7" y="7" />
          <path d="M9 2v5m6-5v5M9 17v5m6-5v5M2 9h5m-5 6h5m10-6h5m-5 6h5" />
          <path d="M10 10h4v4h-4z" />
        </svg>
      )
    case 'network':
      return (
        <svg {...iconProps}>
          <path d="M7 6h3l2 5m5-5h-3l-2 5m0 0v5" />
          <rect height="6" width="6" x="2" y="3" />
          <rect height="6" width="6" x="16" y="3" />
          <rect height="6" width="6" x="9" y="16" />
        </svg>
      )
    case 'pulse':
      return (
        <svg {...iconProps}>
          <path d="M2 12h5l2-5 4 10 2-5h7" />
        </svg>
      )
    case 'headset':
      return (
        <svg {...iconProps}>
          <path d="M4 12a8 8 0 0 1 16 0M4 12v6h4v-7H5m15 1v6h-4v-7h3m-7 7h4v3h-5" />
        </svg>
      )
  }
  return null
}

function SkillArtwork({ skill, size }: { skill: Skill; size: number }) {
  const [imageFailed, setImageFailed] = useState(false)

  if (skill.generic) return <GenericSkillIcon size={size} type={skill.generic} />
  if (skill.icon && !imageFailed) {
    return (
      <img
        alt=""
        decoding="async"
        height={size}
        onError={() => setImageFailed(true)}
        src={skill.icon}
        width={size}
      />
    )
  }

  return <span aria-hidden="true" className="skill-art-fallback">{skill.glyph}</span>
}

function SkillsSection() {
  const [filter, setFilter] = useState<'All' | SkillCategory>('All')
  const [selected, setSelected] = useState('Java')
  const [direction, setDirection] = useState<'next' | 'previous'>('next')
  const [logoTilt, setLogoTilt] = useState({ x: 0, y: 0 })
  const [restoreChipFocus, setRestoreChipFocus] = useState(false)
  const skillChipRefs = useRef(new Map<string, HTMLButtonElement>())

  const visible = filter === 'All' ? skills : skills.filter((skill) => skill.category === filter)
  const current = skills.find((skill) => skill.name === selected) ?? skills[0]
  const currentIndex = visible.findIndex((skill) => skill.name === current.name)
  const position = `${String(Math.max(0, currentIndex) + 1).padStart(2, '0')} / ${String(visible.length).padStart(2, '0')}`

  useEffect(() => {
    if (!restoreChipFocus) return
    skillChipRefs.current.get(selected)?.focus()
    setRestoreChipFocus(false)
  }, [restoreChipFocus, selected])

  const selectSkill = (name: string) => {
    const targetIndex = skills.findIndex((skill) => skill.name === name)
    const selectedIndex = skills.findIndex((skill) => skill.name === selected)
    if (targetIndex < 0) throw new Error(`Unknown skill: ${name}`)
    if (targetIndex !== selectedIndex) setDirection(targetIndex > selectedIndex ? 'next' : 'previous')
    if (!visible.some((skill) => skill.name === name)) setFilter('All')
    setSelected(name)
    setLogoTilt({ x: 0, y: 0 })
  }

  const chooseFilter = (next: 'All' | SkillCategory) => {
    setFilter(next)
    const nextList = next === 'All' ? skills : skills.filter((skill) => skill.category === next)
    if (!nextList.some((skill) => skill.name === selected) && nextList[0]) {
      const target = nextList[0]
      const targetIndex = skills.findIndex((skill) => skill.name === target.name)
      const selectedIndex = skills.findIndex((skill) => skill.name === selected)
      setDirection(targetIndex > selectedIndex ? 'next' : 'previous')
      setSelected(target.name)
      setLogoTilt({ x: 0, y: 0 })
    }
  }

  const countFor = (category: SkillCategory) => skills.filter((skill) => skill.category === category).length
  const moveSelection = (step: -1 | 1) => {
    if (!visible.length) return
    const index = visible.findIndex((skill) => skill.name === current.name)
    const nextIndex = (Math.max(0, index) + step + visible.length) % visible.length
    setDirection(step > 0 ? 'next' : 'previous')
    setSelected(visible[nextIndex].name)
    setLogoTilt({ x: 0, y: 0 })
  }
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      moveSelection(-1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      moveSelection(1)
    }
  }
  const handleLogoPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return
    const rect = event.currentTarget.getBoundingClientRect()
    const rawX = ((event.clientY - rect.top) / rect.height - 0.5) * 12
    const rawY = (0.5 - (event.clientX - rect.left) / rect.width) * 12
    const magnitude = Math.hypot(rawX, rawY)
    const scale = magnitude > 6 ? 6 / magnitude : 1
    setLogoTilt({ x: rawX * scale, y: rawY * scale })
  }

  return (
    <section className="section skills-section" id="skills" onKeyDown={handleKeyDown}>
      <div className="section-heading light">
        <span className="section-number">02</span>
        <div>
          <p className="overline">Tool shed</p>
          <h2>Skills & abilities</h2>
        </div>
        <p className="heading-note">Hover or tap a skill to inspect it.</p>
      </div>

      <div className="skills-layout">
        <div className="skills-browser">
          <div className="skill-filters" role="group" aria-label="Skill categories">
            {(['All', ...skillCategories] as Array<'All' | SkillCategory>).map((category) => (
              <button
                aria-pressed={filter === category}
                className={`skill-filter ${filter === category ? 'active' : ''}`}
                key={category}
                onClick={() => chooseFilter(category)}
                type="button"
              >
                {category}
                <small>{category === 'All' ? skills.length : countFor(category)}</small>
              </button>
            ))}
          </div>

          <div className="skill-cloud">
            {visible.map((skill, index) => (
              <button
                aria-pressed={current.name === skill.name}
                className={`skill-chip ${current.name === skill.name ? 'active' : ''}`}
                key={skill.name}
                onClick={() => selectSkill(skill.name)}
                onFocus={() => selectSkill(skill.name)}
                onMouseEnter={() => selectSkill(skill.name)}
                ref={(element) => {
                  if (element) skillChipRefs.current.set(skill.name, element)
                  else skillChipRefs.current.delete(skill.name)
                }}
                style={{ '--i': index } as CSSProperties}
                type="button"
              >
                <span aria-hidden="true" className="skill-logo-tile">
                  <SkillArtwork size={20} skill={skill} />
                </span>
                {skill.name}
                <span className="chip-pips" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((n) => <i className={n <= skill.level ? 'on' : ''} key={n} />)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <aside className="skill-detail-wrap" aria-live="polite">
          <div
            className="skill-detail"
            style={{ '--skill-accent': current.accent } as CSSProperties}
          >
            <div aria-hidden="true" className="detail-accent-stripe" />
            <div aria-hidden="true" className="detail-logo-glow" />
            <div className={`skill-detail-content enter-${direction}`} key={current.name}>
              <div className="detail-header">
                <div
                  className="detail-logo-tile"
                  onPointerLeave={() => setLogoTilt({ x: 0, y: 0 })}
                  onPointerMove={handleLogoPointerMove}
                  style={{
                    '--logo-tilt-x': `${logoTilt.x}deg`,
                    '--logo-tilt-y': `${logoTilt.y}deg`,
                  } as CSSProperties}
                >
                  <SkillArtwork size={52} skill={current} />
                </div>
                <div className="detail-heading">
                  <div className="detail-meta">
                    <p className="detail-cat">{current.category}</p>
                    <span className="detail-counter">{position}</span>
                  </div>
                  <h3>{current.name}</h3>
                </div>
              </div>

              <div
                aria-label={`Level ${current.level} of 5, ${levelNames[current.level]}`}
                className="skill-level-ladder"
                role="img"
              >
                {[1, 2, 3, 4, 5].map((level) => (
                  <div className={`level-step ${level <= current.level ? 'filled' : ''} ${level === current.level ? 'current' : ''}`} key={level}>
                    <div className="level-step-bar">
                      <i aria-hidden="true" className="level-step-fill" />
                      {level === current.level && <b>Lv. {level}</b>}
                    </div>
                    <span>{levelNames[level]}</span>
                  </div>
                ))}
              </div>

              <p className="detail-blurb">{current.blurb}</p>

              <div className="detail-group">
                <p className="detail-tags-title">Good for</p>
                <div className="detail-tags">
                  {current.goodFor.map((tag) => <span key={tag}>{tag}</span>)}
                </div>
              </div>

              <div className="detail-group related-group">
                <p className="detail-tags-title">Works well with</p>
                <div className="related-skills">
                  {current.related.map((name) => {
                    const relatedSkill = skills.find((skill) => skill.name === name)
                    if (!relatedSkill) throw new Error(`Unknown related skill: ${name}`)
                    return (
                      <button
                        aria-pressed={current.name === relatedSkill.name}
                        className="related-skill"
                        key={relatedSkill.name}
                        onClick={() => {
                          setRestoreChipFocus(true)
                          selectSkill(relatedSkill.name)
                        }}
                        type="button"
                      >
                        <span aria-hidden="true" className="related-logo-tile">
                          <SkillArtwork size={16} skill={relatedSkill} />
                        </span>
                        {relatedSkill.name}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="detail-footer">
              <button aria-label="Previous skill" onClick={() => moveSelection(-1)} type="button">
                <span aria-hidden="true">←</span> Previous
              </button>
              <span className="detail-key-hint">← → to browse</span>
              <button aria-label="Next skill" onClick={() => moveSelection(1)} type="button">
                Next <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}

/* ───────────────────────── Projects ───────────────────────── */

function ProjectArt({ project, compact = false }: { project: Project; compact?: boolean }) {
  return (
    <div className={`project-art ${project.accent}`}>
      {!compact && <span className="project-number">{project.number}</span>}
      {project.art === 'clinic' ? (
        <div className="clinic-art"><div className="clinic-building"><b>+</b><i /><i /></div></div>
      ) : (
        <div className="rfid-art"><div className="road"><i /><i /><span /></div><div className="scanner">)))</div></div>
      )}
      {!compact && <span className="project-type">{project.type}</span>}
    </div>
  )
}

function hostOf(url?: string) {
  if (!url) return 'academic project'
  try {
    return new URL(url).host
  } catch {
    return url
  }
}

function ProjectPreview({ project }: { project: Project }) {
  return (
    <div className="browser">
      <div className="browser-bar" aria-hidden="true">
        <i /><i /><i />
        <span className="browser-url">{project.liveUrl ? hostOf(project.liveUrl) : project.id}</span>
      </div>
      <div className="browser-screen">
        {project.images[0] ? (
          <img
            alt={`${project.title} screenshot`}
            decoding="async"
            height={800}
            loading="lazy"
            src={project.images[0]}
            width={1680}
          />
        ) : (
          <ProjectArt compact project={project} />
        )}
        {project.liveUrl && (
          <span className="project-live-chip"><i />LIVE</span>
        )}
        <span className="browser-hint"><ExpandIcon /> Open viewer</span>
      </div>
    </div>
  )
}

function ProjectViewer({
  onClose,
  onNavigate,
  project,
}: {
  onClose: () => void
  onNavigate: (project: Project) => void
  project: Project
}) {
  const hasLive = Boolean(project.liveUrl)
  const hasShots = project.images.length > 0
  const [mode, setMode] = useState<'live' | 'shots'>(
    hasLive && (project.embed === 'live' || !hasShots) ? 'live' : 'shots',
  )
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [shot, setShot] = useState(0)
  const [reloadKey, setReloadKey] = useState(0)
  const [frameLoaded, setFrameLoaded] = useState(false)
  const [loadingVisible, setLoadingVisible] = useState(true)
  const [trouble, setTrouble] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const loadingTimeoutRef = useRef<number | null>(null)
  const onCloseRef = useRef(onClose)
  const previousProjectIdRef = useRef(project.id)
  onCloseRef.current = onClose

  const step = (dir: number) => setShot((current) => (current + dir + project.images.length) % project.images.length)
  const clearLoadingTimeout = () => {
    if (loadingTimeoutRef.current !== null) {
      window.clearTimeout(loadingTimeoutRef.current)
      loadingTimeoutRef.current = null
    }
  }
  const resetLiveState = () => {
    clearLoadingTimeout()
    setFrameLoaded(false)
    setLoadingVisible(true)
    setTrouble(false)
  }
  const selectMode = (nextMode: 'live' | 'shots') => {
    if (nextMode !== mode) resetLiveState()
    setMode(nextMode)
  }
  const reload = () => {
    resetLiveState()
    setReloadKey((current) => current + 1)
  }
  const handleFrameLoad = () => {
    setFrameLoaded(true)
    clearLoadingTimeout()
    loadingTimeoutRef.current = window.setTimeout(() => {
      setLoadingVisible(false)
      loadingTimeoutRef.current = null
    }, 250)
  }
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement === dialogRef.current) {
        await document.exitFullscreen()
      } else {
        await dialogRef.current?.requestFullscreen()
      }
    } catch (error) {
      console.error('Unable to toggle project viewer fullscreen mode.', error)
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        if (document.fullscreenElement === dialog) {
          void document.exitFullscreen().catch((error: unknown) => {
            console.error('Unable to exit project viewer fullscreen mode.', error)
          })
        } else {
          onCloseRef.current()
        }
        return
      }
      if (event.key !== 'Tab' || !dialog) return

      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])',
      )).filter((element) => element.getClientRects().length > 0)
      if (focusable.length === 0) {
        event.preventDefault()
        dialog.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault()
        first.focus()
      }
    }
    const handleFocusIn = (event: FocusEvent) => {
      if (dialog && event.target instanceof Node && !dialog.contains(event.target)) {
        closeButtonRef.current?.focus()
      }
    }
    const updateFullscreen = () => setIsFullscreen(document.fullscreenElement === dialog)

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('focusin', handleFocusIn)
    document.addEventListener('fullscreenchange', updateFullscreen)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('focusin', handleFocusIn)
      document.removeEventListener('fullscreenchange', updateFullscreen)
      clearLoadingTimeout()
      if (opener?.isConnected) opener.focus()
    }
  }, [])

  useEffect(() => {
    if (!hasLive || mode !== 'live' || frameLoaded) {
      setTrouble(false)
      return
    }
    const timeout = window.setTimeout(() => setTrouble(true), 6000)
    return () => window.clearTimeout(timeout)
  }, [frameLoaded, hasLive, mode, reloadKey])

  useEffect(() => {
    if (previousProjectIdRef.current === project.id) return
    previousProjectIdRef.current = project.id
    resetLiveState()
    setMode(hasLive && (project.embed === 'live' || !hasShots) ? 'live' : 'shots')
    setDevice('desktop')
    setShot(0)
    setReloadKey((current) => current + 1)
  }, [project.id])

  const urlLabel = (() => {
    if (!project.liveUrl) return 'screenshots only'
    try {
      const url = new URL(project.liveUrl, window.location.href)
      return `${url.host}${url.pathname}`
    } catch {
      return project.liveUrl
    }
  })()
  const isSecureUrl = Boolean(project.liveUrl && /^https:/i.test(project.liveUrl))
  const showLive = hasLive && mode === 'live'
  const projectIndex = projects.findIndex((item) => item.id === project.id)
  const previousProject = projectIndex > 0 ? projects[projectIndex - 1] : null
  const nextProject = projectIndex < projects.length - 1 ? projects[projectIndex + 1] : null

  return (
    <div
      className="letter-overlay viewer-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCloseRef.current()
      }}
      role="presentation"
    >
      <div
        aria-labelledby="project-viewer-title"
        aria-modal="true"
        className="viewer"
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <header className="viewer-head">
          <div className="viewer-project-heading">
            <small>{project.type}</small>
            <h3 id="project-viewer-title">{project.title}</h3>
          </div>
          <div aria-label="Project URL" className="viewer-url-pill" title={project.liveUrl || 'screenshots only'}>
            {isSecureUrl && (
              <Icon size={15}>
                <rect height="10" rx="1" stroke="currentColor" strokeWidth="2" width="14" x="5" y="11" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="2" />
              </Icon>
            )}
            <span>{urlLabel}</span>
          </div>
          <div className="viewer-actions">
            <div aria-label="Preview device" className="viewer-device-controls" role="group">
              <button
                aria-label="Desktop preview"
                aria-pressed={device === 'desktop'}
                className={device === 'desktop' ? 'active' : ''}
                disabled={!hasLive}
                onClick={() => setDevice('desktop')}
                type="button"
              >
                <Icon size={17}>
                  <rect height="13" rx="1" stroke="currentColor" strokeWidth="2" width="19" x="2.5" y="3" />
                  <path d="M8 20h8M12 16v4" stroke="currentColor" strokeWidth="2" />
                </Icon>
              </button>
              <button
                aria-label="Tablet preview"
                aria-pressed={device === 'tablet'}
                className={device === 'tablet' ? 'active' : ''}
                disabled={!hasLive}
                onClick={() => setDevice('tablet')}
                type="button"
              >
                <Icon size={17}>
                  <rect height="20" rx="2" stroke="currentColor" strokeWidth="2" width="14" x="5" y="2" />
                  <path d="M11 18h2" stroke="currentColor" strokeWidth="2" />
                </Icon>
              </button>
              <button
                aria-label="Mobile preview"
                aria-pressed={device === 'mobile'}
                className={device === 'mobile' ? 'active' : ''}
                disabled={!hasLive}
                onClick={() => setDevice('mobile')}
                type="button"
              >
                <Icon size={17}>
                  <rect height="22" rx="2" stroke="currentColor" strokeWidth="2" width="10" x="7" y="1" />
                  <path d="M11 19h2" stroke="currentColor" strokeWidth="2" />
                </Icon>
              </button>
            </div>
            <button
              aria-label="Reload live site"
              className="viewer-tool-button"
              disabled={!hasLive}
              onClick={reload}
              type="button"
            >
              <Icon size={17}>
                <path d="M20 7v5h-5M4.7 9a7.5 7.5 0 0 1 12.6-2L20 12M4 17v-5h5m10.3 3a7.5 7.5 0 0 1-12.6 2L4 12" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </Icon>
            </button>
            <button
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              aria-pressed={isFullscreen}
              className="viewer-tool-button"
              onClick={() => void toggleFullscreen()}
              type="button"
            >
              <ExpandIcon />
            </button>
            {project.liveUrl && (
              <a className="pixel-button primary viewer-open-link" href={project.liveUrl} rel="noopener noreferrer" target="_blank">
                Open in new tab ↗
              </a>
            )}
            {project.repoUrl && (
              <a className="pixel-button secondary viewer-source-link" href={project.repoUrl} rel="noopener noreferrer" target="_blank">
                Source <ExternalIcon />
              </a>
            )}
            <button
              aria-label="Close project viewer"
              className="viewer-close"
              onClick={() => onCloseRef.current()}
              ref={closeButtonRef}
              type="button"
            >
              ×
            </button>
          </div>
        </header>

        {hasLive && hasShots && (
          <div className="viewer-tabs" role="tablist">
            <button aria-selected={mode === 'live'} className={mode === 'live' ? 'active' : ''} onClick={() => selectMode('live')} role="tab" type="button">Live site</button>
            <button aria-selected={mode === 'shots'} className={mode === 'shots' ? 'active' : ''} onClick={() => selectMode('shots')} role="tab" type="button">Screenshots</button>
          </div>
        )}

        <div className={`viewer-stage ${showLive ? 'has-trouble' : ''}`} id="project-viewer-stage">
          {showLive ? (
            <div className={`viewer-device-frame device-${device}`}>
              <iframe
                allow="fullscreen; clipboard-write"
                key={reloadKey}
                onLoad={handleFrameLoad}
                referrerPolicy="strict-origin-when-cross-origin"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads"
                src={project.liveUrl}
                title={`${project.title} live site`}
              />
              {loadingVisible && (
                <div aria-hidden={frameLoaded} className={`viewer-loading ${frameLoaded ? 'is-loaded' : ''}`}>
                  {project.images[0] ? (
                    <img alt="" className="viewer-loading-preview" src={project.images[0]} />
                  ) : (
                    <div aria-hidden="true" className="viewer-loading-art"><ProjectArt project={project} /></div>
                  )}
                  <div aria-label="Loading live website" className="viewer-loader" role="status">
                    <i /><i /><i />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="viewer-shot-frame">
              {hasShots ? (
                <img alt={`${project.title} screenshot ${shot + 1}`} src={project.images[shot]} />
              ) : (
                <div aria-hidden="true" className="viewer-shot-art"><ProjectArt project={project} /></div>
              )}
              {hasShots && project.images.length > 1 && (
                <>
                  <button aria-label="Previous screenshot" className="shot-nav prev" onClick={() => step(-1)} type="button">‹</button>
                  <button aria-label="Next screenshot" className="shot-nav next" onClick={() => step(1)} type="button">›</button>
                </>
              )}
            </div>
          )}
          {showLive && (
            <div className={`viewer-trouble-bar ${trouble ? 'is-prominent' : ''}`}>
              <span>Not loading, or login not working?</span>
              <a href={project.liveUrl} rel="noopener noreferrer" target="_blank">Open it in a new tab ↗</a>
              {hasShots && <button onClick={() => selectMode('shots')} type="button">View screenshots</button>}
            </div>
          )}
        </div>

        <div className="viewer-foot">
          <div className="viewer-foot-content">
            {mode === 'shots' && project.images.length > 1 ? (
              <div className="viewer-thumbs">
                {project.images.map((src, index) => (
                  <button
                    aria-label={`Show screenshot ${index + 1}`}
                    aria-pressed={index === shot}
                    className={index === shot ? 'active' : ''}
                    key={src}
                    onClick={() => setShot(index)}
                    type="button"
                  >
                    <img alt="" src={src} />
                  </button>
                ))}
              </div>
            ) : (
              <p className="viewer-note">{project.description}</p>
            )}
          </div>
          <nav aria-label="Project navigation" className="viewer-project-nav">
            <button
              aria-label={previousProject ? `Previous project: ${previousProject.title}` : 'Previous project'}
              disabled={!previousProject}
              onClick={() => previousProject && onNavigate(previousProject)}
              type="button"
            >
              <span aria-hidden="true">←</span> Previous
            </button>
            <span aria-live="polite" className="viewer-project-position">
              {String(projectIndex + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
            </span>
            <button
              aria-label={nextProject ? `Next project: ${nextProject.title}` : 'Next project'}
              disabled={!nextProject}
              onClick={() => nextProject && onNavigate(nextProject)}
              type="button"
            >
              Next <span aria-hidden="true">→</span>
            </button>
          </nav>
        </div>
      </div>
    </div>
  )
}

function ProjectStack({ names }: { names: string[] }) {
  return (
    <div aria-label="Technology stack" className="project-stack" role="list">
      {names.map((name) => {
        const skill = skills.find((item) => item.name === name)
        if (!skill) throw new Error(`Unknown project stack skill: ${name}`)
        return (
          <span aria-label={skill.name} className="project-stack-item" key={skill.name} role="listitem" title={skill.name}>
            <span aria-hidden="true" className="project-stack-tile">
              <SkillArtwork size={16} skill={skill} />
            </span>
          </span>
        )
      })}
    </div>
  )
}

function ProjectCard({
  index,
  onOpen,
  project,
}: {
  index: number
  onOpen: (project: Project) => void
  project: Project
}) {
  const reveal = useReveal<HTMLElement>(index * 40)

  return (
    <article
      className={`project-card ${reveal.className}`}
      id={project.id}
      onClick={() => onOpen(project)}
      ref={reveal.ref}
    >
      <ProjectPreview project={project} />
      <div className="project-card-content">
        <div className="project-card-meta">
          <span className="project-card-number">{project.number}</span>
          <span className="project-category">{project.category}</span>
        </div>
        <h3 className="project-card-title">{project.title}</h3>
        <p className="project-card-description">{project.description}</p>
        <ul className="project-features">
          {project.features.map((feature) => (
            <li key={feature}><span aria-hidden="true">✓</span>{feature}</li>
          ))}
        </ul>
        {project.stack.length > 0 && <ProjectStack names={project.stack} />}
        <div className="project-card-actions">
          <button
            className="pixel-button primary"
            onClick={(event) => {
              event.stopPropagation()
              onOpen(project)
            }}
            type="button"
          >
            View project <ArrowIcon />
          </button>
          {project.liveUrl && (
            <a
              className="pixel-button secondary"
              href={project.liveUrl}
              onClick={(event) => event.stopPropagation()}
              rel="noreferrer"
              target="_blank"
            >
              Open <ExternalIcon />
            </a>
          )}
          {project.repoUrl && (
            <a
              className="pixel-button secondary"
              href={project.repoUrl}
              onClick={(event) => event.stopPropagation()}
              rel="noreferrer"
              target="_blank"
            >
              Source <ExternalIcon />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

type ProjectFilter = 'All' | Project['category']
const projectFilters: { label: string; value: ProjectFilter }[] = [
  { label: 'All', value: 'All' },
  { label: 'Websites', value: 'Website' },
  { label: 'Web apps', value: 'Web app' },
  { label: 'Embedded', value: 'Embedded' },
]

function ProjectsSection({ onOpen }: { onOpen: (project: Project) => void }) {
  const [filter, setFilter] = useState<ProjectFilter>('All')
  const visible = filter === 'All' ? projects : projects.filter((project) => project.category === filter)

  return (
    <section className="section projects-section" id="projects">
      <div className="section-heading">
        <span className="section-number">03</span>
        <div>
          <p className="overline">Quest log</p>
          <h2>Selected projects</h2>
        </div>
        <p className="heading-note dark">Click a project to explore it.</p>
      </div>

      <div aria-label="Project categories" className="project-filters" role="group">
        {projectFilters.map(({ label, value }) => (
          <button
            aria-pressed={filter === value}
            className={`project-filter ${filter === value ? 'active' : ''}`}
            key={value}
            onClick={() => setFilter(value)}
            type="button"
          >
            {label}
            <small>{value === 'All' ? projects.length : projects.filter((project) => project.category === value).length}</small>
          </button>
        ))}
      </div>

      <div className="projects-list">
        {visible.map((project, index) => (
          <ProjectCard
            index={index}
            key={`${filter}-${project.id}`}
            onOpen={onOpen}
            project={project}
          />
        ))}
      </div>
    </section>
  )
}

/* ───────────────────────── Experience trail ───────────────────────── */

const PixelWalker = forwardRef<HTMLDivElement>(function PixelWalker(_, ref) {
  return (
    <div aria-hidden="true" className="walker" ref={ref}>
      <span className="walker-shadow" />
      <div
        className="walker-sprite"
        data-state="idle"
        style={{ backgroundImage: `url("${BASE}sprites/rommel-sprite.png")` }}
      />
    </div>
  )
})

function JourneyTrail({ onContact }: { onContact: () => void }) {
  const trailRef = useRef<HTMLDivElement>(null)
  const nodeRefs = useRef<Array<HTMLSpanElement | null>>([])
  const walkerRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLSpanElement>(null)
  const nodeCentersRef = useRef<number[]>([])
  const currentYRef = useRef(0)
  const targetYRef = useRef(0)
  const frameRef = useRef(0)
  const idleTimerRef = useRef<number | null>(null)
  const walkerStateRef = useRef<'idle' | 'walk-down' | 'walk-up'>('idle')
  const reachedRef = useRef(0)
  const initializedRef = useRef(false)
  const [reached, setReached] = useState(0)
  const [open, setOpen] = useState<number>(milestones.length - 1)

  const totalNodes = milestones.length + 1 // + the "next checkpoint"

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const setWalkerState = (state: 'idle' | 'walk-down' | 'walk-up') => {
      const sprite = walkerRef.current?.querySelector<HTMLDivElement>('.walker-sprite')
      if (!sprite || walkerStateRef.current === state) return
      walkerStateRef.current = state
      sprite.dataset.state = state
    }

    const clearIdleTimer = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current)
        idleTimerRef.current = null
      }
    }

    const animate = () => {
      frameRef.current = 0
      const walker = walkerRef.current
      const fill = fillRef.current
      const centers = nodeCentersRef.current
      if (!walker || !fill || centers.length === 0) return

      const difference = targetYRef.current - currentYRef.current
      const moving = Math.abs(difference) > 0.6
      if (motionQuery.matches) currentYRef.current = targetYRef.current
      else currentYRef.current += difference * 0.14

      walker.style.transform = `translate3d(-50%, ${currentYRef.current}px, 0)`
      fill.style.height = `${Math.max(currentYRef.current - centers[0], 0)}px`

      const count = centers.filter((center) => center <= currentYRef.current + 1).length
      if (count !== reachedRef.current) {
        reachedRef.current = count
        setReached(count)
      }

      if (motionQuery.matches) {
        clearIdleTimer()
        setWalkerState('idle')
      } else if (ALWAYS_WALK) {
        clearIdleTimer()
        setWalkerState('walk-down')
      } else if (moving) {
        clearIdleTimer()
        setWalkerState(difference > 0 ? 'walk-down' : 'walk-up')
      } else if (walkerStateRef.current !== 'idle' && idleTimerRef.current === null) {
        idleTimerRef.current = window.setTimeout(() => {
          idleTimerRef.current = null
          if (Math.abs(targetYRef.current - currentYRef.current) <= 0.6) {
            setWalkerState('idle')
          }
        }, 200)
      }

      if (Math.abs(targetYRef.current - currentYRef.current) >= 0.3) {
        frameRef.current = window.requestAnimationFrame(animate)
      }
    }

    const scheduleAnimation = () => {
      if (!frameRef.current) frameRef.current = window.requestAnimationFrame(animate)
    }

    const updateTarget = (trailTop: number) => {
      const centers = nodeCentersRef.current
      if (centers.length === 0) return
      targetYRef.current = Math.min(
        Math.max(window.innerHeight * 0.6 - trailTop, centers[0]),
        centers[centers.length - 1],
      )

      if (!initializedRef.current) {
        initializedRef.current = true
        currentYRef.current = centers[0]
        if (walkerRef.current) {
          walkerRef.current.style.transform = `translate3d(-50%, ${centers[0]}px, 0)`
        }
        if (fillRef.current) fillRef.current.style.height = '0px'
        setWalkerState('idle')
      }

      if (Math.abs(targetYRef.current - currentYRef.current) > 0.6) clearIdleTimer()
      scheduleAnimation()
    }

    const measure = () => {
      const trail = trailRef.current
      if (!trail) return
      const trailTop = trail.getBoundingClientRect().top
      const centers: number[] = []
      for (let index = 0; index < totalNodes; index += 1) {
        const node = nodeRefs.current[index]
        if (!node) return
        const rect = node.getBoundingClientRect()
        centers.push(rect.top + rect.height / 2 - trailTop)
      }
      nodeCentersRef.current = centers
      trail.style.setProperty('--line-top', `${centers[0]}px`)
      trail.style.setProperty('--line-h', `${centers[centers.length - 1] - centers[0]}px`)
      updateTarget(trailTop)
    }

    const onScroll = () => {
      const trail = trailRef.current
      if (trail) updateTarget(trail.getBoundingClientRect().top)
    }

    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)
    const resizeObserver = new ResizeObserver(measure)
    if (trailRef.current) resizeObserver.observe(trailRef.current)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
      resizeObserver.disconnect()
      clearIdleTimer()
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current)
        frameRef.current = 0
      }
    }
  }, [totalNodes])

  const sideOf = (index: number) => (index % 2 === 0 ? 'left' : 'right')

  return (
    <div className="trail" ref={trailRef}>
      <div className="trail-line" aria-hidden="true">
        <span className="trail-fill" ref={fillRef} />
      </div>
      <PixelWalker ref={walkerRef} />

      {milestones.map((item, index) => {
        const isOpen = open === index
        return (
          <div className={`trail-item ${sideOf(index)} ${index < reached ? 'reached' : ''}`} key={item.title}>
            <span className="trail-when">{item.years}</span>
            <span className="trail-node" ref={(el) => { nodeRefs.current[index] = el }} />
            <article className={`trail-card ${item.kind} ${isOpen ? 'open' : ''}`}>
              <button
                aria-expanded={isOpen}
                className="trail-head"
                onClick={() => setOpen(isOpen ? -1 : index)}
                type="button"
              >
                <span className="trail-meta">
                  <b className="trail-kind">{item.kind === 'work' ? 'Work' : 'School'}</b>
                  <small>{item.place}</small>
                </span>
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
                <span className="trail-chevron"><ChevronIcon /></span>
              </button>
              <div className="trail-more">
                <div>
                  <ul>
                    {item.details.map((line) => <li key={line}>{line}</li>)}
                  </ul>
                  <div className="trail-tags">
                    {item.tags.map((tag) => <span key={tag}>{tag}</span>)}
                  </div>
                </div>
              </div>
            </article>
          </div>
        )
      })}

      <div className={`trail-item next ${sideOf(milestones.length)} ${milestones.length < reached ? 'reached' : ''}`}>
        <span className="trail-when">Next</span>
        <span className="trail-node" ref={(el) => { nodeRefs.current[milestones.length] = el }} />
        <article className="trail-card next-card">
          <div className="trail-head static">
            <span className="trail-meta"><b className="trail-kind">Unlocked</b><small>Next checkpoint</small></span>
            <h3>Maybe with you?</h3>
            <p>I’m open to new opportunities and ideas worth building.</p>
            <button className="pixel-button primary trail-cta" onClick={onContact} type="button">
              <MailIcon size={16} /> Say hello
            </button>
          </div>
        </article>
      </div>
    </div>
  )
}

type ContactPhase = 'waiting' | 'walking' | 'hold' | 'offer' | 'toss' | 'turn' | 'ready' | 'opening' | 'open' | 'closing'

type ContactSceneHandle = {
  isReady: () => boolean
  waitUntilReady: (timeoutMs: number) => Promise<boolean>
  open: (force?: boolean) => void
}

const ContactScene = forwardRef<ContactSceneHandle>(function ContactScene(_, ref) {
  const sceneRef = useRef<HTMLDivElement>(null)
  const envelopeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const readyWaitersRef = useRef(new Set<(ready: boolean) => void>())
  const phaseRef = useRef<ContactPhase>('waiting')
  const restoreFocusRef = useRef(false)
  const suppressRestoredFocusWaveRef = useRef(false)
  const openingRef = useRef(false)
  const letterOffsetYRef = useRef(0)
  const cheerTimeoutRef = useRef<number | null>(null)
  const letterEmoteTimeoutRef = useRef<number | null>(null)
  const sceneEmoteTimeoutRef = useRef<number | null>(null)
  const sceneEmoteShownRef = useRef(false)
  const copyTimeoutRef = useRef<number | null>(null)
  const [phase, setPhase] = useState<ContactPhase>('waiting')
  const [active, setActive] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [cheering, setCheering] = useState(false)
  const [letterEmoteVisible, setLetterEmoteVisible] = useState(false)
  const [sceneEmoteVisible, setSceneEmoteVisible] = useState(false)
  const [copyStatus, setCopyStatus] = useState('Copy')
  phaseRef.current = phase

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) setPhase('ready')

    if (typeof IntersectionObserver === 'undefined') {
      setActive(true)
      if (!reducedMotion) setPhase('walking')
      return
    }

    let started = reducedMotion
    const observer = new IntersectionObserver(([entry]) => {
      setActive(entry.isIntersecting)
      if (entry.isIntersecting && entry.intersectionRatio >= 0.45 && !started) {
        started = true
        setPhase('walking')
      }
    }, { threshold: [0, 0.45] })

    observer.observe(scene)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const transitions: Partial<Record<ContactPhase, [ContactPhase, number]>> = {
      hold: ['offer', 500],
      offer: ['toss', 500],
      toss: ['turn', 700],
      turn: ['ready', 1200],
      opening: ['open', 850],
      closing: ['ready', 1000],
    }
    const transition = transitions[phase]
    if (!transition) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = reducedMotion && (phase === 'opening' || phase === 'closing') ? 150 : transition[1]
    const timeout = window.setTimeout(() => setPhase(transition[0]), duration)
    return () => window.clearTimeout(timeout)
  }, [phase])

  useEffect(() => {
    if (letterEmoteTimeoutRef.current !== null) {
      window.clearTimeout(letterEmoteTimeoutRef.current)
      letterEmoteTimeoutRef.current = null
    }
    if (phase !== 'open') {
      setLetterEmoteVisible(false)
      return
    }
    letterEmoteTimeoutRef.current = window.setTimeout(() => {
      letterEmoteTimeoutRef.current = null
      setLetterEmoteVisible(true)
    }, 250)
    return () => {
      if (letterEmoteTimeoutRef.current !== null) {
        window.clearTimeout(letterEmoteTimeoutRef.current)
        letterEmoteTimeoutRef.current = null
      }
    }
  }, [phase])

  useEffect(() => {
    if (phase === 'turn') {
      sceneEmoteShownRef.current = true
      setSceneEmoteVisible(true)
      sceneEmoteTimeoutRef.current = window.setTimeout(() => {
        sceneEmoteTimeoutRef.current = null
        setSceneEmoteVisible(false)
      }, 2500)
    } else if (phase === 'waiting' || phase === 'walking' || phase === 'hold' || phase === 'offer' || phase === 'toss') {
      if (sceneEmoteTimeoutRef.current !== null) {
        window.clearTimeout(sceneEmoteTimeoutRef.current)
        sceneEmoteTimeoutRef.current = null
      }
      sceneEmoteShownRef.current = false
      setSceneEmoteVisible(false)
    }
  }, [phase])

  useEffect(() => {
    if (phase === 'ready') {
      openingRef.current = false
      readyWaitersRef.current.forEach((resolve) => resolve(true))
      if (restoreFocusRef.current) {
        restoreFocusRef.current = false
        setFocused(false)
        suppressRestoredFocusWaveRef.current = true
        envelopeRef.current?.focus()
        suppressRestoredFocusWaveRef.current = false
      }
    }
  }, [phase])

  useEffect(() => () => {
    readyWaitersRef.current.forEach((resolve) => resolve(false))
    if (cheerTimeoutRef.current !== null) window.clearTimeout(cheerTimeoutRef.current)
    if (letterEmoteTimeoutRef.current !== null) window.clearTimeout(letterEmoteTimeoutRef.current)
    if (sceneEmoteTimeoutRef.current !== null) window.clearTimeout(sceneEmoteTimeoutRef.current)
    if (copyTimeoutRef.current !== null) window.clearTimeout(copyTimeoutRef.current)
  }, [])

  const startOpening = (force = false) => {
    if (openingRef.current || (phaseRef.current !== 'ready' && !force)) return
    openingRef.current = true
    const envelope = envelopeRef.current?.querySelector<HTMLElement>('.envelope')
    if (envelope) {
      const envelopeRect = envelope.getBoundingClientRect()
      letterOffsetYRef.current = envelopeRect.top + envelopeRect.height / 2 - window.innerHeight / 2
    }
    setHovered(false)
    setFocused(false)
    setLetterEmoteVisible(false)
    if (sceneEmoteTimeoutRef.current !== null) {
      window.clearTimeout(sceneEmoteTimeoutRef.current)
      sceneEmoteTimeoutRef.current = null
    }
    setSceneEmoteVisible(false)
    setPhase('opening')
    if (cheerTimeoutRef.current !== null) window.clearTimeout(cheerTimeoutRef.current)
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCheering(true)
      cheerTimeoutRef.current = window.setTimeout(() => setCheering(false), 1200)
    }
  }

  const startClosing = () => {
    if (phaseRef.current !== 'opening' && phaseRef.current !== 'open') return
    restoreFocusRef.current = true
    if (cheerTimeoutRef.current !== null) {
      window.clearTimeout(cheerTimeoutRef.current)
      cheerTimeoutRef.current = null
    }
    setCheering(false)
    setHovered(false)
    setFocused(false)
    setLetterEmoteVisible(false)
    setPhase('closing')
  }

  const setDialogRef = useCallback((node: HTMLElement | null) => {
    dialogRef.current = node
    if (node) node.style.setProperty('--letter-offset-y', `${letterOffsetYRef.current}px`)
  }, [])

  useImperativeHandle(ref, () => ({
    isReady: () => phaseRef.current === 'ready',
    waitUntilReady: (timeoutMs) => {
      if (phaseRef.current === 'ready') return Promise.resolve(true)
      return new Promise((resolve) => {
        let timeoutId = 0
        const finish = (ready: boolean) => {
          window.clearTimeout(timeoutId)
          readyWaitersRef.current.delete(finish)
          resolve(ready)
        }
        readyWaitersRef.current.add(finish)
        timeoutId = window.setTimeout(() => finish(false), timeoutMs)
      })
    },
    open: startOpening,
  }), [])

  useEffect(() => {
    if (phase !== 'opening' && phase !== 'open' && phase !== 'closing') return
    const dialog = dialogRef.current
    if (!dialog) return
    if (phase === 'opening') closeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && phase !== 'closing') {
        event.preventDefault()
        startClosing()
        return
      }
      if (event.key !== 'Tab') return
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])',
      )).filter((element) => element.offsetParent !== null)
      if (!focusable.length) {
        event.preventDefault()
        dialog.focus()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const current = document.activeElement
      if (event.shiftKey && (current === first || current === dialog || !dialog.contains(current))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (current === last || !dialog.contains(current))) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [phase])

  const copyEmail = async () => {
    const email = 'rmmllaman@gmail.com'
    const fallbackCopy = () => {
      const input = document.createElement('textarea')
      input.value = email
      input.setAttribute('readonly', '')
      input.style.position = 'fixed'
      input.style.opacity = '0'
      document.body.appendChild(input)
      const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
      try {
        input.select()
        if (!document.execCommand('copy')) throw new Error('Clipboard copy failed')
      } finally {
        input.remove()
        previousFocus?.focus()
      }
    }

    try {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(email)
        } catch {
          fallbackCopy()
        }
      } else {
        fallbackCopy()
      }
      setCopyStatus('Copied!')
    } catch {
      setCopyStatus('Copy failed')
    }
    if (copyTimeoutRef.current !== null) window.clearTimeout(copyTimeoutRef.current)
    copyTimeoutRef.current = window.setTimeout(() => setCopyStatus('Copy'), 1500)
  }

  const walking = phase === 'walking'
  const visible = phase !== 'waiting'
  const sheet = phase === 'hold' || phase === 'offer' || walking ? 'side' : 'main'
  const characterState = phase === 'walking'
    ? 'carry-walk'
    : phase === 'hold'
      ? 'carry-hold'
      : phase === 'offer'
        ? 'carry-offer'
        : cheering
          ? 'cheer'
          : phase === 'closing' || phase === 'turn' || ((hovered || focused) && phase === 'ready')
            ? 'wave'
            : 'idle'
  const letterActive = phase === 'opening' || phase === 'open' || phase === 'closing'
  const characterClassName = letterActive
    ? `contact-letter-character${cheering ? ' is-jumping' : ''}`
    : `contact-character${visible ? ' is-visible' : ''}${walking ? ' is-walking' : ''}`
  const character = (
    <div
      aria-hidden="true"
      className={characterClassName}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget && phase === 'walking') setPhase('hold')
      }}
    >
      <span className="contact-character-shadow" />
      <span className="contact-character-frame">
        <span
          className="contact-character-sprite"
          data-sheet={sheet}
          data-state={characterState}
          style={{
            backgroundImage: `url("${BASE}sprites/${sheet === 'side' ? 'rommel-side.png' : 'rommel-sprite.png'}")`,
          }}
        />
        {letterActive && (
          <span
            aria-hidden="true"
            className={`contact-emote contact-letter-emote${phase === 'open' && letterEmoteVisible ? ' is-visible' : ''}`}
            data-emote="heart"
            data-placement="left"
            style={{ backgroundImage: `url("${BASE}sprites/emotes-tail.png")` }}
          />
        )}
        {!letterActive && (
          <span
            aria-hidden="true"
            className={`contact-emote${sceneEmoteVisible ? ' is-visible' : ''}`}
            data-emote="heart"
            data-placement="right"
            style={{ backgroundImage: `url("${BASE}sprites/emotes-tail.png")` }}
          />
        )}
      </span>
    </div>
  )

  return (
    <>
      <div
        className={`contact-scene${letterActive ? ' is-letter-active' : ''}`}
        data-active={active ? 'true' : 'false'}
        data-phase={phase}
        ref={sceneRef}
      >
        {!letterActive && character}

        {phase === 'turn' && (
          <span aria-hidden="true" className="contact-sparkles">
            <i /><i /><i /><i />
          </span>
        )}

        {phase === 'opening' && (
          <span aria-hidden="true" className="contact-confetti">
            <i /><i /><i /><i /><i /><i />
          </span>
        )}

        <button
          aria-label="Open Rommel's letter"
          className={`envelope-button${phase === 'toss' || phase === 'turn' || phase === 'ready' || letterActive ? ' is-visible' : ''}${phase === 'ready' ? ' is-ready' : ''}${phase === 'toss' ? ' is-tossing' : ''}${phase === 'opening' ? ' is-opening' : ''}${phase === 'open' ? ' is-open' : ''}${phase === 'closing' ? ' is-closing' : ''}`}
          disabled={phase !== 'ready'}
          onBlur={() => setFocused(false)}
          onClick={() => startOpening()}
          onFocus={() => {
            if (!suppressRestoredFocusWaveRef.current) setFocused(true)
          }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          tabIndex={phase === 'ready' ? 0 : -1}
          ref={envelopeRef}
          type="button"
        >
          <span className="envelope">
            <i className="envelope-flap" />
            <b>RL</b>
          </span>
          <span aria-hidden="true" className={`contact-letter-label${phase === 'ready' && !sceneEmoteVisible ? ' is-visible' : ''}${sceneEmoteShownRef.current ? ' is-after-emote' : ''}`}>
            Open my letter
          </span>
          <span aria-hidden="true" className={`contact-arrow${phase === 'ready' ? ' is-visible' : ''}`} />
        </button>
      </div>
      {letterActive && createPortal(
        <div className={`contact-letter-overlay is-${phase}`}>
          <div
            aria-hidden="true"
            className={`contact-letter-scrim is-${phase}`}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) startClosing()
            }}
          />
          <article
            aria-labelledby="contact-letter-title"
            aria-modal="true"
            className={`contact-letter-card letter-card is-${phase}`}
            ref={setDialogRef}
            role="dialog"
            tabIndex={-1}
          >
            <div aria-hidden="true" className="letter-frame" />
            <button
              aria-label="Close letter"
              className="contact-letter-close"
              onClick={startClosing}
              ref={closeButtonRef}
              type="button"
            >
              ×
            </button>
            <div aria-hidden="true" className="contact-letter-stamp">RL</div>
            <div className="letter-scroll">
              <p className="contact-letter-date">A note from Quezon City</p>
              <div className="contact-letter-heading">
                {character}
                <h2 id="contact-letter-title">Hello, new friend!</h2>
              </div>
              <div className="contact-letter-rule" />
              <p>
                Thanks for taking the time to explore my little corner of the web. I’m always excited
                to meet people who care about thoughtful ideas and useful technology.
              </p>
              <p>
                Whether you have a role in mind, a project we could build, or simply want to connect,
                my inbox is open. Let’s turn a good idea into something real.
              </p>
              <div className="contact-letter-rows">
                <div className="contact-letter-row">
                  <strong>Email</strong>
                  <div className="contact-letter-email">
                    <span>rmmllaman@gmail.com</span>
                    <span className="contact-letter-actions">
                      <a href="mailto:rmmllaman@gmail.com">Email me</a>
                      <button aria-live="polite" onClick={copyEmail} type="button">{copyStatus}</button>
                    </span>
                  </div>
                </div>
                <div className="contact-letter-row">
                  <strong>Resume</strong>
                  <a href="/Rommel-Laman-Resume.pdf" download>Download</a>
                </div>
                <div className="contact-letter-row">
                  <strong>Location</strong>
                  <span>Quezon City, Philippines</span>
                </div>
              </div>
              <p className="contact-letter-signoff">Warmly,<strong>Rommel</strong></p>
            </div>
          </article>
        </div>,
        document.body,
      )}
    </>
  )
})

/* ───────────────────────── App ───────────────────────── */

function App() {
  const [viewing, setViewing] = useState<Project | null>(null)
  const [roleIndex, setRoleIndex] = useState(0)
  const [typedRole, setTypedRole] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const contactSceneRef = useRef<ContactSceneHandle>(null)
  const returnHashRef = useRef('#projects')
  const setProjectHash = (projectId: string, replace = false) => {
    const url = `${window.location.pathname}${window.location.search}#${projectId}`
    if (replace) window.history.replaceState(window.history.state, '', url)
    else window.history.pushState(window.history.state, '', url)
  }
  const closeProject = () => {
    setViewing(null)
    if (projects.some((project) => `#${project.id}` === window.location.hash)) {
      const url = `${window.location.pathname}${window.location.search}${returnHashRef.current}`
      window.history.replaceState(window.history.state, '', url)
    }
  }
  const openContact = async () => {
    closeProject()
    const contactSection = document.getElementById('contact')
    const scene = contactSceneRef.current
    const wasReady = scene?.isReady() ?? false
    let scrollCancelled = false
    let scrollSettled = false
    let scrollFrame = 0
    let restoreScrollBehavior: (() => void) | null = null
    let resolveScrollFinished = () => {}
    let cancelScroll = () => {}
    let onScrollKeyDown = (_event: KeyboardEvent) => {}
    const scrollFinished = new Promise<void>((resolve) => {
      resolveScrollFinished = resolve
    })
    const cleanupScrollListeners = () => {
      window.removeEventListener('wheel', cancelScroll)
      window.removeEventListener('pointerdown', cancelScroll)
      window.removeEventListener('touchstart', cancelScroll)
      window.removeEventListener('keydown', onScrollKeyDown)
    }
    const finishScroll = () => {
      if (scrollSettled) return
      scrollSettled = true
      window.cancelAnimationFrame(scrollFrame)
      scrollFrame = 0
      restoreScrollBehavior?.()
      restoreScrollBehavior = null
      resolveScrollFinished()
    }
    cancelScroll = () => {
      if (scrollCancelled) return
      scrollCancelled = true
      cleanupScrollListeners()
      finishScroll()
    }
    onScrollKeyDown = (event: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
        cancelScroll()
      }
    }
    window.addEventListener('wheel', cancelScroll, { passive: true })
    window.addEventListener('pointerdown', cancelScroll, { passive: true })
    window.addEventListener('touchstart', cancelScroll, { passive: true })
    window.addEventListener('keydown', onScrollKeyDown)
    if (contactSection) {
      const startY = window.scrollY
      const bounds = contactSection.getBoundingClientRect()
      const maxY = document.documentElement.scrollHeight - window.innerHeight
      const targetY = Math.max(
        0,
        Math.min(maxY, startY + bounds.top + bounds.height / 2 - window.innerHeight / 2),
      )
      const distance = targetY - startY

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(distance) < 1) {
        window.scrollTo({ top: targetY, behavior: 'instant' })
        finishScroll()
      } else {
        const root = document.documentElement
        const previousScrollBehavior = root.style.scrollBehavior
        root.style.scrollBehavior = 'auto'
        restoreScrollBehavior = () => {
          root.style.scrollBehavior = previousScrollBehavior
        }
        const startedAt = performance.now()
        const duration = 1000
        const animateScroll = (time: number) => {
          if (scrollCancelled) return
          const progress = Math.min((time - startedAt) / duration, 1)
          const easedProgress = 1 - (1 - progress) ** 3
          window.scrollTo({
            top: startY + distance * easedProgress,
            behavior: 'auto',
          })
          if (progress < 1) {
            scrollFrame = window.requestAnimationFrame(animateScroll)
          } else {
            finishScroll()
          }
        }
        scrollFrame = window.requestAnimationFrame(animateScroll)
      }
    } else {
      finishScroll()
    }

    if (wasReady) {
      await scrollFinished
      if (scrollCancelled) return
      cleanupScrollListeners()
      scene?.open()
      return
    }
    const ready = await Promise.all([
      scrollFinished,
      scene?.waitUntilReady(4000) ?? Promise.resolve(false),
    ])
    if (scrollCancelled) return
    cleanupScrollListeners()
    scene?.open(!ready[1])
  }
  const openProject = (project: Project) => {
    const currentHash = window.location.hash
    returnHashRef.current = projects.some((item) => `#${item.id}` === currentHash)
      ? '#projects'
      : currentHash || '#projects'
    if (currentHash !== `#${project.id}`) setProjectHash(project.id)
    setViewing(project)
  }
  const navigateProject = (project: Project) => {
    setProjectHash(project.id, true)
    setViewing(project)
  }

  useEffect(() => {
    const syncProjectFromHash = () => {
      const projectId = window.location.hash.slice(1)
      const project = projects.find((item) => item.id === projectId)
      if (project) {
        setViewing(project)
      } else {
        setViewing((current) => current ? null : current)
      }
    }
    syncProjectFromHash()
    window.addEventListener('hashchange', syncProjectFromHash)
    return () => window.removeEventListener('hashchange', syncProjectFromHash)
  }, [])

  useEffect(() => {
    document.body.style.overflow = viewing !== null ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [viewing])

  useEffect(() => {
    const currentRole = roles[roleIndex]
    const isComplete = !isDeleting && typedRole === currentRole
    const isEmpty = isDeleting && typedRole === ''

    const timeout = window.setTimeout(() => {
      if (isComplete) {
        setIsDeleting(true)
      } else if (isEmpty) {
        setIsDeleting(false)
        setRoleIndex((current) => (current + 1) % roles.length)
      } else {
        const nextLength = typedRole.length + (isDeleting ? -1 : 1)
        setTypedRole(currentRole.slice(0, nextLength))
      }
    }, isComplete ? 1400 : isEmpty ? 250 : isDeleting ? 45 : 85)

    return () => window.clearTimeout(timeout)
  }, [isDeleting, roleIndex, typedRole])

  return (
    <main>
      <nav className="topbar" aria-label="Main navigation">
        <a className="brand" href="#home" aria-label="Rommel Laman, home">
          <span className="brand-mark">RL</span>
          <span>Rommel<span className="brand-dot">.</span></span>
        </a>
        <div className="nav-links">
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#projects">Projects</a>
          <a href="#experience">Journey</a>
        </div>
        <button className="nav-mail" onClick={openContact}>
          <MailIcon />
          <span>Say hello</span>
        </button>
      </nav>

      <section className="hero" id="home">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span /> Welcome to my little corner</div>
            <h1>Hi, I’m <span>Rommel.</span><br />I build ideas that work.</h1>
            <div className="typing-role" aria-label={`I’m a ${roles[roleIndex]}`}>
              <span>I’m a</span>
              <strong aria-hidden="true">{typedRole}</strong>
              <i aria-hidden="true" />
            </div>
            <p className="hero-summary">
              B.S. Computer Engineering Technology graduate from TUP. Passionate about creating
              user-friendly, efficient, and innovative applications — driven to continuously learn
              and turn ideas into reality.
            </p>
            <div className="hero-actions">
              <a
                className="pixel-button primary"
                href="#projects"
                onBlur={() => dispatchHeroCta('explore', 'leave')}
                onFocus={(event) => {
                  if (event.currentTarget.matches(':focus-visible')) dispatchHeroCta('explore', 'enter')
                }}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
                    dispatchHeroCta('explore', 'enter')
                  }
                }}
                onPointerLeave={() => dispatchHeroCta('explore', 'leave')}
              >
                Explore my work <ArrowIcon />
              </a>
              <button
                className="pixel-button secondary"
                onBlur={() => dispatchHeroCta('message', 'leave')}
                onClick={openContact}
                onFocus={(event) => {
                  if (event.currentTarget.matches(':focus-visible')) dispatchHeroCta('message', 'enter')
                }}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
                    dispatchHeroCta('message', 'enter')
                  }
                }}
                onPointerLeave={() => dispatchHeroCta('message', 'leave')}
              >
                <MailIcon size={18} /> Send a message
              </button>
            </div>
            <div className="hero-status">
              <span className="status-light" />
              Available for new opportunities
            </div>
          </div>
          <div className="scene-wrap">
            <HeroDeck />
          </div>
        </div>
        <a className="scroll-cue" href="#about"><span>Scroll wander</span><i /></a>
      </section>

      <AboutSection />

      <SkillsSection />

      <ProjectsSection onOpen={openProject} />

      <section className="section journey-section" id="experience">
        <div className="section-heading">
          <span className="section-number">04</span>
          <div>
            <p className="overline">My journey</p>
            <h2>Experience trail</h2>
          </div>
          <p className="heading-note dark">Scroll to walk the trail.</p>
        </div>
        <JourneyTrail onContact={openContact} />
      </section>

      <section className="contact-section" id="contact">
        <div className="contact-landscape" aria-hidden="true">
          <div className="contact-hill" /><div className="contact-hill second" />
        </div>
        <div className="contact-stage">
          <div className="contact-content">
            <p className="overline">You’ve got mail</p>
            <h2>Let’s build something<br /><em>great together.</em></h2>
            <p>Have an opportunity, a project idea, or just want to say hello? Open the letter — I’d love to hear from you.</p>
          </div>
          <ContactScene ref={contactSceneRef} />
        </div>
      </section>

      <footer>
        <a className="brand footer-brand" href="#home"><span className="brand-mark">RL</span><span>Rommel<span className="brand-dot">.</span></span></a>
        <p>Designed & built with curiosity in Quezon City.</p>
        <div className="footer-links">
          <a href="mailto:rmmllaman@gmail.com">Email</a>
          <a href="/Rommel-Laman-Resume.pdf" download><DownloadIcon /> Resume</a>
          <a href="#home">Back to top ↑</a>
        </div>
      </footer>

      {viewing && <ProjectViewer onClose={closeProject} onNavigate={navigateProject} project={viewing} />}

    </main>
  )
}

export default App
