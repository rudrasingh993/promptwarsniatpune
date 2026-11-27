# PrivacyShield

**Intelligent Personal Data Detection & Sanitization Platform**  
*Your Data. Your Privacy. Your Control.*

PrivacyShield is a client-side PII detection, classification, live diffing, and data sanitization platform built with React, TypeScript, Vite, Tailwind CSS, and optional metadata-only **Google Cloud Services** (`@google/genai` Gemini API, `@google-cloud/firestore` aggregate audit sync, and Google Cloud Run deployment).

---

## Core Privacy Guarantee

- **100% Local Document Processing**: Reading `.txt`/`.csv` files, parsing CSV cells, detecting PII, running Luhn checks, applying redactions, computing diffs, and exporting sanitized files all execute locally in browser memory.
- **Zero Document Uploads**: No `/api/upload`, `/api/detect`, or `/api/redact` endpoints exist.
- **Zero Document Persistence by Default**: Original documents and raw PII are never stored in IndexedDB, `localStorage`, or Google Cloud Firestore. Only aggregate counts and generic prompt metadata may be retained locally or optionally synced as non-PII counters.
- **Strict Metadata-Only Google Cloud Boundary**:
  - `POST /api/ai/explain-rule` (Google Gemini via `@google/genai`) accepts only `{ task, entityType, redactionMode, locale }`.
  - `POST /api/cloud/audit-sync` (Google Cloud Firestore via `@google-cloud/firestore`) accepts only aggregate numeric counts and export flags.
  - Both endpoints strictly validate with Zod `.strict()` and reject any document, text, filename, or raw PII fields with `HTTP 400`.

---

## Features

1. **Deterministic PII Detection Engine (`src/engine/detection/`)**
   - Email addresses (`EMAIL`)
   - Indian mobile numbers (`PHONE`: `9876543210`, `+91 9876543210`, `+91-9876543210`, `91 9876543210`, `09876543210`)
   - IPv4 addresses (`IPV4`: strict `0–255` octet validation via `ipaddr.js`)
   - IPv6 addresses (`IPV6`: full & compressed parsing via `ipaddr.js`)
   - Indian PAN numbers (`PAN`: `[A-Z]{5}[0-9]{4}[A-Z]`)
   - Aadhaar-format numbers (`AADHAAR`: 12-digit patterns with repeated-digit filtering)
   - Credit card numbers (`CREDIT_CARD`: 13–19 digits validated with Mod-10 Luhn checksum)
2. **Centralized Priority Overlap Resolution (`src/engine/overlap/resolveOverlaps.ts`)**
   - `CREDIT_CARD > AADHAAR > PAN > EMAIL > IPV6 > IPV4 > PHONE`
3. **Three Redaction Modes & $O(N)$ Offset Replacement (`src/engine/redaction/`)**
   - **Full Mask**: Configurable label (default `[REDACTED]`).
   - **Partial Mask**: Category-specific masking (`r***@gmail.com`, `XXXXXX3210`, `AXXXX1234F`, `XXXX XXXX 9012`, `XXXX-XXXX-XXXX-1111`, `xxx.xxx.xxx.10`, `xxxx:xxxx::1`).
   - **Consistent Pseudonymization**: Deterministic per-category tokens (`EMAIL_001`, `PHONE_001`, `PAN_001`).
   - Single-pass $O(N)$ linear replacement preserving exact character offsets.
4. **Google Cloud Services Integration (`api/ai/`, `api/cloud/`, `server/`)**
   - **Google Gemini (`@google/genai`)**: Educational explanation of detection rules and redaction modes (`en` / `hi`), with bundled local fallbacks offline.
   - **Google Cloud Firestore (`@google-cloud/firestore`)**: Opt-in synchronization of aggregate, non-PII audit counts only.
   - **Google Cloud Run & Cloud Build**: Production `Dockerfile`, `cloudbuild.yaml`, and hardened Node 22 server (`server/cloudRunServer.ts`).
5. **Accessibility & Performance**
   - Route-level code splitting (`React.lazy` + `Suspense`), `useDeferredValue` for large inputs, WAI-ARIA keyboard navigation for tabs & radiogroups, `aria-live` detection announcements, and `prefers-reduced-motion` support.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, React Router, Tailwind CSS v4, Framer Motion, Lucide React, Recharts
- **Local Engines**: `ipaddr.js`, `papaparse`, `diff`, `zod`, `idb`, `uuid`
- **Google Cloud & Serverless**: `@google/genai`, `@google-cloud/firestore`, Google Cloud Run (`Dockerfile` / `cloudbuild.yaml`), Vercel Functions
- **Testing**: Vitest, Testing Library, jsdom, V8 Coverage

---

## Local Development

```bash
npm install
npm run dev
```

Run checks, tests, coverage, lint, and production build:

```bash
npm run typecheck
npm run test:run
npm run lint
npm run build
```

---

## Environment Variables & Google Cloud Setup

Copy `.env.example` to `.env.local` for optional server-side Google Cloud integration (the primary application works without any environment variables):

```env
GEMINI_API_KEY=your_server_side_gemini_key
GEMINI_MODEL=gemini-flash-latest
GOOGLE_CLOUD_PROJECT=your-gcp-project-id
GOOGLE_CLOUD_REGION=asia-south1
GOOGLE_CLOUD_FIRESTORE_COLLECTION=privacyshield_audit_metadata
```

**Important**: Never prefix `GEMINI_API_KEY` or `GOOGLE_APPLICATION_CREDENTIALS` with `VITE_`. Store secrets in **Google Cloud Secret Manager** (for Cloud Run) or **Vercel Environment Variables**.

### Deploying to Google Cloud Run

```bash
gcloud builds submit --config cloudbuild.yaml
gcloud run deploy privacyshield \
  --image asia-south1-docker.pkg.dev/$GOOGLE_CLOUD_PROJECT/privacyshield/app:latest \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars GOOGLE_CLOUD_PROJECT=$GOOGLE_CLOUD_PROJECT,GOOGLE_CLOUD_REGION=asia-south1,GEMINI_MODEL=gemini-flash-latest \
  --set-secrets GEMINI_API_KEY=gemini-api-key:latest
```

### Deploying to Vercel

Connect your GitHub repository in Vercel (`npm run build`, output `dist`) and configure server-side environment variables (`GEMINI_API_KEY`, `GEMINI_MODEL`, and optional `GOOGLE_CLOUD_PROJECT` / credentials). `vercel.json` handles SPA rewrites, `/api/*` routes, and strict HTTP security headers.

---

## Known Limitations

- Pattern detection is **not** official identity verification (UIDAI Aadhaar, Income Tax PAN, or card issuer verification).
- False positives and false negatives are possible depending on unstructured formatting.
- Pseudonymization is reversible within an active session if mappings are reused and is not equivalent to irreversible cryptographic anonymization.
- Using PrivacyShield alone does not automatically guarantee legal compliance under India's Digital Personal Data Protection Act (DPDPA 2023).
