# TaxSaathi
Node 22.17+ with no packages. Copy .env.example to .env, fill in GROQ_API_KEY from https://console.groq.com/keys and run node server.js. Open http://127.0.0.1:4174 in Chrome. Never share .env. Keep this localhost demo private.
    
Try a fictional salary and freelance income question. Select a language, speak, check the transcript and send. Answer follow-ups, build a checklist, then print to PDF. Only sent turns count. Rebuild after changes. Voice quality and Hinglish recognition depend on browser voices. Chat is held in tab memory, sent to Groq each turn, limited to 15 exchanges. Speech recognition may use browser vendor servers. Identifier filters are partial. Never provide personal data.

server.js calls Groq chat completions. app.js handles speech, conversation and printing. No live legal retrieval, tax calculation, storage or filing. Verify advice independently. Run node --test test.js for mocked HTTP tests. Live key, voice and PDF testing pending.

Peer trial pending. Ask a classmate to try a fictional scenario unassisted and save the checklist. Record language, errors, whether they understood the next step, and any changes made.
