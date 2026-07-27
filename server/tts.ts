/**
 * Local TTS proxy for ElevenLabs.
 * Keeps ELEVENLABS_API_KEY on the server — never expose it to the browser.
 *
 * Run: npm run server
 * Vite proxies /api → http://localhost:3001
 */
import 'dotenv/config';
import express from 'express';

const PORT = Number(process.env.TTS_PORT || 3002);
const API_KEY = process.env.ELEVENLABS_API_KEY || '';
/** Default multilingual-capable voice; override with ELEVENLABS_VOICE_ID. */
const DEFAULT_VOICE = process.env.ELEVENLABS_VOICE_ID || 'EXAVITQu4vr4xnSDxMaL';

const app = express();
app.use(express.json({ limit: '16kb' }));

app.get('/api/tts/health', (_req, res) => {
  res.json({
    ok: true,
    configured: Boolean(API_KEY),
  });
});

app.post('/api/tts', async (req, res) => {
  if (!API_KEY) {
    res.status(503).json({
      error: 'ELEVENLABS_API_KEY not configured',
      fallback: 'webspeech',
    });
    return;
  }

  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text || text.length > 800) {
    res.status(400).json({ error: 'text required (max 800 chars)' });
    return;
  }

  const voiceId =
    typeof req.body?.voiceId === 'string' && req.body.voiceId.trim()
      ? req.body.voiceId.trim()
      : DEFAULT_VOICE;

  try {
    const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`;
    const elRes = await fetch(url, {
      method: 'POST',
      headers: {
        'xi-api-key': API_KEY,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.45,
          similarity_boost: 0.75,
        },
      }),
    });

    if (!elRes.ok) {
      const detail = await elRes.text().catch(() => '');
      console.warn('[tts] ElevenLabs error', elRes.status, detail.slice(0, 200));
      res.status(502).json({ error: 'ElevenLabs request failed', status: elRes.status });
      return;
    }

    const buf = Buffer.from(await elRes.arrayBuffer());
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'no-store');
    res.send(buf);
  } catch (err) {
    console.warn('[tts] proxy error', err);
    res.status(500).json({ error: 'TTS proxy failed' });
  }
});

app.listen(PORT, () => {
  console.log(`[tts] listening on http://localhost:${PORT} (key ${API_KEY ? 'ok' : 'MISSING'})`);
});
