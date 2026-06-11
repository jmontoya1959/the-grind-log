/**
 * Vercel Serverless Function — /api/gemini
 *
 * Proxies requests to Google Gemini so the API key stays
 * server-side and never touches the browser.
 *
 * Add GEMINI_API_KEY to your Vercel project:
 *   Settings → Environment Variables → GEMINI_API_KEY
 *
 * Get your free key at: https://aistudio.google.com/apikey
 */
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not configured in Vercel environment variables." });
  }

  try {
    const model = "gemini-2.0-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const upstream = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(req.body),
    });

    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    console.error("Gemini proxy error:", err);
    return res.status(500).json({ error: "Proxy request failed", detail: err.message });
  }
}
