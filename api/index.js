export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method === "GET") {
    const action = req.query?.action;
    if (action === "health") {
      return res.status(200).json({
        ok: true,
        service: "JARVIX web control layer",
        version: "0.2.0",
        model: "not_configured",
        paid_api_required: false
      });
    }
    return res.status(200).json({
      ok: true,
      service: "JARVIX",
      note: "Web control layer is online. No language model is connected."
    });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Yalnızca GET ve POST destekleniyor." });
  }

  return res.status(503).json({
    error: "JARVIX dil modeli henüz bağlanmadı. Ücretli bir API'ye otomatik yönlendirme yapılmaz.",
    code: "MODEL_NOT_CONFIGURED"
  });
}
