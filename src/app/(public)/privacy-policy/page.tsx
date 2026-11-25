import LegalDocument, { LegalHero } from "@/components/company/LegalDocument";

export const metadata = {
  title: "Privacy Policy | Zenith Learning",
  description:
    "Zenith Learning's Privacy Policy and Terms & Conditions of Enrollment: what personal data we collect, why, parental consent, sharing, security and your rights.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-white">
      <LegalHero />
      <LegalDocument />
    </main>
  );
}
