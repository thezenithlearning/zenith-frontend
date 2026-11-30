"use client";

import { usePathname } from "next/navigation";
import { Mail, Phone } from "lucide-react";
import { RiWhatsappFill } from "react-icons/ri";

import { BRAND } from "@/content/brand";

const MESSAGE = "Hi Zenith Learning, I'd like to know more about your courses.";

/** Course detail pages have a fixed purchase bar on mobile; sit above it there. */
const hasMobileBar = (path: string) => /^\/course\/(?!category(\/|$))[^/]+\/?$/.test(path);

const button =
  "relative flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg shadow-black/25 transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4";

/** Floating Email, Call and WhatsApp buttons, stacked in the bottom-right corner. */
export default function ContactButtons() {
  const pathname = usePathname() ?? "";
  const whatsappHref = `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(MESSAGE)}`;
  const phoneHref = `tel:+${BRAND.whatsapp}`;

  return (
    <div
      className={`fixed right-4 z-[60] flex flex-col items-center gap-3 sm:right-6 sm:bottom-6 ${
        hasMobileBar(pathname) ? "bottom-24 md:bottom-6" : "bottom-4"
      }`}
    >
      <a
        href={`mailto:${BRAND.email}`}
        aria-label={`Email us at ${BRAND.email}`}
        title={`Email us: ${BRAND.email}`}
        className={`${button} bg-brand-mid hover:bg-brand-start focus-visible:outline-brand-mid`}
      >
        <Mail aria-hidden className="h-6 w-6" />
      </a>

      <a
        href={phoneHref}
        aria-label={`Call us on ${BRAND.phone}`}
        title={`Call us: ${BRAND.phone}`}
        className={`${button} bg-brand-start hover:bg-brand-mid focus-visible:outline-brand-start`}
      >
        <Phone aria-hidden className="h-6 w-6" />
      </a>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat with us on WhatsApp (${BRAND.phone})`}
        title="Chat with us on WhatsApp"
        className={`${button} bg-[#25D366] hover:bg-[#1ebe5b] focus-visible:outline-[#25D366]`}
      >
        <span aria-hidden className="absolute inset-0 rounded-full bg-[#25D366] opacity-60 motion-safe:animate-ping [animation-duration:2.5s]" />
        <RiWhatsappFill aria-hidden className="relative h-8 w-8" />
      </a>
    </div>
  );
}
