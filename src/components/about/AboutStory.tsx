import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Eye,
  Globe2,
  HeartHandshake,
  Infinity as InfinityIcon,
  Lightbulb,
  MessageCircle,
  MountainSnow,
  Quote,
  Route,
  Sprout,
  Target,
} from "lucide-react";

import { Reveal } from "@/components/home/ui";

/* ---------------------------------------------------------------- content */

const SHLOKA = {
  lines: ["सरस्वति नमस्तुभ्यं वरदे कामरूपिणि ।", "विद्यारम्भं करिष्यामि सिद्धिर्भवतु मे सदा ॥"],
  meaning:
    "Salutations to Goddess Saraswati, the giver of boons who fulfils every wish. As I begin my learning, may I always be blessed with success.",
};

const STORY = [
  "Long before Sustainable Literacy had a name, it was a childhood dream shared by two future educators who had not yet met.",
  "When Yamini was in Grade 4, she spent her afternoons playing “teacher-teacher” after school, dreaming of the day she would build her own educational institute. Around the same time, in Grade 5, Rishabh was discovering his love for words: writing as a hobby and helping his mother teach neighbourhood tuitions.",
  "Years later, their paths crossed. Both stepped into the world of education as full-time teachers and mentors, sharing the exact same calling. Through years of hands-on teaching, they realised a fundamental truth: every child is different. True, lasting literacy isn’t achieved by forcing every student into the same mould. It happens when we meet each child exactly where they stand and help them climb, step by step, ladder by ladder.",
];

const STATS = [
  { value: "2017", label: "Teaching since" },
  { value: "1:1", label: "Personalised guidance" },
  { value: "6+", label: "Curriculum pathways" },
  { value: "Global", label: "Online and worldwide", icon: Globe2 },
];

const VALUES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: HeartHandshake, title: "Understood first", text: "Every child's learning style is studied" },
  { icon: Route, title: "Custom-made", text: "One path per child, never one for all" },
  { icon: MessageCircle, title: "Patient and clear", text: "Communication that builds confidence" },
  { icon: InfinityIcon, title: "Built to last", text: "Knowledge that stays for life" },
];

type Tag = "yamini" | "rishabh" | "together" | "mission";
const TAG_STYLE: Record<Tag, { label: string; className: string }> = {
  yamini: { label: "Yamini", className: "bg-brand-start-soft text-brand-mid" },
  rishabh: { label: "Rishabh", className: "bg-accent-soft text-accent-dark" },
  together: { label: "Together", className: "border border-line bg-white text-ink-muted" },
  mission: { label: "Mission", className: "bg-accent text-ink" },
};

const MILESTONES: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  subtitle: string;
  points: { tag: Tag; label: string; text: string }[];
  peak?: boolean;
}[] = [
  {
    icon: Sprout,
    eyebrow: "Milestone 1 · Childhood dreams",
    title: "The childhood sparks",
    subtitle: "Where the seeds were planted",
    points: [
      {
        tag: "yamini",
        label: "Yamini’s vision",
        text: "In Grade 4, after-school games of “teacher-teacher” sparked a lifelong ambition to create a nurturing space for learning.",
      },
      {
        tag: "rishabh",
        label: "Rishabh’s foundation",
        text: "Beginning in Grade 5, assisting his mother with tuition and nurturing a passion for writing laid the groundwork for mentoring young minds.",
      },
    ],
  },
  {
    icon: BookOpen,
    eyebrow: "Milestone 2 · 2017",
    title: "Stepping into the classroom",
    subtitle: "Turning passion into profession",
    points: [
      {
        tag: "together",
        label: "The beginning of a calling",
        text: "Both Yamini and Rishabh officially began their full-time careers as educators, teachers and mentors.",
      },
      {
        tag: "together",
        label: "Hands-on experience",
        text: "Working closely with diverse learners, they observed first-hand how traditional, rigid teaching methods often leave unique learners behind.",
      },
    ],
  },
  {
    icon: Lightbulb,
    eyebrow: "Milestone 3 · The evolution",
    title: "Conceiving Sustainable Literacy",
    subtitle: "Custom-made education for every kid",
    points: [
      {
        tag: "together",
        label: "A shared realisation",
        text: "As their teaching evolved, Yamini and Rishabh joined forces to solve a core problem: how to make education truly personal and lasting.",
      },
      {
        tag: "together",
        label: "The “ladder-by-ladder” method",
        text: "They conceived Sustainable Literacy, a custom-made educational model designed to assess where each child stands today and build a personalised path forward.",
      },
    ],
  },
  {
    icon: MountainSnow,
    eyebrow: "Milestone 4 · Today & beyond",
    title: "Reaching the Zenith",
    subtitle: "Elevating every learner to their peak",
    points: [
      {
        tag: "mission",
        label: "Empowered growth",
        text: "Today, Sustainable Literacy stands for education that builds deep confidence, independent thinking and sustainable academic growth.",
      },
      {
        tag: "mission",
        label: "Our final destination: Zenith",
        text: "Our mission continues until every student we mentor reaches their highest potential, their personal Zenith, equipped with knowledge that lasts a lifetime.",
      },
    ],
    peak: true,
  },
];

