import { LEGAL_DOCUMENT, type LegalBlock } from "@/content/legalDocument";

const P = "mb-4 leading-7 text-slate-700";

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function Block({ block }: { block: LegalBlock }) {
  switch (block.type) {
    case "part":
      return (
        <h2 id={slug(block.text)} className="font-display mb-6 mt-14 scroll-mt-28 border-b border-slate-200 pb-3 text-2xl font-medium text-brand-start first:mt-0">
          {block.text}
        </h2>
      );
    case "section":
      return (
        <section className="mb-8">
          <h3 className="mb-3 text-lg font-semibold text-brand-start">
            <span className="mr-2 text-brand-mid">{block.number}</span>
            {block.title}
          </h3>
          {block.paragraphs.map((text) => (
            <p key={text} className={P}>
              {text}
            </p>
          ))}
        </section>
      );
    case "paragraph":
      return <p className={P}>{block.text}</p>;
    case "fields":
      return (
        <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {block.rows.flat().map((label) => (
            <div key={label} className="border-b border-slate-300 pb-6">
              <dt className="text-sm font-semibold text-slate-700">{label}</dt>
              <dd className="sr-only">To be filled in</dd>
            </div>
          ))}
        </dl>
      );
  }
}

/** Zenith Learning's Terms & Conditions of Enrollment and Privacy Policy (one document). */
export default function LegalDocument() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <p className={P}>{LEGAL_DOCUMENT.intro}</p>
      <div className="mt-10">
        {LEGAL_DOCUMENT.blocks.map((block, i) => (
          <Block key={i} block={block} />
        ))}
      </div>
    </div>
  );
}

/** Page hero shared by both legal pages: the document's organisation line and title. */
export function LegalHero() {
  return (
    <section className="bg-brand-start px-4 py-14 text-center">
      <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-white/50">{LEGAL_DOCUMENT.organisation}</p>
      <h1 className="mx-auto max-w-3xl text-3xl font-bold text-white md:text-4xl">{LEGAL_DOCUMENT.title}</h1>
    </section>
  );
}
