import LegalDocument, { LegalHero } from "@/components/company/LegalDocument";

export const metadata = {
  title: "Terms & Conditions | Zenith Learning",
  description:
    "Zenith Learning's Terms & Conditions of Enrollment and Privacy Policy: sessions, billing, scheduling, fees, conduct and how we protect personal data.",
};

export default function TermsConditionsPage() {
  return (
    <main className="min-h-screen bg-white">
      <LegalHero />
      <LegalDocument />
    </main>
  );
}
