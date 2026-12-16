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

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    fetch("/api?action=health", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => setHealth({ state: data.ok ? "online" : "offline", model: data.model || "unknown" }))
      .catch(() => setHealth({ state: "offline", model: "unknown" }));
    return () => window.clearInterval(timer);
  }, []);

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

      <footer className="footer">
        <span>JARVIX CONTROL SYSTEM</span>
        <a href="/control.html">DİĞER ARAÇLARI AÇ <span aria-hidden="true">↗</span></a>
        <span>3D HUD COMPONENT: DEVYUV / JARVIS · MIT</span>
      </footer>
    </main>
  );
}
