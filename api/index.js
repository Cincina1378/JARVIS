const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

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
        version: "0.5.0",
        model: GEMINI_API_KEY ? GEMINI_MODEL : "not_configured",
        provider: GEMINI_API_KEY ? "gemini" : "none",
        inference_configured: Boolean(GEMINI_API_KEY)
      });
    }
    return json(res, 200, { ok: true, service: "JARVIX", provider: "gemini" });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return json(res, 405, { error: "Yalnızca GET ve POST destekleniyor." });
  }

  if (!GEMINI_API_KEY) {
    return json(res, 503, {
      error: "Gemini henüz bağlanmadı. Vercel ortam değişkenlerine GEMINI_API_KEY eklenmeli.",
      code: "GEMINI_NOT_CONFIGURED"
    });
  }

  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 40) {
    return json(res, 400, { error: "Geçerli bir messages dizisi gönderilmelidir (1-40 mesaj)." });
  }

  const safeMessages = messages.map((item) => ({
    role: ["system", "user", "assistant"].includes(item?.role) ? item.role : "user",
    content: typeof item?.content === "string" ? item.content.slice(0, 12000) : ""
  })).filter((item) => item.content);

  const systemInstruction = safeMessages
    .filter((item) => item.role === "system")
    .map((item) => item.content)
    .join("\n")
    .slice(0, 8000);
  const conversation = safeMessages
    .filter((item) => item.role !== "system")
    .map((item) => `${item.role === "assistant" ? "JARVIX" : "KULLANICI"}: ${item.content}`)
    .join("\n\n")
    .slice(-30000);

  if (!conversation || !safeMessages.some((item) => item.role === "user")) {
    return json(res, 400, { error: "En az bir kullanıcı mesajı gerekli." });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90000);
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": GEMINI_API_KEY,
        "Api-Revision": "2026-05-20"
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: GEMINI_MODEL,
        input: conversation,
        ...(systemInstruction ? { system_instruction: systemInstruction } : {}),
        store: false
      })
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = payload.error?.message;
      return json(res, 502, {
        error: "Gemini isteği başarısız oldu.",
        upstream_status: response.status,
        detail: typeof message === "string" ? message.slice(0, 400) : undefined
      });
    }

    const answer = (payload.steps || [])
      .filter((step) => step.type === "model_output")
      .flatMap((step) => step.content || [])
      .filter((part) => part.type === "text" && typeof part.text === "string")
      .map((part) => part.text)
      .join("\n")
      .trim() || payload.output_text;

    if (typeof answer !== "string" || !answer.trim()) {
      return json(res, 502, { error: "Gemini geçerli bir metin yanıtı döndürmedi." });
    }

    return json(res, 200, {
      ok: true,
      provider: "gemini",
      model: payload.model || GEMINI_MODEL,
      answer
    });
  } catch (error) {
    const timedOut = error?.name === "AbortError";
    return json(res, timedOut ? 504 : 502, {
      error: timedOut ? "Gemini yanıtı zaman aşımına uğradı." : "Gemini servisine ulaşılamadı.",
      code: timedOut ? "GEMINI_TIMEOUT" : "GEMINI_UNREACHABLE"
    });
  } finally {
    clearTimeout(timeout);
  }
}
