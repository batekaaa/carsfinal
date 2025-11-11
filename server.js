const express = require('express');
const axios = require('axios');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Allow Cross-Origin for local file testing and localhosts
app.use(function(req, res, next) {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

app.use(express.json());

// Simple health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

/**
 * POST /api/generate-description
 * Body: { model: string, year?: number, specs?: object }
 * Returns: { description: string }
 *
 * Behavior:
 * - If GEMINI_API_KEY and GEMINI_ENDPOINT are set in .env, proxy the request to that endpoint.
 * - Otherwise return a generated placeholder description so the client can function offline.
 */
app.post('/api/generate-description', async (req, res) => {
  const { model, year, specs } = req.body || {};

  // Fallback textual description generator (fast, deterministic)
  const placeholder = () => {
    const specParts = [];
    if (specs) {
      if (specs.power) specParts.push(`${specs.power} HP`);
      if (specs.acceleration) specParts.push(`${specs.acceleration} 0-100 km/h`);
      if (specs.torque) specParts.push(`${specs.torque} Nm torque`);
    }
    const specsStr = specParts.length ? (` — ${specParts.join(', ')}`) : '';
    return `${model}${year ? ' (' + year + ')' : ''} is a standout vehicle${specsStr}. A perfect blend of engineering and design for enthusiasts.`;
  };

  const GEMINI_KEY = process.env.GEMINI_API_KEY;
  const GEMINI_ENDPOINT = process.env.GEMINI_ENDPOINT; // e.g. your Gemini-compatible endpoint

  if (!GEMINI_KEY || !GEMINI_ENDPOINT) {
    // Return placeholder so client works without external key
    return res.json({ description: placeholder() });
  }

  try {
    // Example proxy call: the exact shape depends on the API you use.
    // We POST JSON { prompt: '...' } to GEMINI_ENDPOINT with Bearer key.
    const prompt = `Write a concise, persuasive, and unique 2-3 sentence marketing description for the car model: ${model}${year ? ' ('+year+')' : ''}. Highlight: ${specs && specs.power ? specs.power + ' HP' : 'impressive performance' }.`;

    const response = await axios.post(GEMINI_ENDPOINT, {
      prompt,
      max_tokens: 150
    }, {
      headers: {
        'Authorization': `Bearer ${GEMINI_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 15000
    });

    // Attempt to extract a sensible text from common response shapes
    let description = null;
    if (response.data) {
      // Commonly API responses have a 'text' or choices[0].text; adapt as needed.
      if (response.data.text) description = response.data.text;
      else if (response.data.choices && response.data.choices[0] && response.data.choices[0].text) description = response.data.choices[0].text;
      else if (typeof response.data === 'string') description = response.data;
    }

    if (!description) description = placeholder();

    res.json({ description });
  } catch (err) {
    console.error('Error calling Gemini endpoint:', err.message || err);
    // Fallback to placeholder on any error
    res.json({ description: placeholder(), warning: 'gemini_call_failed' });
  }
});

// Serve static files (optional) so you can open http://localhost:3000/catalog.html
app.use(express.static(path.resolve(__dirname)));

const os = require('os');

function getLocalIp() {
  const ifaces = os.networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const iface of ifaces[name]) {
      // skip over internal (i.e. 127.0.0.1) and non-ipv4
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

app.listen(PORT, '0.0.0.0', () => {
  // Server started (logs suppressed to avoid dev hints in client-facing output)
});
