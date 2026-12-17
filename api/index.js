const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;\nconst ELEVENLABS_VOICE_ID = process.env.ELEVENLABS_VOICE_ID;\nconst ELEVENLABS_MODEL_ID = process.env.ELEVENLABS_MODEL_ID || "eleven_multilingual_v2";\nconst MODEL_URL = process.env.JARVIX_MODEL_URL;
const MODEL_NAME = process.env.JARVIX_MODEL_NAME || "qwen2.5:3b";
const MODEL_TOKEN = process.env.JARVIX_MODEL_TOKEN;

function json(res, status, body) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  return res.status(status).json(body);
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    if (req.query?.action === "health") {
      return json(res, 200, {
        ok: true,
        service: "JARVIX web control layer",
        version: "0.6.0",
        model: MODEL_URL ? MODEL_NAME : "not_configured",
        provider: MODEL_URL ? "self_hosted" : "none",
        inference_configured: Boolean(MODEL_URL),
        paid_api_required: false,\n        voice_provider: ELEVENLABS_API_KEY && ELEVENLABS_VOICE_ID ? "elevenlabs" : "browser_fallback"
      });
    }
    return json(res, 200, { ok: true, service: "JARVIX", provider: "self_hosted" });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return json(res, 405, { error: "Yalnızca GET ve POST destekleniyor." });
  }

  if (!MODEL_URL) {
    return json(res, 503, {
      error: "JARVIX'in kendi model sunucusu henüz yapılandırılmadı.",
      code: "MODEL_NOT_CONFIGURED"
    });
  }

  if (req.body?.action === "speech") {
    const text = typeof req.body?.text === "string" ? req.body.text.trim().slice(0, 2500) : "";
    if (!text) return json(res, 400, { error: "Seslendirilecek metin gerekli." });
    if (!ELEVENLABS_API_KEY || !ELEVENLABS_VOICE_ID) return json(res, 503, { error: "ElevenLabs yapılandırılmadı.", code: "VOICE_NOT_CONFIGURED" });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      const upstream = await fetch("https://api.elevenlabs.io/v1/text-to-speech/" + encodeURIComponent(ELEVENLABS_VOICE_ID), {
        method: "POST",
        headers: { "Content-Type": "application/json", "xi-api-key": ELEVENLABS_API_KEY, "Accept": "audio/mpeg" },
        signal: controller.signal,
        body: JSON.stringify({ text, model_id: ELEVENLABS_MODEL_ID, voice_settings: { stability: 0.48, similarity_boost: 0.78, style: 0.25, use_speaker_boost: true } })
      });
      if (!upstream.ok) return json(res, 502, { error: "ElevenLabs ses isteği başarısız.", upstream_status: upstream.status });
      const audio = Buffer.from(await upstream.arrayBuffer());
      res.setHeader("Content-Type", "audio/mpeg");
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).send(audio);
    } catch (error) {
      return json(res, error?.name === "AbortError" ? 504 : 502, { error: "Ses servisine ulaşılamadı." });
    } finally { clearTimeout(timeout); }
  }

  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 40) {
    return json(res, 400, { error: "Geçerli bir messages dizisi gönderilmelidir (1-40 mesaj)." });
  }

  const safeMessages = messages.map((item) => ({
    role: ["system", "user", "assistant"].includes(item?.role) ? item.role : "user",
    content: typeof item?.content === "string" ? item.content.slice(0, 12000) : ""
  })).filter((item) => item.content);

  if (!safeMessages.length || !safeMessages.some((item) => item.role === "user")) {
    return json(res, 400, { error: "En az bir kullanıcı mesajı gerekli." });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90000);
  try {
    const headers = { "Content-Type": "application/json" };
    if (MODEL_TOKEN) headers.Authorization = `Bearer ${MODEL_TOKEN}`;
    const response = await fetch(`${MODEL_URL.replace(/\/$/, "")}/v1/chat/completions`, {
      method: "POST",
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model: MODEL_NAME,
        messages: safeMessages,
        temperature: 0.7,
        max_tokens: 900,
        stream: false
      })
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      return json(res, 502, {
        error: "Model sunucusu isteği reddetti.",
        upstream_status: response.status,
        detail: typeof payload.error === "string" ? payload.error.slice(0, 300) : undefined
      });
    }

    const answer = payload.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return json(res, 502, { error: "Model sunucusundan geçerli yanıt alınamadı." });
    }
    return json(res, 200, {
      ok: true,
      provider: "self_hosted",
      model: payload.model || MODEL_NAME,
      answer
    });
  } catch (error) {
    const timedOut = error?.name === "AbortError";
    return json(res, timedOut ? 504 : 502, {
      error: timedOut ? "Model yanıtı zaman aşımına uğradı." : "Model sunucusuna ulaşılamadı.",
      code: timedOut ? "MODEL_TIMEOUT" : "MODEL_UNREACHABLE"
    });
  } finally {
    clearTimeout(timeout);
  }
}
