"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Pause, Play, Quote } from "lucide-react";
import { Reveal, SectionHeading } from "./ui";

const QUOTES = [
  { quote: "Dear Zenith Team,\n\nOur experience with Zenith so far has been wonderful, especially thanks to Rishab Sir. He has been an exceptional teacher for Sriyan. His clear teaching style and patient guidance have made a noticeable difference in Sriyan’s conceptual understanding, confidence, and overall enthusiasm for learning. We are truly grateful for the supportive environment Zenith provides.", who: "Sriyan’s Father", meta: "AP Maths" },
  { quote: "Zenith has always been helpful for my Journey. Very detailed worksheets, weekly tests with full detailed report made a lot of improvement in my journey. Kudos and wishing luck to Zenith team!!!!!!!", who: "Akshan", meta: "IB HL Physics" },
  { quote: "Mr. Rishabh has been very supportive and always available for me. The mind map they provide is like a game changer at last exam moment. Thanks for them", who: "Arnav", meta: "CBSE 12th boards" },
  { quote: "Yamini mam is the best teacher for bio. Always supporting me even after class time. Cheat sheet and hand book of diagrams were gem for me. I went from merit to excellence in bio by her help. Thanks\nMy favourite!!", who: "Vaidehi", meta: "NZQA student" },
  { quote: "Since joining, we have noticed a real improvement in Saheb's understanding of concepts. He now approaches problems more confidently and is more willing to ask questions when he is unsure. He gets easily distracted and continous follow by teachers and HW given regularly has assisted Saheb to avoid deviations.\n\nWe appreciate the personal attention and clear explanations from the teachers, and the way lessons are structured to build understanding rather than just memorisation.", who: "Saheb Father", meta: "NCQA PCM" },
  { quote: "We are happy with our experience at Zenith. I can see that my son is improving in his studies, understanding concepts better, and gaining more confidence. Thank you to the Zenith team for their continuous support and guidance. We really appreciate it!", who: "Srijan’s Father", meta: "IB HL Physics" },
];

const GAP = 24;

/** Quote clamped to a fixed number of lines, with a Read more toggle when it overflows. */
function QuoteText({ text, expanded, focusable, onToggle }: { text: string; expanded: boolean; focusable: boolean; onToggle: () => void }) {
  const ref = useRef<HTMLQuoteElement>(null);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || expanded) return;
    const check = () => setOverflowing(element.scrollHeight > element.clientHeight + 1);
    const observer = new ResizeObserver(check);
    observer.observe(element);
    check();
    return () => observer.disconnect();
  }, [expanded]);

  return <div className="mt-5">
    {/* min-h (5 lines × leading-7) and the fixed button row keep every collapsed card the same height. */}
    <blockquote ref={ref} className={`min-h-35 whitespace-pre-line text-[15px] leading-7 text-ink-muted ${expanded ? "" : "line-clamp-5"}`}>&ldquo;{text}&rdquo;</blockquote>
    <div className="mt-2 h-6">
      {(overflowing || expanded) && <button type="button" tabIndex={focusable ? undefined : -1} aria-expanded={expanded} onClick={onToggle} className="cursor-pointer text-sm font-semibold text-brand-start underline-offset-4 hover:text-brand-mid hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-mid">
        {expanded ? "Read less" : "...Read more"}
      </button>}
    </div>
  </div>;
}

