'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform,
} from 'framer-motion'
import {
  Hash, Link2, GitBranch, Waypoints, Repeat, Layers, ListTree,
  ArrowUpDown, Braces, Sigma, Grid3x3, MessageSquareText,
  Building2, Palette, CheckCircle2, CircleDashed, XCircle, HelpCircle, ChevronDown,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Reveal } from './Reveal'
import { CountUp } from './CountUp'
import { Marquee } from './Marquee'
import { MagneticButton } from './MagneticButton'

export interface Catalog {
  topics: number
  concepts: number
  interview_questions: number
  companies: number
}

export interface LeaderboardItem {
  concept_name: string
  misconception_rate: number
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

const TOPICS = [
  { id: 'arrays_hashing', name: 'Arrays & Hashing', count: 11, icon: Hash },
  { id: 'linked_lists', name: 'Linked Lists', count: 10, icon: Link2 },
  { id: 'binary_trees', name: 'Binary Trees', count: 11, icon: GitBranch },
  { id: 'graphs', name: 'Graphs', count: 17, icon: Waypoints },
  { id: 'dynamic_programming', name: 'Dynamic Programming', count: 10, icon: Repeat },
  { id: 'heaps', name: 'Heaps', count: 6, icon: Layers },
  { id: 'tries', name: 'Tries', count: 5, icon: ListTree },
  { id: 'stacks_queues', name: 'Stacks & Queues', count: 7, icon: Braces },
  { id: 'bit_string_manipulation', name: 'Bit & String Manipulation', count: 11, icon: Grid3x3 },
  { id: 'patterns', name: 'Patterns', count: 8, icon: Waypoints },
  { id: 'sorting_fundamentals', name: 'Sorting Fundamentals', count: 6, icon: ArrowUpDown },
  { id: 'math_number_theory', name: 'Math & Number Theory', count: 5, icon: Sigma },
  { id: 'advanced_trees', name: 'Advanced Trees', count: 3, icon: GitBranch },
]

const COMPANIES = [
  'Amazon', 'Google', 'Meta', 'Netflix', 'Microsoft', 'Apple', 'Uber', 'Bloomberg',
  'Stripe', 'TCS', 'Infosys', 'Wipro', 'Flipkart', 'Swiggy', 'Paytm',
]

const STAGES = [
  { n: '01', title: 'Explain it your way', body: 'Pick a concept and explain it in your own words — no multiple choice, no fill-in-the-blank.' },
  { n: '02', title: 'Answer follow-up probes', body: 'CIP asks about whatever you left out or glossed over, the same way a real interviewer presses on a thin answer.' },
  { n: '03', title: 'Solve a challenge task', body: 'A short problem that only works if you actually understood the concept, not just recognized its name.' },
]

const STATES = [
  { label: 'Misconception', desc: 'You confidently believe something incorrect. The headline signal.', color: 'misconception', Icon: HelpCircle },
  { label: 'Missing', desc: "You didn't mention it at all.", color: 'missing', Icon: XCircle },
  { label: 'Weak', desc: 'You got there, but needed a follow-up probe.', color: 'weak', Icon: CircleDashed },
  { label: 'Known', desc: 'You demonstrated this clearly, unprompted.', color: 'known', Icon: CheckCircle2 },
]

// Real question, real company tag, real concept — pulled directly from
// the interview_questions table, not invented for the landing page.
const SAMPLE_QUESTIONS = [
  { company: 'Amazon', concept: '0/1 Knapsack', prompt: 'Partition Equal Subset Sum — determine if an array can be split into two subsets with equal sum.', difficulty: 'Medium' },
  { company: 'Google', concept: 'Tries', prompt: 'Implement Trie (Prefix Tree) — design a trie with insert, search, and startsWith operations.', difficulty: 'Medium' },
  { company: 'Netflix', concept: 'Bellman-Ford', prompt: 'Cheapest Flights Within K Stops — find the cheapest price using at most k stops.', difficulty: 'Medium' },
]

const FAQS = [
  { q: 'How is this different from just doing LeetCode?', a: "LeetCode tells you pass or fail on a test case. It can't tell you that you explained the recurrence wrong even though your code happened to work, or that you're one edge case away from a misconception you don't know you have. CIP is built specifically to catch that gap." },
  { q: "What if I don't know an answer at all?", a: "That's the Missing state, and it's treated completely differently from a misconception. Missing means you haven't covered it — nothing to unlearn, just something to learn. Misconception means you actively believe something incorrect, which is a different (and more dangerous) problem to fix." },
  { q: 'Does Mock Interview Mode cover behavioral rounds too?', a: "Not yet — it's coding-questions-only right now. Behavioral question support is on the roadmap but not built." },
  { q: 'Do I need to already be good at DSA to use this?', a: "No — that's the point. The diagnostic works the same way whether you're starting from zero on a topic or think you've already mastered it. The Prerequisite graphs also show you what to learn first if you're starting fresh." },
  { q: 'Is it free?', a: 'Free to use right now, no credit card required to start.' },
]

function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2 font-display font-bold tracking-tight text-primary">
      <span className="inline-block w-2.5 h-2.5 rounded-[3px] bg-accent" />
      CIP
    </span>
  )
}

