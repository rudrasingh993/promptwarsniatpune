export const SAMPLE_DEMO_DOCUMENT = `PRIVACYSHIELD SYNTHETIC DEMO DOCUMENT
Employee: Demo User
Email: demo.user@example.test
Alternative Email: demo.user@example.test
Contact Number: +91 90000 00001
Public Test Server: 192.0.2.10
Documentation IPv6: 2001:db8::1
PAN Example: ABCDE1234F
Aadhaar Example: 1234 5678 9012
Test Credit Card: 4111 1111 1111 1111
Repeated Card: 4111 1111 1111 1111
Invalid Card Candidate: 1234 5678 9012 3456
Support Ticket:
The customer has requested an account update.
Please contact demo.user@example.test regarding the request.
The provided identifiers are synthetic demonstration fixtures and must not be used as real personal or financial information.`;

export interface SamplePreset {
  id: "general" | "cybercrime" | "banking-csv" | "healthcare" | "dev-fintech";
  label: string;
  shortLabel: string;
  description: string;
  sourceType: "TEXT" | "CSV";
  fileName: string | null;
  content: string;
}

export const SAMPLE_PRESETS: readonly SamplePreset[] = [
  {
    id: "general",
    label: "General Demo Fixture (All 7 PII Types)",
    shortLabel: "General Demo",
    description: "All 7 PII categories, repeated email/card, Luhn valid & invalid candidates.",
    sourceType: "TEXT",
    fileName: null,
    content: SAMPLE_DEMO_DOCUMENT,
  },
  {
    id: "cybercrime",
    label: "Cyber Incident & Grievance Report (.txt)",
    shortLabel: "Cyber Incident",
    description:
      "Synthetic cyber incident log with suspect IPs, complainant mobile, PAN, Aadhaar, and card.",
    sourceType: "TEXT",
    fileName: "synthetic-incident-report.txt",
    content: `SYNTHETIC CYBER INCIDENT & GRIEVANCE LOG
Case Reference: INC-2026-00419 (Synthetic Fixture)
Complainant Email: citizen.reporter@example.test
Alternate Contact: +91-98111-22334 / 09876543210
Reported Phishing Gateway IPv4: 203.0.113.45
Suspected Relay IPv6: 2001:db8:85a3::8a2e:370:7334
Submitted PAN Reference: PQRSX5678K
Submitted Aadhaar Reference: 9876-5432-1098
Disputed Card (Luhn Valid): 4532 0151 1283 0366
Reference Tracking ID (Non-Luhn): 9999 8888 7777 6666
Summary: Complainant reported unauthorized phishing attempt from 203.0.113.45. Follow up at citizen.reporter@example.test.`,
  },
  {
    id: "banking-csv",
    label: "FinTech Support Tickets (.csv)",
    shortLabel: "Banking CSV",
    description:
      "Structured CSV with quoted commas, empty cells, multi-line notes, emails, phones, and cards.",
    sourceType: "CSV",
    fileName: "synthetic-fintech-tickets.csv",
    content: `ticket_id,customer_name,contact_email,mobile_number,pan_id,card_number,notes
TCK-101,"Verma, Ananya",ananya.verma@example.test,+91 98200 11223,LMNOP4321Q,4111 1111 1111 1111,"Requested statement reset,
verified callback"
TCK-102,"Kulkarni, Rohan",rohan.k@example.test,9820011223,,1234 5678 9012 3456,"Non-Luhn reference 1234 5678 9012 3456 should stay intact"
TCK-103,"Nair, Meera",ananya.verma@example.test,09876543210,ABCDE1234F,4532015112830366,"Escalated from IP 198.51.100.24"`,
  },
  {
    id: "healthcare",
    label: "Clinical Intake & Telemetry Note (.txt)",
    shortLabel: "Healthcare Note",
    description:
      "Synthetic patient support record with Aadhaar, PAN, mobile, email, and terminal IPv4.",
    sourceType: "TEXT",
    fileName: "synthetic-clinical-note.txt",
    content: `SYNTHETIC CLINICAL SUPPORT RECORD
Patient Portal Email: patient.demo@example.test
Emergency Mobile: +91 97654 32109
Insurance PAN: KLMNO6789P
Health ID / Aadhaar Format: 5678 1234 9012
Kiosk Terminal IPv4: 192.0.2.88
Secondary Gateway IPv6: fe80::1
Notes: Discharge summary requested for patient.demo@example.test. Do not use real clinical identifiers.`,
  },
  {
    id: "dev-fintech",
    label: "FinTech & Dev Telemetry Log (.txt)",
    shortLabel: "FinTech & Dev",
    description: "Extended PII: GSTIN, Passport, IFSC, UPI ID, MAC, IMEI, and synthetic API token.",
    sourceType: "TEXT",
    fileName: "synthetic-fintech-dev-log.txt",
    content: `SYNTHETIC FINTECH & DIAGNOSTIC LOG
Merchant GSTIN: 27AAPFU0939F1ZV
Authorized Signatory Passport: K1234567
Settlement Bank IFSC: HDFC0001234
Customer UPI Handle: demo.merchant@okicici
Workstation MAC: 00:1A:2B:3C:4D:5E
Terminal IMEI: 490154203237518
Synthetic Token: ghp_1234567890abcdef1234567890abcdef1234
Support Contact: ops@example.test | +91 9876543210`,
  },
] as const;
