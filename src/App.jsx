import React, { useEffect, useRef, useState } from "react";
import ArcReactor from "./components/ArcReactor.jsx";

function formatDate(date) {
  return new Intl.DateTimeFormat("tr-TR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  }).format(date);
}
function formatTime(date) {
  return new Intl.DateTimeFormat("tr-TR", {
    hour: "2-digit", minute: "2-digit", second: "2-digit"
  }).format(date);
}

export default function App() {
  const gestureRef = useRef({ pinchDistance: null, rotateImpulse: 0, tilt: 0 });
  const statusRef = useRef("idle");
  const [now, setNow] = useState(new Date());
  const [health, setHealth] = useState({ state: "checking", model: "unknown" });
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    fetch("/api?action=health", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => setHealth({ state: data.ok ? "online" : "offline", model: data.model || "unknown" }))
      .catch(() => setHealth({ state: "offline", model: "unknown" }));
    return () => window.clearInterval(timer);
  }, []);

  async function sendMessage(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setDraft("");
    setSending(true);
    setChatError("");
    try {
      const response = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [
          { role: "system", content: "Sen JARVIX'sin. Türkçe konuş. Açık, doğru ve güvenli yanıt ver. Yapmadığın işlemleri yapmış gibi gösterme." },
          ...next
        ] })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Model isteği başarısız.");
      setMessages([...next, { role: "assistant", content: data.answer }]);
    } catch (error) {
      setChatError(error.message || "JARVIX model sunucusuna bağlanamadı.");
    } finally {
      setSending(false);
    }
  }

  const apiLabel = health.state === "online" ? "ÇEVRİM İÇİ" : health.state === "checking" ? "KONTROL EDİLİYOR" : "BAĞLANTI YOK";
  const modelLabel = health.model === "not_configured" ? "MODEL BAĞLI DEĞİL" : health.model.toUpperCase();

  return (
    <main className="jarvix">
      <div className="scanlines" aria-hidden="true" />
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">JX</span>
          <span><strong>JARVIX</strong><small>PERSONAL INTELLIGENCE SYSTEM</small></span>
        </div>
        <div className="top-meta">
          <span className="live-dot" /> WEB KONTROL KATMANI
          <span className="top-divider" />
          <span>{formatDate(now)}</span>
          <strong className="clock">{formatTime(now)}</strong>
        </div>
      </header>

      <section className="hero">
        <div className="side-info left-info">
          <div className="section-kicker">SYSTEM MONITOR</div>
          <div className="readout"><span>API LINK</span><b className={health.state === "online" ? "ok" : "warn"}>{apiLabel}</b></div>
          <div className="readout"><span>CORE STATUS</span><b className="ok">STANDBY</b></div>
          <div className="readout"><span>INTERFACE</span><b>READY</b></div>
          <div className="side-line" />
          <div className="section-kicker">CONTROL</div>
          <p>Çekirdeği parmağınla sürükleyerek döndürebilir, yakınlaştırıp uzaklaştırabilirsin.</p>
        </div>

        <div className="core-stage">
          <div className="core-label top-label">JARVIX / CENTRAL CORE</div>
          <div className="core-orbit orbit-a" />
          <div className="core-orbit orbit-b" />
          <div className="reactor-wrap">
            <ArcReactor gestureRef={gestureRef} statusRef={statusRef} />
          </div>
          <div className="core-label bottom-label"><span className="pulse-dot" /> SYSTEM STANDBY</div>
        </div>

        <div className="side-info right-info">
          <div className="section-kicker">INTELLIGENCE</div>
          <div className="model-state">{modelLabel}</div>
          <p>Bu sürümde henüz bir yapay zekâ modeli çalıştırılmıyor. Çekirdek arayüzüdür; modelin kendisi değildir.</p>
          <div className="side-line" />
          <div className="section-kicker">DEVICE INPUTS</div>
          <div className="readout"><span>MICROPHONE</span><b className="muted">İZİN BEKLİYOR</b></div>
          <div className="readout"><span>CAMERA</span><b className="muted">İZİN BEKLİYOR</b></div>
        </div>
      </section>

      <section className="data-section">
        <div className="data-heading">
          <div><div className="section-kicker">LIVE SYSTEM DATA</div><h1>Çekirdek Bilgileri</h1></div>
          <span className="data-caption">GERÇEK DURUM / TARAYICI OTURUMU</span>
        </div>
        <div className="data-grid">
          <article className="data-panel">
            <span className="panel-index">01 / CONNECTION</span>
            <h2>Sunucu bağlantısı</h2>
            <strong className={health.state === "online" ? "ok" : "warn"}>{apiLabel}</strong>
            <p>JARVIX sağlık uç noktası</p>
          </article>
          <article className="data-panel">
            <span className="panel-index">02 / AI ENGINE</span>
            <h2>Yapay zekâ motoru</h2>
            <strong className="warn">{modelLabel}</strong>
            <p>Henüz model ağırlığı veya çıkarım motoru eklenmedi.</p>
          </article>
          <article className="data-panel">
            <span className="panel-index">03 / DEVICE</span>
            <h2>Giriş birimleri</h2>
            <strong className="muted">İZİN GEREKLİ</strong>
            <p>Kamera ve mikrofon yalnızca izin verildiğinde kullanılabilir.</p>
          </article>
          <article className="data-panel">
            <span className="panel-index">04 / SESSION</span>
            <h2>Oturum saati</h2>
            <strong>{formatTime(now)}</strong>
            <p>{formatDate(now)}</p>
          </article>
        </div>
      </section>

      <section className="ai-console" aria-label="JARVIX yapay zekâ sohbeti">
        <div className="ai-console-heading">
          <div><div className="section-kicker">PRIVATE MODEL INTERFACE</div><h2>JARVIX Yapay Zekâ</h2></div>
          <span className={health.model === "not_configured" ? "warn" : "ok"}>{health.model === "not_configured" ? "MODEL SUNUCUSU BEKLİYOR" : health.model}</span>
        </div>
        <div className="chat-transcript" aria-live="polite">
          {messages.length === 0 && <p className="chat-empty">Kendi model sunucusu bağlandığında buradan JARVIX ile konuşabileceksin.</p>}
          {messages.map((message, index) => <div className={`chat-message ${message.role}`} key={index}><b>{message.role === "user" ? "SEN" : "JARVIX"}</b><p>{message.content}</p></div>)}
          {sending && <div className="chat-message assistant"><b>JARVIX</b><p>Yanıt hazırlanıyor…</p></div>}
        </div>
        {chatError && <p className="chat-error">{chatError}</p>}
        <form className="chat-form" onSubmit={sendMessage}>
          <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="JARVIX'e bir komut yaz..." aria-label="Mesaj" maxLength={4000} />
          <button type="submit" disabled={sending || !draft.trim()}>{sending ? "BEKLE" : "GÖNDER"}</button>
        </form>
      </section>

      <footer className="footer">
        <span>JARVIX CONTROL SYSTEM</span>
        <span>3D HUD COMPONENT: DEVYUV / JARVIS · MIT</span>
      </footer>
    </main>
  );
}
