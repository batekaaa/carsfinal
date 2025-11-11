# Local API proxy for Gemini descriptions

This small Express proxy accepts POST requests from the client and forwards them to a Gemini-compatible endpoint. It also returns a sensible placeholder description when no API key/endpoint is configured so you can test locally without an account.

Files added
- `server.js` — Express proxy. Run with `node server.js`.
- `package.json` — dependencies and start script.
- `.env.example` — copy to `.env` and fill `GEMINI_ENDPOINT` and `GEMINI_API_KEY`.

How to run (Windows PowerShell):

1. Install dependencies

```powershell
cd "c:\Users\user\Desktop\carsfinal"
npm install
```

2. Create `.env` from `.env.example` and add your key/endpoint.

3. Start the proxy

```powershell
npm start
```

4. Open your site through the server (recommended) to avoid CORS/file:// issues:

Open http://localhost:3000/catalog.html in your browser.

Notes
- The proxy will attempt a real call only if both `GEMINI_ENDPOINT` and `GEMINI_API_KEY` are set; otherwise it returns a fast placeholder so UI and caching logic can be tested offline.
- For production you should secure the proxy, rate-limit calls, and validate/purge prompts to avoid misuse.