const FOUNDERS: {
  name: string;
  initial: string;
  photo: string;
  role: string;
  headline: string;
  tone: string;
  sections: { title: string; text: string; quote?: boolean }[];
}[] = [
  {
    name: "Yamini",
    initial: "Y",
    photo: "https://media.thezenithlearning.com/uploads/yamini-5a0df10c-cb27-4d09-b058-61bba84ad376-1--0a28eb0f-f738-405d-ac47-550658011cf5.jpeg",
    role: "Co-Founder, Educator and Mentor",
    headline: "Helping every child feel understood",
    tone: "bg-brand-start-soft text-brand-mid",
    sections: [
      {
        title: "Where it began",
        text: "Yamini’s journey as an educator began long before she ever stepped into a formal classroom. As a Grade 4 student, her favourite pastime was playing “teacher-teacher” after school, a childhood game that quietly planted the seed for her dream of building her own educational institute.",
      },
      {
        title: "In the classroom",
        text: "Since starting her full-time teaching career in 2017, Yamini has dedicated herself to understanding the unique learning style of every student she meets.",
      },
      {
        title: "What she believes",
        text: "“When a child feels truly understood, learning stops being a struggle and becomes a superpower.”",
        quote: true,
      },
    ],
  },
  {
    name: "Rishabh",
    initial: "R",
    photo: "https://media.thezenithlearning.com/uploads/rishab-e3846604-974f-444c-92b2-aed27e424f40-1--1577fd55-0426-44e3-8c74-da23db5d5db5.jpeg",
    role: "Co-Founder, Educator and Content Strategist",
    headline: "A storyteller who builds learning paths",
    tone: "bg-accent-soft text-accent-dark",
    sections: [
      {
        title: "Where it began",
        text: "Rishabh discovered the joy of sharing knowledge early on. Starting in Grade 5, he spent his afternoons writing as a hobby and helping his mother teach neighbourhood tuitions, learning first-hand how patience and clear communication can transform a student’s confidence.",
      },
      {
        title: "In the classroom",
        text: "Entering the education profession full-time in 2017, Rishabh combined his passion for storytelling with structured mentorship.",
      },
      {
        title: "What he does today",
        text: "At Sustainable Literacy, he focuses on crafting custom learning paths that meet each child exactly where they are and guide them, ladder by ladder, toward their Zenith.",
      },
    ],
  },
];

/* --------------------------------------------------------------- pieces */