export default function Testimonials() {
  const viewport = useRef<HTMLDivElement>(null);
  const firstGroup = useRef<HTMLDivElement>(null);
  const holdUntil = useRef(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // Only one card is expanded at a time; auto-scroll stops while it is open.
  const [openCard, setOpenCard] = useState<string | null>(null);
  const reduced = useReducedMotion();

  // Size cards so 1 / 2 / 3 fit the row, and start on the middle copy.
  useEffect(() => {
    const element = viewport.current;
    const group = firstGroup.current;
    if (!element || !group) return;
    const resize = () => {
      const width = element.clientWidth;
      const columns = width >= 1000 ? 3 : width >= 600 ? 2 : 1;
      element.style.setProperty("--card-width", `${(width - GAP * (columns - 1)) / columns}px`);
      element.scrollLeft = group.scrollWidth;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    return () => observer.disconnect();
  }, []);

  // Slow continuous auto-scroll while visible and not being interacted with.
  useEffect(() => {
    const element = viewport.current;
    if (!element || paused || hovered || focused || reduced || openCard) return;
    let frame = 0;
    let last = 0;
    let fractionalPixels = 0;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: .1 });
    observer.observe(element);
    const tick = (time: number) => {
      if (last && visible && !document.hidden && Date.now() > holdUntil.current) {
        fractionalPixels += Math.min(time - last, 50) * .03;
        const pixels = Math.floor(fractionalPixels);
        if (pixels > 0) {
          element.scrollLeft += pixels;
          fractionalPixels -= pixels;
        }
      }
      last = time;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [paused, hovered, focused, reduced, openCard]);

  // Any manual interaction pauses auto-scroll for a few seconds.
  const hold = () => { holdUntil.current = Date.now() + 5000; };
  const move = (direction: number) => {
    const element = viewport.current;
    if (!element) return;
    hold();
    const width = Number.parseFloat(element.style.getPropertyValue("--card-width"));
    element.scrollBy({ left: direction * (width + GAP), behavior: reduced ? "instant" : "smooth" });
  };
  // Three identical copies let the row loop seamlessly in both directions.
  const wrap = () => {
    const element = viewport.current;
    const cycle = firstGroup.current?.scrollWidth ?? 0;
    if (!element || !cycle) return;
    if (element.scrollLeft < cycle * .5) element.scrollLeft += cycle;
    else if (element.scrollLeft >= cycle * 2) element.scrollLeft -= cycle;
  };

  const buttonClass = "flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-line text-brand-start transition hover:border-brand-mid hover:bg-brand-start-soft focus-visible:outline-2 focus-visible:outline-brand-mid";

  return <section id="student-experience" className="bg-white py-16 sm:py-24" aria-label="Student Experience" aria-roledescription="carousel">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <Reveal><div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <SectionHeading eyebrow="Student Experience" title="Progress you can see." description="Regular assessments and feedback keep students, parents and mentors aligned." align="left" />
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" aria-label="Previous testimonial" aria-controls="testimonial-row" onClick={() => move(-1)} className={buttonClass}><ArrowLeft size={20} /></button>
          <button type="button" aria-label="Next testimonial" aria-controls="testimonial-row" onClick={() => move(1)} className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-brand-start text-white transition hover:bg-brand-mid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-mid"><ArrowRight size={20} /></button>
          {!reduced && <button type="button" aria-label={paused ? "Resume automatic scrolling" : "Pause automatic scrolling"} aria-pressed={paused} onClick={() => setPaused(value => !value)} className={`ml-2 ${buttonClass}`}>{paused ? <Play size={18} /> : <Pause size={18} />}</button>}
        </div>
      </div></Reveal>

      <div ref={viewport} id="testimonial-row" tabIndex={0} aria-label="Testimonials. Swipe or use the left and right arrow keys to browse." onScroll={wrap} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onPointerDown={hold} onPointerUp={hold} onWheel={hold} onTouchStart={hold} onKeyDown={event => { if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); move(event.key === "ArrowRight" ? 1 : -1); } }} className="mt-10 flex overflow-x-auto overscroll-x-contain py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-mid">
        {[0, 1, 2].map(copy => <div key={copy} ref={copy === 0 ? firstGroup : undefined} aria-hidden={copy !== 1 ? true : undefined} className="flex shrink-0 items-start gap-6 pr-6">
          {QUOTES.map((item, i) => <figure key={`${copy}-${item.who}`} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${QUOTES.length}`} className="flex w-[var(--card-width,320px)] shrink-0 flex-col rounded-3xl border border-line bg-white p-7 transition-shadow hover:shadow-lg hover:shadow-brand-start/10 sm:p-8">
            <Quote aria-hidden className="h-7 w-7 text-accent" fill="currentColor" strokeWidth={1} />
            <QuoteText text={item.quote} expanded={openCard === `${copy}-${item.who}`} focusable={copy === 1} onToggle={() => setOpenCard(open => open === `${copy}-${item.who}` ? null : `${copy}-${item.who}`)} />
            <figcaption className="mt-6 flex items-center gap-3 border-t border-line-soft pt-5">
              <span aria-hidden className="h-8 w-0.5 bg-accent" />
              <span>
                <span className="block text-sm font-semibold text-brand-start">{item.who}</span>
                <span className="mt-1 block text-xs text-ink-muted">{item.meta}</span>
              </span>
            </figcaption>
          </figure>)}
        </div>)}
      </div>
    </div>
  </section>;
}
