import React from "react";
import "./styles.css";

const FILE_URL = "/downloads/JARVIX-DESKTOP.html";

export default function App() {
  return <main className="download-page">
    <div className="page-glow" />
    <header className="download-nav">
      <a className="wordmark" href="/">JX <span>JARVIX</span></a>
      <span className="nav-status"><i /> RESMÎ İNDİRME MERKEZİ</span>
    </header>
    <section className="download-hero">
      <div className="eyebrow">PERSONAL DESKTOP ENVIRONMENT / 01.0</div>
      <h1>Kendi dijital<br/><em>merkezini</em> aç.</h1>
      <p className="lead">JARVIX DESKTOP; masaüstü, uygulama kısayolları, açılır pencereler, görev çubuğu ve yerel not alanını tek dosyada birleştirir.</p>
      <div className="download-actions">
        <a className="download-button" href={FILE_URL} download="JARVIX-DESKTOP.html"><span>↓</span><span><b>JARVIX DESKTOP'ı İNDİR</b><small>Tek dosya · Ücretsiz · HTML</small></span></a>
        <a className="secondary-link" href={FILE_URL} target="_blank" rel="noreferrer">Önizlemeyi aç ↗</a>
      </div>
      <div className="spec-row"><span><i/> Sürüm 1.0</span><span><i/> İnternetsiz temel kullanım</span><span><i/> iPad uyumlu</span></div>
    </section>
    <section className="preview-shell">
      <div className="preview-top"><span>JARVIX DESKTOP / LIVE PREVIEW</span><span>● ● ●</span></div>
      <div className="preview-screen">
        <div className="preview-sidebar"><span>◉<small>JARVIX AI</small></span><span>▤<small>DOSYALAR</small></span><span>✎<small>NOTLAR</small></span><span>⚙<small>AYARLAR</small></span></div>
        <div className="preview-center"><div className="preview-orbit"><div/></div><b>JARVIX CORE</b><small>PERSONAL INTELLIGENCE SYSTEM</small></div>
        <div className="preview-dock"><span>⌘</span><span>◉</span><span>▤</span><span>✎</span><span>⚙</span></div>
      </div>
    </section>
    <section className="features">
      <article><b>01 / DESKTOP</b><h2>Kendi masaüstün</h2><p>Merkez çekirdeği, masaüstü kısayolları ve alt görev çubuğu.</p></article>
      <article><b>02 / WINDOWS</b><h2>Açılır paneller</h2><p>JARVIX AI, Dosyalar, Notlar ve Ayarlar pencereleri.</p></article>
      <article><b>03 / LOCAL</b><h2>Yerel kayıt</h2><p>Notlar cihazındaki tarayıcı depolamasında saklanır.</p></article>
    </section>
    <section className="install">
      <div><div className="eyebrow">KURULUM / iPAD</div><h2>İndir, aç, kullan.</h2><p>Dosyayı indir. Dosyalar uygulamasında JARVIX-DESKTOP.html dosyasını bul. Paylaş menüsünden Safari'de açmayı seç. İstersen Safari'de Paylaş → Ana Ekrana Ekle ile kısayol oluştur.</p></div>
      <a className="download-button compact" href={FILE_URL} download="JARVIX-DESKTOP.html">DOSYAYI İNDİR ↓</a>
    </section>
    <footer className="download-footer"><span>JARVIX DESKTOP</span><span>iPadOS üzerinde tarayıcı ortamı · Gerçek işletim sistemi kurulumu değildir.</span></footer>
  </main>;
}