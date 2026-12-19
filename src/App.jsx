import React from "react";
import "./styles.css";

const FILE_URL = "/downloads/JARVIX-DESKTOP.html";
const encoder = new TextEncoder();
function crc32(bytes) {
  let crc = -1;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ -1) >>> 0;
}
function makeZip(files) {
  const local = [], central = [];
  let offset = 0;
  for (const file of files) {
    const name = encoder.encode(file.name), data = file.data, crc = crc32(data);
    const header = new Uint8Array(30 + name.length);
    const view = new DataView(header.buffer);
    view.setUint32(0, 0x04034b50, true); view.setUint16(4, 20, true);
    view.setUint16(6, 0, true); view.setUint16(8, 0, true);
    view.setUint32(14, crc, true); view.setUint32(18, data.length, true); view.setUint32(22, data.length, true);
    view.setUint16(26, name.length, true); header.set(name, 30);
    local.push(header, data);
    const c = new Uint8Array(46 + name.length), cv = new DataView(c.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
    cv.setUint16(8, 0, true); cv.setUint16(10, 0, true); cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true); cv.setUint32(42, offset, true); c.set(name, 46);
    central.push(c); offset += header.length + data.length;
  }
  const centralSize = central.reduce((n, part) => n + part.length, 0);
  const end = new Uint8Array(22), ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true); ev.setUint32(12, centralSize, true); ev.setUint32(16, offset, true);
  return new Blob([...local, ...central, end], { type: "application/zip" });
}

export default function App() {
  async function downloadPackage() {
    try {
      const response = await fetch(FILE_URL);
      if (!response.ok) throw new Error("Paket dosyası alınamadı");
      const html = new Uint8Array(await response.arrayBuffer());
      const readme = encoder.encode("JARVIX DESKTOP 1.0\n\niPad kurulumu:\n1. JARVIX-DESKTOP.html dosyasını Dosyalar uygulamasına çıkarın.\n2. Dosyaya dokunup Paylaş menüsünü açın.\n3. Safari'de açın.\n4. İsterseniz Safari Paylaş menüsünden Ana Ekrana Ekle'yi seçin.\n\nBu paket iPadOS'un yerine geçen bir işletim sistemi değildir; tarayıcıda çalışan kişisel masaüstü ortamıdır.\n");
      const zip = makeZip([{ name: "JARVIX-DESKTOP.html", data: html }, { name: "KURULUM.txt", data: readme }]);
      const url = URL.createObjectURL(zip);
      const link = document.createElement("a");
      link.href = url; link.download = "JARVIX-DESKTOP-1.0.zip";
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch (error) {
      window.location.href = FILE_URL;
    }
  }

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
        <button className="download-button" onClick={downloadPackage}><span>↓</span><span><b>JARVIX DESKTOP'I İNDİR</b><small>ZIP paketi · Ücretsiz · Sürüm 1.0</small></span></button>
        <a className="secondary-link" href={FILE_URL} download="JARVIX-DESKTOP.html">Tek HTML dosyasını indir ↓</a>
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
      <div><div className="eyebrow">KURULUM / iPAD</div><h2>İndir, aç, kullan.</h2><p>ZIP dosyasını indir. Dosyalar uygulamasında ZIP'e dokunarak çıkar. JARVIX-DESKTOP.html dosyasını bul; Paylaş menüsünden Safari'de aç. İstersen Safari'de Paylaş → Ana Ekrana Ekle ile kısayol oluştur.</p></div>
      <button className="download-button compact" onClick={downloadPackage}>ZIP PAKETİNİ İNDİR ↓</button>
    </section>
    <footer className="download-footer"><span>JARVIX DESKTOP</span><span>iPadOS üzerinde tarayıcı ortamı · Gerçek işletim sistemi kurulumu değildir.</span></footer>
  </main>;
}