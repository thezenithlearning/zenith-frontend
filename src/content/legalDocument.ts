// Terms & Conditions of Enrollment and Privacy Policy, as supplied by Zenith Learning.
// Shown on both /terms-conditions and /privacy-policy. Keep the wording verbatim;
// edit here and both pages update.

export type LegalBlock =
  | { type: "part"; text: string }
  | { type: "section"; number: string; title: string; paragraphs: string[] }
  | { type: "paragraph"; text: string }
  | { type: "fields"; rows: [string, string][] };

export const LEGAL_DOCUMENT = {
  organisation: "[Zenith Learning}",
  title: "Terms & Conditions of Enrollment and Privacy Policy",
  intro:
    "Welcome to [Zenith learning]. This document outlines the academic framework, enrollment policies, fee terms, and data privacy standards governing our educational services. By enrolling a student with [Institute Name], the Parent/Guardian and Student acknowledge and agree to the terms set forth below.",
  blocks: [
    { type: "part", text: "PART I: TERMS & CONDITIONS OF ENROLLMENT" },
    {
      type: "section",
      number: "1.1",
      title: "Personalized Pedagogy & Learning Methodology",
      paragraphs: [
        "All academic sessions are conducted either on a one-to-one basis or in curated small batches to ensure individualized attention. Because every student possesses a distinct learning pace, aptitude, and academic rhythm, we reject a rigid, one-size-fits-all approach.",
        "Upon enrollment, our academic team designs a specialized learning roadmap tailored to the student’s specific academic needs, strengths, and goals.",
      ],
    },
    {
      type: "section",
      number: "1.2",
      title: "Session Structure & Billing",
      paragraphs: [
        "Standard instructional sessions are one (1) hour in duration, unless mutually agreed otherwise in writing prior to commencement.",
        "Students may schedule multiple sessions within a single day based on academic requirements and educator availability. Each instructional hour is billed separately in accordance with the applicable fee schedule.",
      ],
    },
    {
      type: "section",
      number: "1.3",
      title: "Syllabus Planning, Enrollment Timelines & Session Adjustments",
      paragraphs: [
        "Based on the syllabus scope requested, the Institute recommends a minimum number of instructional hours required for thorough coverage. Parents/Guardians may discuss increasing or decreasing the allocated sessions; however, any reduction in hours will proportionally adjust the syllabus portion covered.",
        "We strongly advise enrolling well in advance of examinations to ensure steady, stress-free academic progress. Where a student enrolls on short notice (for example, one month prior to examinations) seeking full syllabus coverage that cannot realistically be achieved within standard weekly hours, the Institute will advise in advance whether additional sessions must be scheduled or the syllabus scope narrowed.",
        "If the required syllabus and allotted days do not align, the Institute reserves the right to recalibrate the syllabus milestones or adjust the session schedule in consultation with the Parent/Guardian.",
      ],
    },
    {
      type: "section",
      number: "1.4",
      title: "Monthly Cycle & Non-Carryover Policy",
      paragraphs: [
        "All enrolled sessions are structured on a strict monthly cycle and must be utilized within the specific calendar/billing month for which they are scheduled.",
        "Unutilized sessions cannot be carried forward, transferred, or credited toward subsequent months. Each new billing month commences as a fresh academic cycle.",
      ],
    },
    {
      type: "section",
      number: "1.5",
      title: "Attendance, Rescheduling & Cancellation Policy",
      paragraphs: [
        "Because faculty schedules are allocated and locked in advance for the entire month, frequent cancellations or ad-hoc rescheduling requests cannot be accommodated.",
        "Rescheduling will only be considered in genuine, unavoidable circumstances (such as documented medical emergencies), provided prior notice of at least [24 hours] is given to the Institute. Uninformed absences or late cancellations will result in the session being marked as conducted.",
      ],
    },
    {
      type: "section",
      number: "1.6",
      title: "Fee Policy & Non-Refundability",
      paragraphs: [
        "All tuition and enrollment fees are strictly non-refundable and non-transferable once paid. Parents/Guardians are requested to ensure the student completes the full enrollment tenure corresponding to the fee remitted.",
        "Should a Parent/Guardian or student feel dissatisfied after completing a pre-decided monthly cycle, they are welcome to discontinue enrollment for subsequent months or engage in a constructive review with our academic team to enhance the learning experience.",
      ],
    },
    {
      type: "section",
      number: "1.7",
      title: "Student Code of Conduct & Right to Discontinue",
      paragraphs: [
        "The Institute is committed to maintaining a respectful, disciplined, and supportive learning environment. Students are expected to conduct themselves with courtesy and decorum toward faculty and staff at all times.",
        "In the event of severe misconduct, disrespect, or disruptive behavior by a student toward an educator, the Institute reserves the absolute right to immediately terminate the student’s enrollment without any refund or reimbursement of fees paid.",
      ],
    },
    {
      type: "section",
      number: "1.8",
      title: "Progress Reporting & Shared Parental Responsibility",
      paragraphs: [
        "The Institute shares periodic (weekly or monthly) academic progress reports to keep Parents/Guardians informed of the student’s performance, attendance, and syllabus milestones.",
        "While our educators dedicate their fullest effort toward the student’s growth, optimal academic outcomes require a collaborative partnership. Parents/Guardians are expected to actively review progress reports and monitor the student’s daily study habits, assignments, and overall discipline.",
      ],
    },
    {
      type: "section",
      number: "1.9",
      title: "Intellectual Property & Study Material",
      paragraphs: [
        "All proprietary study materials, learning maps, worksheets, assessments, and session recordings provided by [Institute Name] remain the exclusive intellectual property of the Institute. They are licensed solely for the enrolled student’s personal academic use and may not be copied, distributed, shared, or commercialized without prior written consent.",
      ],
    },
    {
      type: "section",
      number: "1.10",
      title: "Limitation of Liability & Academic Outcomes",
      paragraphs: [
        "While [Institute Name] provides high-quality, personalized instruction, academic performance depends substantially on the student’s individual effort, consistency, and examination conditions. Accordingly, the Institute does not guarantee specific examination grades, ranks, or admission outcomes.",
      ],
    },
    {
      type: "section",
      number: "1.11",
      title: "Governing Law & Dispute Resolution",
      paragraphs: [
        "These Terms & Conditions shall be governed by and construed in accordance with the laws of India. Any disputes arising out of or relating to enrollment shall first be addressed amicably through mutual discussion, failing which the courts at [City/State, e.g., New Delhi] shall have exclusive jurisdiction.",
      ],
    },
    { type: "part", text: "PART II: PRIVACY POLICY & DATA PROTECTION" },
    {
      type: "paragraph",
      text: "In accordance with applicable Indian data protection laws—including the Digital Personal Data Protection Act, 2023 (DPDP Act)—[Institute Name] respects the privacy of our students and their families. This Privacy Policy explains how we collect, use, store, and safeguard personal information.",
    },
    {
      type: "section",
      number: "2.1",
      title: "Information We Collect",
      paragraphs: [
        "To deliver personalized educational services, we collect limited personal data, including: (a) Student details (name, age, grade/class, school/board, academic performance records, and learning assessments); and (b) Parent/Guardian details (name, phone number, email address, residential address, and billing/payment records).",
      ],
    },
    {
      type: "section",
      number: "2.2",
      title: "Purpose of Data Processing",
      paragraphs: [
        "Personal data is collected and processed strictly for legitimate educational and administrative purposes, namely: designing customized learning roadmaps, scheduling sessions, sharing weekly/monthly progress reports, processing fee payments, and communicating essential academic updates.",
      ],
    },
    {
      type: "section",
      number: "2.3",
      title: "Verifiable Parental Consent (Minor Students)",
      paragraphs: [
        "Where a student is under eighteen (18) years of age, personal data is collected and processed solely with the verifiable consent of the Parent or lawful Guardian. By signing or accepting these terms, the Parent/Guardian grants explicit consent for the educational processing of the student’s data.",
      ],
    },
    {
      type: "section",
      number: "2.4",
      title: "Data Confidentiality & Third-Party Sharing",
      paragraphs: [
        "We do not sell, rent, or trade student or parent personal data to third parties for marketing purposes. Information is shared strictly on a need-to-know basis with assigned educators and trusted operational service providers (such as secure payment gateways or learning platforms) bound by confidentiality obligations, or where required by law.",
      ],
    },
    {
      type: "section",
      number: "2.5",
      title: "Data Security, Retention & Rights",
      paragraphs: [
        "We implement reasonable administrative and technical safeguards to protect personal data against unauthorized access, loss, or misuse. Data is retained only for the duration of the student’s enrollment and as required for statutory accounting or legal compliance.",
        "Parents/Guardians may request access to, correction of, or erasure of their or their student’s personal data (subject to legal retention requirements) by writing to [Insert Contact Email].",
      ],
    },
    { type: "part", text: "PART III: PARENT / GUARDIAN ACKNOWLEDGMENT" },
    {
      type: "paragraph",
      text: "I, the undersigned Parent/Guardian, confirm that I have read, understood, and voluntarily agreed to the Terms & Conditions of Enrollment and Privacy Policy of [Institute Name], and hereby provide consent for the enrollment and data processing of my ward.",
    },
    {
      type: "fields",
      rows: [
        ["Student Full Name:", "Grade / Board / Course:"],
        ["Parent / Guardian Name:", "Contact Number & Email:"],
        ["Enrolled Monthly Hours:", "Commencement Date:"],
        ["Parent / Guardian Signature:", "Authorized Signatory ([Institute Name]):"],
      ],
    },
  ] satisfies LegalBlock[],
};