function SectionHeading({ children, sub }: { children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="mb-14">
      <h2 className="font-display font-bold text-2xl md:text-4xl text-primary mb-3 tracking-tight">{children}</h2>
      {sub && <p className="text-secondary max-w-lg">{sub}</p>}
    </div>
  )
}

function HeroLine({ children, delay }: { children: React.ReactNode; delay: number }) {
  const reduce = useReducedMotion()
  return (
    <span className="block overflow-hidden pb-[0.1em]">
      <motion.span
        className="block"
        initial={reduce ? false : { y: '110%' }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  )
}

function Ticker({ items }: { items: LeaderboardItem[] }) {
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  useEffect(() => {
    if (reduce || items.length < 2) return
    const id = setInterval(() => setI((v) => (v + 1) % items.length), 3200)
    return () => clearInterval(id)
  }, [items.length, reduce])
  if (items.length === 0) return null
  const cur = items[i % items.length]
  return (
    <div className="mt-10 h-7 flex items-center justify-center font-mono text-xs text-secondary">
      <span className="w-1.5 h-1.5 rounded-full bg-accent mr-3 shrink-0" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={cur.concept_name}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -10 }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          {Math.round(Number(cur.misconception_rate))}% of learners held a misconception about{' '}
          <span className="text-primary">{cur.concept_name}</span>
        </motion.span>
      </AnimatePresence>
    </div>
  )
}

function Nav({ onCta }: { onCta: () => void }) {
  const [scrolled, setScrolled] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 })
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <>
      <motion.div
        style={{ scaleX: progress }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-accent origin-left z-[60]"
      />
      <header
        className={cn(
          'fixed top-0 inset-x-0 z-50 transition-colors duration-300 border-b',
          scrolled ? 'bg-bg/80 backdrop-blur-md border-border-subtle' : 'bg-transparent border-transparent'
        )}
        style={scrolled ? { backgroundColor: 'rgba(10,10,18,0.8)' } : undefined}
      >
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Wordmark />
          <button
            onClick={onCta}
            className="text-sm font-display font-medium text-secondary hover:text-primary transition-colors cursor-pointer"
          >
            Sign in
          </button>
        </div>
      </header>
    </>
  )
}

function MisconceptionExample() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6 md:p-8">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--misconception)' }} />
        <span className="font-mono text-xs text-muted uppercase tracking-wide">
          Recursion Fundamentals — real example from CIP
        </span>
      </div>
      <div className="mb-5">
        <div className="text-xs font-mono text-muted mb-2">What a lot of people believe:</div>
        <p className="text-primary text-base leading-relaxed">
          "A missing or incorrectly-placed base case just causes a slightly wrong answer."
        </p>
      </div>
      <div>
        <div className="text-xs font-mono mb-2" style={{ color: 'var(--misconception)' }}>What actually happens:</div>
        <p className="text-secondary text-sm leading-relaxed">
          A base case that's missing, unreachable, or checked after the recursive call causes
          infinite recursion and a stack overflow crash — not a "slightly wrong" answer. The
          base case must be checked before any recursive call, and the recursive case must
          shrink the input toward it on every call.
        </p>
      </div>
    </div>
  )
}

