# Security & Privacy Policy — PrivacyShield

## Privacy Model

PrivacyShield follows a **Privacy by Design / Local Processing** architecture:

1. **In-Memory Document Lifecycle**:
   - Pasted text and uploaded `.txt`/`.csv` files are read strictly in browser memory.
   - No backend endpoint accepts raw documents, file uploads, or detected PII values.
   - Reloading the tab or clicking **Clear Session** discards in-memory document strings, detections, and pseudonym maps.
2. **Local Persistence (`privacyshield_local` IndexedDB)**:
   - Stores only user preferences, aggregate audit counts (`AuditRecord`), and metadata-only prompt logs (`PromptLog`).
   - Original documents, filenames, and detected PII strings are never written to IndexedDB or `localStorage`.
3. **Google Cloud Services Boundary (Metadata Only)**:
   - **Google Gemini (`POST /api/ai/explain-rule`)**: Accepts strictly `{ task: "explain_rule", entityType, redactionMode, locale }` validated by Zod `.strict()`.
   - **Google Cloud Firestore (`POST /api/cloud/audit-sync`)**: Disabled by default (`syncAuditToGoogleCloud: false`). When explicitly opted in, sends only aggregate category counts and export status (`auditId`, `sourceType`, `redactionMode`, `counts`).
   - Both Google Cloud endpoints reject `document`, `text`, `content`, `file`, `filename`, `detectedValues`, `matches`, `prompt`, `rawText`, `sanitizedText`, and `pseudonymMap` fields with `HTTP 400`.
   - `GEMINI_API_KEY` and GCP service credentials are strictly server-side (`Secret Manager` / server environment) and never exposed in client bundles (`VITE_` prefix is prohibited).
4. **XSS, File & CSV Hardening**:
   - Uploaded content is never interpreted as HTML or JavaScript; no `dangerouslySetInnerHTML` is used for document rendering.
   - Binary payloads, unsupported extensions/MIME types, and files exceeding 10 MB are rejected before processing.
   - CSV exports neutralize leading spreadsheet formula tokens (`=`, `@`, `\t`, `\r`, and non-numeric `+/-` expressions).
5. **HTTP Security Headers (`vercel.json` & `server/cloudRunServer.ts`)**:
   - Strict `Content-Security-Policy` (`default-src 'self'`, `connect-src 'self'`, `frame-ancestors 'none'`).
   - `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and HSTS.

## Responsible-Use Guidance

- Always review sanitized output before distributing sensitive records.
- Do not rely on format checks to confirm whether a PAN, Aadhaar, mobile number, or payment card is active or belongs to an individual.
- JavaScript garbage collection is not a cryptographic memory wipe; close browser sessions after handling highly sensitive data on shared devices.