function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-brand-mid ${className}`}>
      <span aria-hidden className="h-px w-8 bg-current opacity-60" />
      {children}
    </p>
  );
}

/** Mango-leaf toran (festive doorway garland): a rope with hanging leaves and marigolds, tiled across the full width. */
function Toran() {
  return (
    <svg aria-hidden className="block h-14 w-full" preserveAspectRatio="none">
      <defs>
        <pattern id="mango-toran" width="56" height="56" patternUnits="userSpaceOnUse">
          {/* leaf */}
          <path d="M28 7 C39 18 39 35 28 52 C17 35 17 18 28 7 Z" fill="#bb8068" />
          <path d="M28 7 C33 20 33 37 28 52" fill="none" stroke="#e8c6b5" strokeWidth="1.2" />
          <path d="M28 10 V50" stroke="#e8c6b5" strokeWidth="0.9" />
          {/* marigold between leaves */}
          <circle cx="0" cy="8" r="6.5" fill="#e8c6b5" />
          <circle cx="56" cy="8" r="6.5" fill="#e8c6b5" />
          <circle cx="0" cy="8" r="3" fill="#bb8068" />
          <circle cx="56" cy="8" r="3" fill="#bb8068" />
        </pattern>
      </defs>
      <rect width="100%" height="56" fill="url(#mango-toran)" />
      <rect width="100%" height="3" y="6.5" fill="#bb8068" opacity="0.55" />
    </svg>
  );
}

function LadderArt() {
  return (
    <svg viewBox="0 0 220 170" role="img" aria-labelledby="ladder-title" className="mx-auto w-full max-w-sm">
      <title id="ladder-title">A ladder rising from a stack of books to a star</title>
      <circle cx="110" cy="88" r="78" className="fill-brand-end-soft" />
      <rect x="48" y="138" width="84" height="12" rx="3" className="fill-brand-start-soft stroke-brand-mid" />
      <rect x="56" y="126" width="72" height="12" rx="3" className="fill-white stroke-brand-start" />
      <rect x="52" y="114" width="64" height="12" rx="3" className="fill-accent-soft stroke-accent-dark" />
      <g className="stroke-brand-start" strokeWidth="2.5" strokeLinecap="round" fill="none">
        <line x1="92" y1="114" x2="136" y2="34" />
        <line x1="112" y1="114" x2="156" y2="34" />
        <line x1="100" y1="100" x2="120" y2="100" />
        <line x1="109" y1="84" x2="129" y2="84" />
        <line x1="118" y1="68" x2="138" y2="68" />
        <line x1="127" y1="52" x2="147" y2="52" />
      </g>
      <path
        d="M160 6l4.5 9.5 10.5 1.3-7.7 7.2 2 10.3-9.3-5.1-9.3 5.1 2-10.3-7.7-7.2 10.5-1.3z"
        className="fill-accent stroke-accent-dark"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const ROAD = "M0 172 C90 172,110 150,180 146 S290 118,345 110 S450 90,500 78 S550 50,565 34";
const MARKERS = [
  { x: 70, base: 160, label: "Childhood" },
  { x: 208, base: 136, label: "2017" },
  { x: 348, base: 102, label: "The idea" },
  { x: 500, base: 70, label: "Zenith" },
];

function RoadMap() {
  return (
    <svg viewBox="0 0 640 190" role="img" aria-labelledby="road-title road-desc" className="mt-8 w-full">
      <title id="road-title">Road map of four milestones</title>
      <desc id="road-desc">A road climbs from childhood, past 2017 and the idea, to a peak labelled Zenith.</desc>
      <polygon points="440,186 565,30 640,124 640,186" className="fill-brand-start-soft stroke-brand-mid/30" />
      <polygon points="565,30 545,55 558,50 566,60 576,50 585,55" className="fill-white stroke-brand-mid/30" />
      <path d={ROAD} fill="none" className="stroke-brand-start" strokeWidth="14" strokeLinecap="round" />
      <path d={ROAD} fill="none" className="stroke-accent" strokeWidth="1.5" strokeDasharray="7 7" />
      <line x1="565" y1="32" x2="565" y2="8" className="stroke-brand-start" strokeWidth="1.5" />
      <polygon points="565,8 583,14 565,20" className="fill-accent stroke-accent-dark" />
      {MARKERS.map((m, i) => {
        const last = i === MARKERS.length - 1;
        return (
          <g key={m.label}>
            <path
              d={`M${m.x - 13} ${m.base}V${m.base - 22}a13 13 0 0 1 26 0V${m.base}Z`}
              className={last ? "fill-accent stroke-accent-dark" : "fill-white stroke-brand-start"}
            />
            <text x={m.x} y={m.base - 11} textAnchor="middle" fontSize="12" fontWeight="600" className="fill-brand-start">
              {i + 1}
            </text>
            <text x={m.x} y={m.base - 44} textAnchor="middle" fontSize="12" className={last ? "fill-accent-dark font-semibold" : "fill-ink-muted"}>
              {m.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ----------------------------------------------------------------- page */

export default function AboutStory() {
  return (
    <>
      {/* ---------- Saraswati shloka under a mango toran ---------- */}
      <section aria-label="Saraswati Vandana" className="bg-accent-soft">
        <Toran />
        <div className="mx-auto max-w-3xl px-5 pb-10 pt-6 text-center sm:px-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-accent-dark">Saraswati Vandana</p>
          <blockquote lang="sa" className="mt-4 text-xl font-semibold leading-relaxed text-brand-start sm:text-2xl">
            {SHLOKA.lines.map(line => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </blockquote>
          <p className="mx-auto mt-4 max-w-xl text-sm italic leading-6 text-ink-muted">{SHLOKA.meaning}</p>
        </div>
      </section>

      {/* ---------- Story intro ---------- */}
      <section className="relative overflow-hidden bg-surface-muted">
        <div aria-hidden className="absolute -right-40 -top-40 h-[30rem] w-[30rem] rounded-full bg-brand-start-soft blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-12 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[1.4fr_1fr]">
          <Reveal>
            <Eyebrow>About · Our story</Eyebrow>
            <h1 className="font-display mt-5 text-5xl font-medium leading-[1.05] tracking-tight text-brand-start sm:text-6xl">
              Every child deserves their own <span className="italic text-brand-mid">ladder</span>
            </h1>
            <p className="font-display mt-4 text-2xl italic text-brand-mid sm:text-3xl">Every child&apos;s path. Every child&apos;s pace.</p>
            <p className="mt-6 max-w-xl text-lg leading-8 text-ink-muted">
              At Sustainable Literacy, we believe education is never one-size-fits-all. Zenith Learning is built on this personalised model, founded by two
              educators, Yamini and Rishabh.
            </p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-accent bg-white px-4 py-2 text-sm font-semibold text-brand-start">
              <span aria-hidden className="h-2 w-2 rounded-full bg-brand-end" />
              Hands on. Minds on.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <LadderArt />
          </Reveal>
        </div>

        {/* ---------- Full story ---------- */}
        <div className="relative mx-auto max-w-7xl px-5 pb-12 sm:px-8">
          <Reveal>
            <div className="grid gap-8 rounded-3xl border border-line bg-white p-7 shadow-sm sm:p-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-14">
              <div>
                <Eyebrow>How it began</Eyebrow>
                <p className="font-display mt-4 text-2xl font-medium leading-snug text-brand-start">A dream shared by two educators who had not yet met.</p>
              </div>
              <div className="space-y-5 text-[17px] leading-8 text-ink-muted">
                {STORY.map(paragraph => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
                <p className="font-display border-l-4 border-accent pl-5 text-xl italic leading-relaxed text-brand-start">
                  That is how Sustainable Literacy was born: an approach to learning built to stay with a child for life.
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* ---------- Proof numbers ---------- */}
        <div className="relative mx-auto max-w-7xl px-5 pb-16 sm:px-8 sm:pb-20">
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {STATS.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.05}>
                <div className="h-full rounded-2xl border border-line bg-white p-5 shadow-sm">
                  <dt className="text-xs font-semibold text-ink-muted">{s.label}</dt>
                  <dd className="font-display mt-1 text-3xl font-medium text-brand-start">{s.value}</dd>
                </div>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------- Hero quote, between story and journey ---------- */}
      <section className="bg-white px-5 pt-16 sm:px-8 sm:pt-20">
        <Reveal>
          <figure className="mx-auto flex max-w-5xl gap-4 rounded-3xl bg-brand-start p-7 text-white sm:p-10">
            <Quote aria-hidden className="h-8 w-8 shrink-0 text-white" />
            <blockquote className="font-display text-xl leading-relaxed sm:text-3xl">
              We meet each child exactly where they stand and help them climb, <span className="italic text-white">ladder by ladder.</span>
            </blockquote>
          </figure>
        </Reveal>
      </section>

      {/* ---------- Journey ---------- */}
      <section className="bg-white px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <Eyebrow>Our journey &amp; milestones</Eyebrow>
            <h2 className="font-display mt-4 text-3xl font-medium leading-tight text-brand-start sm:text-4xl lg:text-[2.75rem]">
              Four milestones on the road to <span className="italic text-brand-mid">Zenith</span>
            </h2>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-muted">One journey, walked by both founders: from childhood dreams to a model of learning built for every child.</p>
            <RoadMap />
          </Reveal>

          <ol className="relative mx-auto mt-12 max-w-4xl space-y-8 before:absolute before:bottom-6 before:left-6 before:top-6 before:w-0.5 before:bg-line sm:before:left-7">
            {MILESTONES.map(({ icon: Icon, ...m }, i) => (
              <li key={m.title} className="relative grid grid-cols-[3rem_minmax(0,1fr)] gap-4 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-6">
                <span
                  className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-full ring-4 ring-white sm:h-14 sm:w-14 ${
                    m.peak ? "bg-accent text-ink" : "bg-brand-start text-white"
                  }`}
                >
                  <Icon aria-hidden className="h-6 w-6" />
                </span>
                <Reveal delay={i * 0.04}>
                  <article
                    className={`rounded-3xl bg-white p-6 sm:p-8 ${m.peak ? "border-2 border-accent shadow-lg shadow-accent/20" : "border border-line shadow-sm"}`}
                  >
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-mid">{m.eyebrow}</p>
                    <h3 className="font-display mt-2 text-2xl font-medium text-brand-start sm:text-3xl">{m.title}</h3>
                    <p className="mt-1 italic text-ink-muted">{m.subtitle}</p>
                    <ul className="mt-5 space-y-4">
                      {m.points.map(point => (
                        <li key={point.label} className="rounded-2xl bg-surface-muted p-4 sm:p-5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${TAG_STYLE[point.tag].className}`}>
                              {TAG_STYLE[point.tag].label}
                            </span>
                            <span className="font-semibold text-brand-start">{point.label}</span>
                          </div>
                          <p className="mt-2 leading-7 text-ink-muted">{point.text}</p>
                        </li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Founders ---------- */}
      <section className="bg-surface-muted px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <Eyebrow>About · Our founders</Eyebrow>
            <h2 className="font-display mt-4 text-3xl font-medium leading-tight text-brand-start sm:text-4xl lg:text-[2.75rem]">
              Meet our <span className="italic text-brand-mid">founders</span>
            </h2>
          </Reveal>

          <div className="mt-10 space-y-6">
            {FOUNDERS.map((f, i) => (
              <Reveal key={f.name} delay={i * 0.08}>
                <article className="grid gap-8 rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-8 md:grid-cols-[13rem_minmax(0,1fr)]">
                  <div>
                    <div className={`relative aspect-[4/5] w-full max-w-52 overflow-hidden rounded-2xl ring-1 ring-line ${f.tone}`}>
                      <span aria-hidden className="font-display absolute inset-0 flex items-center justify-center text-7xl font-medium">
                        {f.initial}
                      </span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={f.photo}
                        alt={`${f.name}, ${f.role}`}
                        loading="lazy"
                        className="relative h-full w-full object-cover object-[center_35%]"
                      />
                    </div>
                    <p className="mt-4 text-lg font-semibold text-brand-start">{f.name}</p>
                    <p className="text-sm text-ink-muted">{f.role}</p>
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-medium text-brand-start sm:text-3xl">
                      {f.name}: <span className="italic text-brand-mid">{f.headline.charAt(0).toLowerCase() + f.headline.slice(1)}</span>
                    </h3>
                    <dl className="mt-5 space-y-5">
                      {f.sections.map(s => (
                        <div key={s.title}>
                          <dt className="text-xs font-bold uppercase tracking-[0.16em] text-brand-mid">{s.title}</dt>
                          <dd
                            className={
                              s.quote
                                ? "font-display mt-1.5 border-l-4 border-accent pl-4 text-lg italic leading-relaxed text-brand-start"
                                : "mt-1.5 leading-7 text-ink-muted"
                            }
                          >
                            {s.text}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Values ---------- */}
      <section className="bg-white px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <Eyebrow>What we stand for</Eyebrow>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.06}>
                <div className="group h-full rounded-2xl border border-line p-6 transition hover:-translate-y-1 hover:border-brand-mid/30 hover:shadow-lg">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-start-soft text-brand-mid transition group-hover:bg-brand-start group-hover:text-white">
                    <Icon aria-hidden className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-brand-start">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-ink-muted">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Vision & mission ---------- */}
      <section className="bg-white px-5 pb-16 sm:px-8 sm:pb-20">
        <div className="mx-auto grid max-w-7xl gap-5 md:grid-cols-2">
          {[
            { icon: Eye, title: "Vision", text: "Every student we mentor reaches their highest potential, their personal Zenith.", dark: true },
            { icon: Target, title: "Mission", text: "Education that builds deep confidence, independent thinking, and sustainable academic growth.", dark: false },
          ].map(({ icon: Icon, title, text, dark }, i) => (
            <Reveal key={title} delay={i * 0.08} className="h-full">
              <article
                className={`relative h-full overflow-hidden rounded-3xl p-8 sm:p-10 ${dark ? "bg-brand-start text-white" : "border border-accent/40 bg-accent-soft text-brand-start"}`}
              >
                <Icon aria-hidden className={`absolute -right-6 -top-6 h-40 w-40 ${dark ? "text-white/5" : "text-accent/15"}`} />
                <span className={`flex h-12 w-12 items-center justify-center rounded-full ${dark ? "bg-white/10 text-white" : "bg-white text-accent-dark"}`}>
                  <Icon aria-hidden className="h-6 w-6" />
                </span>
                <h3 className="font-display mt-6 text-3xl font-medium">{title}</h3>
                <p className={`mt-3 max-w-md text-lg leading-8 ${dark ? "text-white" : "text-ink-muted"}`}>{text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