function TopicChip({ t }: { t: (typeof TOPICS)[number] }) {
  return (
    <div className="flex items-center gap-3 px-5 py-3 rounded-full border border-border bg-bg whitespace-nowrap hover:border-accent transition-colors">
      <t.icon className="w-4 h-4 text-secondary" />
      <span className="text-sm text-primary">{t.name}</span>
      <span className="font-mono text-xs text-muted">{t.count}</span>
    </div>
  )
}

function Faq({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  return (
    <div className="border-b border-border-subtle">
      <button
        onClick={onToggle}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-4 py-5 text-left cursor-pointer"
      >
        <h3 className="font-display font-semibold text-primary">{q}</h3>
        <ChevronDown className={cn('w-4 h-4 text-secondary shrink-0 transition-transform duration-300', open && 'rotate-180 text-accent')} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="overflow-hidden"
          >
            <p className="text-secondary text-sm leading-relaxed pb-5">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function LandingPage({
  catalog,
  leaderboard,
}: {
  catalog: Catalog
  leaderboard: LeaderboardItem[]
}) {
  const router = useRouter()
  const reduce = useReducedMotion()
  const go = () => router.push('/auth')
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const stepsRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress: stepsProgress } = useScroll({
    target: stepsRef,
    offset: ['start 75%', 'end 60%'],
  })
  const lineScale = useTransform(stepsProgress, [0, 1], [0, 1])

  const half = Math.ceil(TOPICS.length / 2)
  const rowA = TOPICS.slice(0, half)
  const rowB = TOPICS.slice(half)

  const stats = [
    { value: catalog.concepts, label: 'concepts' },
    { value: catalog.topics, label: 'topics' },
    { value: catalog.interview_questions, label: 'interview questions' },
    { value: catalog.companies, label: 'companies covered' },
  ]

  const features = [
    { Icon: MessageSquareText, title: 'Mock Interview Mode', body: `${catalog.interview_questions} questions across every topic in the platform, each with an opening prompt, a hint ladder, and a scoring rubric — run end to end like a real coding interview.` },
    { Icon: Building2, title: 'Company-tagged questions', body: 'Amazon, Google, Meta, Netflix, Microsoft, Apple, Uber, Bloomberg, Stripe, plus an Indian placement tier: TCS, Infosys, Wipro, Flipkart, Swiggy, Paytm.' },
    { Icon: GitBranch, title: 'Prerequisite graphs', body: 'Every topic renders as a real dependency graph, so you can see what to learn first instead of jumping in at random.' },
    { Icon: Palette, title: 'Built for long study sessions', body: 'Dark by default, with a light theme when you want it. Command palette (⌘K) to jump anywhere without reaching for the mouse.' },
  ]

  return (
    // data-theme="dark" pins the landing page to the brand palette even if
    // the app is in light theme.
    <main data-theme="dark" className="min-h-screen bg-bg text-primary overflow-x-hidden">
      <Nav onCta={go} />

      {/* Hero — Ink */}
      <section className="relative px-6 pt-36 pb-24 md:pt-44 md:pb-32 overflow-hidden">
        <motion.div
          aria-hidden
          className="absolute -top-40 left-1/2 -translate-x-[75%] w-[620px] h-[620px] rounded-full blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(59,63,217,0.35), transparent 65%)' }}
          animate={reduce ? undefined : { x: [0, 50, 0], y: [0, 30, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          aria-hidden
          className="absolute top-20 left-1/2 w-[480px] h-[480px] rounded-full blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(29,32,66,0.9), transparent 65%)' }}
          animate={reduce ? undefined : { x: [0, -40, 0], y: [0, -30, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none opacity-40"
          style={{
            backgroundImage:
              'linear-gradient(var(--border-subtle) 1px, transparent 1px), linear-gradient(90deg, var(--border-subtle) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            WebkitMaskImage: 'radial-gradient(ellipse at 50% 30%, #000 20%, transparent 70%)',
            maskImage: 'radial-gradient(ellipse at 50% 30%, #000 20%, transparent 70%)',
          }}
        />

        <div className="relative max-w-3xl mx-auto flex flex-col items-center text-center">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-8"
            style={{ color: 'var(--misconception)', backgroundColor: 'var(--misconception-dim)' }}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="text-xs font-mono font-medium">Built to catch confident wrongness</span>
          </motion.div>

          <h1 className="font-display font-bold text-4xl md:text-7xl text-primary leading-[1.05] tracking-tight mb-6">
            <HeroLine delay={0.1}>It's not what you don't know.</HeroLine>
            <HeroLine delay={0.22}>
              It's what you're <span className="text-accent">sure</span> you know
            </HeroLine>
            <HeroLine delay={0.34}>and don't.</HeroLine>
          </h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6, ease: EASE }}
            className="font-body text-lg text-secondary max-w-lg mb-10"
          >
            Explain a DSA concept out loud. CIP doesn't just check if you got it
            right — it catches the specific things you're confidently wrong about,
            before an interviewer does.
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.75, ease: EASE }}
          >
            <MagneticButton onClick={go}>Find out what you're wrong about</MagneticButton>
            <p className="mt-4 text-xs text-muted font-mono">Free to start. No credit card.</p>
          </motion.div>

          <Ticker items={leaderboard} />
        </div>
      </section>

      {/* Stats — Indigo band */}
      <section className="px-6 py-14 border-y border-border-subtle bg-surface">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <div className="font-mono font-semibold text-4xl md:text-5xl text-accent">
                <CountUp value={s.value} />
              </div>
              <div className="text-sm text-secondary mt-2">{s.label}</div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Misconception spotlight — Ink */}
      <section className="px-6 py-28">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 md:gap-16 items-center">
          <Reveal dir="left">
            <MisconceptionExample />
          </Reveal>
          <Reveal dir="right" delay={0.1}>
            <div
              className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-6"
              style={{ backgroundColor: 'var(--misconception-dim)' }}
            >
              <HelpCircle className="w-7 h-7" style={{ color: 'var(--misconception)' }} />
            </div>
            <h2 className="font-display font-bold text-2xl md:text-4xl text-primary mb-4 tracking-tight">
              Every other DSA tracker asks: right or wrong?
            </h2>
            <p className="text-secondary leading-relaxed">
              That misses the scariest failure mode — walking into an interview certain
              you understand something, and being wrong in a way that only surfaces
              under real pressure.
            </p>
          </Reveal>
        </div>
      </section>

      {/* How it works — Indigo band */}
      <section className="px-6 py-28 bg-surface border-y border-border-subtle">
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <SectionHeading sub="Deterministic code does the scoring, not a vibe check.">
              Three stages, one concept at a time
            </SectionHeading>
          </Reveal>

          <div ref={stepsRef} className="relative">
            <div className="hidden md:block absolute top-[7px] left-0 right-0 h-px bg-border" />
            <motion.div
              className="hidden md:block absolute top-[7px] left-0 right-0 h-px bg-accent origin-left"
              style={{ scaleX: reduce ? 1 : lineScale }}
            />
            <div className="grid md:grid-cols-3 gap-10">
              {STAGES.map((s, i) => (
                <Reveal key={s.n} delay={i * 0.15}>
                  <div className="relative w-3.5 h-3.5 rounded-full bg-accent mb-6 hidden md:block" />
                  <div className="font-mono text-sm text-muted mb-3">{s.n}</div>
                  <h3 className="font-display font-semibold text-lg text-primary mb-2">{s.title}</h3>
                  <p className="text-secondary text-sm leading-relaxed">{s.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Four states — Ink */}
      <section className="px-6 py-28">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <SectionHeading sub="Every session also tells you what's solid, what's shaky, and what you haven't covered at all.">
              Misconception is the headline. It's not the only signal.
            </SectionHeading>
          </Reveal>

          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory -mx-6 px-6 pb-2 lg:mx-0 lg:px-0 lg:grid lg:grid-cols-4 lg:overflow-visible">
            {STATES.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.1} className="snap-center shrink-0 w-[78%] sm:w-[46%] lg:w-auto">
                <div
                  className="h-full p-5 rounded-2xl border bg-surface"
                  style={{ borderColor: `color-mix(in srgb, var(--${s.color}) 35%, transparent)` }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: `var(--${s.color}-dim)` }}
                  >
                    <s.Icon className="w-5 h-5" style={{ color: `var(--${s.color})` }} />
                  </div>
                  <div className="font-display font-semibold text-primary mb-1">{s.label}</div>
                  <div className="text-sm text-secondary">{s.desc}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Topics — Indigo band, marquee */}
      <section className="py-28 bg-surface border-y border-border-subtle">
        <div className="max-w-4xl mx-auto px-6">
          <Reveal>
            <SectionHeading
              sub={`From array indexing to bitmask DP and segment trees — ${catalog.concepts} concepts total, each with its own prerequisites, common misconceptions, and practice problems.`}
            >
              {catalog.topics} topics, fundamentals to pro
            </SectionHeading>
          </Reveal>
        </div>
        <div className="space-y-3">
          <Marquee duration={45}>{rowA.map((t) => <TopicChip key={t.id} t={t} />)}</Marquee>
          <Marquee duration={50} reverse>{rowB.map((t) => <TopicChip key={t.id} t={t} />)}</Marquee>
        </div>
      </section>

      {/* Sample questions — Ink */}
      <section className="px-6 py-28">
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <SectionHeading
              sub={`Every question comes with a hint ladder and a scoring rubric — these three are a sample of ${catalog.interview_questions}.`}
            >
              Real questions, tagged by company
            </SectionHeading>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-4">
            {SAMPLE_QUESTIONS.map((q, i) => (
              <Reveal key={q.company} dir={(['left', 'up', 'right'] as const)[i]} delay={i * 0.08}>
                <div className="h-full p-5 rounded-2xl border border-border bg-surface hover:border-accent transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-accent-dim text-accent">{q.company}</span>
                    <span className="text-xs text-muted">{q.difficulty}</span>
                  </div>
                  <div className="text-xs text-muted mb-2">{q.concept}</div>
                  <p className="text-sm text-secondary leading-relaxed">{q.prompt}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <div className="mt-14">
          <Marquee duration={60} reverse>
            {COMPANIES.map((c) => (
              <span key={c} className="font-display font-semibold text-xl text-muted px-6 whitespace-nowrap">{c}</span>
            ))}
          </Marquee>
        </div>
      </section>

      {/* Features — Indigo band */}
      <section className="px-6 py-28 bg-surface border-y border-border-subtle">
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <SectionHeading>What's actually in here</SectionHeading>
          </Reveal>
          <div className="grid sm:grid-cols-2 gap-10">
            {features.map((f, i) => (
              <Reveal key={f.title} dir={i % 2 === 0 ? 'left' : 'right'} delay={(i % 2) * 0.1}>
                <div className="flex gap-4">
                  <f.Icon className="w-5 h-5 mt-0.5 text-accent shrink-0" />
                  <div>
                    <h3 className="font-display font-semibold text-primary mb-1.5">{f.title}</h3>
                    <p className="text-sm text-secondary leading-relaxed">{f.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ — Ink */}
      <section className="px-6 py-28">
        <div className="max-w-2xl mx-auto">
          <Reveal>
            <SectionHeading>Questions</SectionHeading>
          </Reveal>
          <div className="border-t border-border-subtle">
            {FAQS.map((f, i) => (
              <Faq key={f.q} q={f.q} a={f.a} open={openFaq === i} onToggle={() => setOpenFaq(openFaq === i ? null : i)} />
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA — Ink with pulsing glow */}
      <section className="relative px-6 py-32 overflow-hidden border-t border-border-subtle">
        <motion.div
          aria-hidden
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[640px] rounded-full blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(198,244,50,0.14), transparent 65%)' }}
          animate={reduce ? undefined : { opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <Reveal className="relative max-w-2xl mx-auto text-center">
          <h2 className="font-display font-bold text-3xl md:text-5xl text-primary mb-8 tracking-tight">
            What are you confidently <span className="text-accent">wrong</span> about?
          </h2>
          <MagneticButton onClick={go}>Find out</MagneticButton>
        </Reveal>
      </section>

      <footer className="px-6 py-8 border-t border-border-subtle">
        <div className="max-w-5xl mx-auto flex items-center justify-between text-xs text-muted font-mono">
          <Wordmark />
          <span>Concept Intelligence Platform</span>
        </div>
      </footer>
    </main>
  )
}
