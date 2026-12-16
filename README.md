# TaxSaathi

**Live Deployment:** [https://taxsaathi-xi.vercel.app/](https://taxsaathi-xi.vercel.app/)

## About the Project

TaxSaathi is an Indian tax education voice assistant and income/TDS worksheet designed to help users talk through tax questions in **English**, **Hindi**, or **Hinglish** and leave with a printable checklist.

### Key Features
- **Conversational Tax Q&A (Voice & Text):** Uses browser Web Speech APIs (`SpeechRecognition` and `speechSynthesis`) with per-language voice and speed preferences, alongside text chat powered by Groq (`openai/gpt-oss-120b`). Covers Indian tax education topics such as income tax, ITR, GST, TDS, investments, freelance income, and notices.
- **Tax Checklist & PDF Export:** Summarizes facts discussed, documents to gather, next steps, open questions, and official checks into a printable checklist (`Save PDF`).
- **Income & TDS Worksheet:** A React 18 worksheet (`frontend/ledger.js`) backed by Python (`backend/worksheet.py` locally, `api/worksheet.py` on Vercel) for entering up to 30 whole-rupee rows across `Salary`, `Freelance`, `Interest`, and `Other`. Arithmetic totals are computed without requiring a Groq API key, and totals stay local unless you explicitly add a summary to the chat draft.
- **Built-in Guardrails:** Rejects messages containing common personal identifier patterns (such as PAN, Aadhaar-like numbers, GSTIN-like prefixes, or email addresses) before calling Groq, enforces payload limits, and warns users not to share sensitive personal details.

> **Disclaimer:** TaxSaathi is for educational guidance only. It performs no live legal retrieval, tax liability calculation, persistent storage, or e-filing. Always verify dates, rates, and rules with official portals ([Income Tax](https://www.incometax.gov.in/iec/foportal/), [GST](https://www.gst.gov.in/)) or a qualified CA before filing.

---

## Project Structure

```text
TaxSaathi/
├── api/                  # Vercel serverless endpoints (Node.js + Python)
│   ├── ask.js            # POST /ask -> Groq chat/checklist handler
│   ├── status.js         # GET /status -> checks GROQ_API_KEY availability
│   └── worksheet.py      # POST /worksheet -> Python 3.12 BaseHTTPRequestHandler
├── backend/              # Shared backend logic & local HTTP server
│   ├── chat.js           # Shared validation, identifier filter, and Groq client
│   ├── server.js         # Local Node HTTP server (port 4174)
│   ├── worksheet.js      # Local Node-to-Python stdin bridge
│   └── worksheet.py      # Whole-rupee income & TDS calculator
├── frontend/             # Static web UI
│   ├── app.js            # Chat flow, speech recognition/synthesis, preferences
│   ├── format.js         # Safe text/markdown formatting and speech cleanup
│   ├── index.html        # App markup & checklist modal
│   ├── ledger.js         # React 18 income & TDS worksheet component
│   └── style.css         # Responsive & print styles
├── scripts/
│   └── build-public.js   # Builds public/ static bundle for Vercel
├── tests/
│   ├── test.js           # Node tests (server, formatting, speech, API handlers)
│   └── test_worksheet.py # Python unit tests (calculator & Vercel handler)
├── .env.example          # Environment variable template (GROQ_API_KEY)
├── package.json          # Scripts & React UMD dependencies
└── vercel.json           # Vercel build, outputDirectory, and API rewrites
```

---

## Local Development

### Prerequisites
- **Node.js 22.17+**
- **Python 3.10+** (`python` on Windows, `python3` elsewhere; uses Python standard library only)

### Setup & Run
1. Install npm dependencies (used for the React worksheet):
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your Groq API key from [https://console.groq.com/keys](https://console.groq.com/keys):
   ```env
   GROQ_API_KEY=your_key_here
   ```
   *(Keep `.env` private and never commit it. The worksheet works even without a Groq key.)*
3. Start the local server:
   ```bash
   npm start
   ```
   Open [http://127.0.0.1:4174](http://127.0.0.1:4174) in Chrome. Restart Node after changing `.env`.

### Running Tests
```bash
npm test
```
Runs both `node --test tests/test.js` and `python -m unittest tests/test_worksheet.py`.

---

## Vercel Deployment

TaxSaathi is deployed at **[https://taxsaathi-xi.vercel.app/](https://taxsaathi-xi.vercel.app/)**.

- `vercel.json` runs `npm run vercel-build` (`scripts/build-public.js`) to assemble `frontend/` and React UMD bundles into `public/`.
- `/status` and `/ask` rewrite to the Node.js functions in `api/status.js` and `api/ask.js`.
- `/worksheet` rewrites to the Python function in `api/worksheet.py`.
- Set `GROQ_API_KEY` in Vercel **Project Settings -> Environment Variables** for live chat and checklist generation.

---

## Notes & Limitations
- Reloading the browser clears the active conversation (no database or persistent chat history).
- Voice recognition and speech output quality (especially for Hindi and Hinglish) depend on the browser and OS voices available; browser speech services may process audio online.
- Identifier filtering is heuristic/partial—never enter PAN, Aadhaar, OTPs, or bank account details.
