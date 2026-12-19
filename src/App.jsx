import React, { useEffect, useMemo, useState } from "react";
import "./styles.css";

const modules = [
  ["overview","⌂","MERKEZ"],["forge","✣","FORGE LAB"],["code","⌘","KOD STÜDYOSU"],
  ["devices","▣","CİHAZ TASARIMI"],["systems","▤","SİSTEM TASARIMI"],["projects","◫","PROJELER"]
];
const starter = `<!doctype html>
<html lang="tr">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>JARVIX Projem</title></head>
<body>
  <main>
    <h1>Merhaba JARVIX</h1>
    <p>İlk projemi burada geliştiriyorum.</p>
  </main>
</body>
</html>`;

export default function App() {
  const [page,setPage] = useState("overview");
  const [files,setFiles] = useState([{name:"index.html",language:"html",code:starter}]);
  const [active,setActive] = useState("index.html");
  const [projectName,setProjectName] = useState("Yeni JARVIX Projesi");
  const [saved,setSaved] = useState([]);
  const [showNew,setShowNew] = useState(false);
  const [newName,setNewName] = useState("");
  const [device,setDevice] = useState("phone");
  const [parts,setParts] = useState(["Ekran","Ana kart","Kamera","Batarya","Kasa"]);
  const [prompt,setPrompt] = useState("");
  const [notice,setNotice] = useState("ÇALIŞMA ALANI HAZIR");
  const [preview,setPreview] = useState(false);
  const current = files.find(f=>f.name===active) || files[0];
  useEffect(()=>{ try { const x=JSON.parse(localStorage.getItem("jx-forge-projects")||"[]"); setSaved(x); } catch {} },[]);
  const html = useMemo(()=>files.find(f=>f.name==="index.html")?.code || "",[files]);
  function updateCode(value){setFiles(old=>old.map(f=>f.name===active?{...f,code:value}:f));}
  function addFile(){
    const name=(newName.trim()||"yeni-dosya").replace(/[^\w.-]/g,"-");
    if(files.some(f=>f.name===name)){setNotice("BU DOSYA ZATEN VAR");return;}
    const ext=name.split(".").pop(); const language=({js:"javascript",css:"css",py:"python",html:"html",json:"json"})[ext]||"text";
    setFiles(old=>[...old,{name,language,code:language==="html"?starter:""}]);setActive(name);setNewName("");setShowNew(false);setNotice("DOSYA OLUŞTURULDU");
  }
  function saveProject(){
    const item={id:Date.now(),name:projectName,files,updated:new Date().toLocaleString("tr-TR")};
    const next=[item,...saved.filter(x=>x.name!==projectName)];
    setSaved(next);localStorage.setItem("jx-forge-projects",JSON.stringify(next));setNotice("PROJE BU TARAYICIYA KAYDEDİLDİ");
  }
  function openProject(p){setProjectName(p.name);setFiles(p.files);setActive(p.files[0]?.name||"index.html");setPage("code");setNotice("PROJE AÇILDI");}
  function exportProject(){
    const body=files.map(f=>`===== ${f.name} =====\n${f.code}`).join("\n\n");
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([body],{type:"text/plain;charset=utf-8"}));a.download=(projectName||"jarvix-proje").replace(/[^\w-]/g,"-")+".txt";a.click();URL.revokeObjectURL(a.href);
  }
  function addPart(p){setParts(old=>old.includes(p)?old.filter(x=>x!==p):[...old,p]);}
  return <main className="forge-app">
    <aside className="sidebar">
      <div className="brand"><div className="brand-core">J</div><div><b>JARVIX</b><small>FORGE / STUDIO</small></div></div>
      <div className="side-label">ÇALIŞMA ALANI</div>
      {modules.map(([id,icon,label])=><button key={id} className={page===id?"nav active":"nav"} onClick={()=>setPage(id)}><span>{icon}</span>{label}</button>)}
      <div className="side-bottom"><i/> CORE READY <small>BUILD 01.0 / IPAD</small></div>
    </aside>
    <section className="workspace">
      <header className="topbar"><div><span className="crumb">JARVIX /</span> {modules.find(m=>m[0]===page)?.[2]}</div><div className="top-status"><i/> YEREL ÇALIŞMA ALANI</div></header>
      {page==="overview"&&<div className="page-content">
        <div className="hero"><div className="eyebrow">PERSONAL TECHNOLOGY WORKSHOP</div><h1>Fikirlerini<br/><em>gerçeğe dönüştür.</em></h1><p>Yazılım geliştir, cihaz tasarla, kendi dijital sistemlerini oluştur. Her şey tek bir JARVIX merkezinde.</p><button className="primary" onClick={()=>setPage("forge")}>FORGE LAB'İ AÇ <span>↗</span></button><div className="hero-orb"><div className="orb-inner"/></div></div>
        <div className="section-head"><div><small>ÜRETİM MODÜLLERİ</small><h2>Ne geliştirmek istiyorsun?</h2></div><span>06 MODÜL</span></div>
        <div className="module-grid">{modules.slice(1).map(([id,ic,name],i)=><button className="module-card" key={id} onClick={()=>setPage(id)}><span className="module-icon">{ic}</span><b>{name}</b><small>{["Kod yaz, dosyaları düzenle ve önizle.","Telefon ve bilgisayar bileşenlerini tasarla.","Masaüstü ve işletim sistemi arayüzleri oluştur.","Projelerini kaydet ve sürdür.",""][i]||"Yeni fikirler üret ve prototiple."}</small><em>MODÜLÜ AÇ ↗</em></button>)}</div>
        <div className="notice-panel"><b>JARVIX AI MOTORU</b><span>Yapay zekâ kod üretimi için model bağlantısı henüz kurulmadı. Bu çalışma alanı şimdilik manuel kodlama, yerel kayıt ve önizleme sunuyor.</span></div>
      </div>}
      {page==="forge"&&<div className="page-content"><div className="eyebrow">01 / FORGE LAB</div><h1 className="page-title">Üretim <em>laboratuvarı</em></h1><p className="sub">Bir fikir seç, parçalarını belirle ve proje taslağını oluştur.</p><div className="forge-grid">{[["YAZILIM","Web sitesi, uygulama veya araç geliştir.","code"],["DONANIM","Cihaz gövdesi ve bileşenlerini planla.","devices"],["DİJİTAL SİSTEM","Masaüstü, panel ve arayüz tasarla.","systems"],["KENDİ DİLİN","Yeni bir programlama dili tasarla.","code"]].map(([t,d,p])=><button className="forge-tile" onClick={()=>setPage(p)} key={t}><b>{t}</b><span>{d}</span><em>BAŞLAT ↗</em></button>)}</div><div className="notice-panel"><b>ÜRETİM NOTU</b><span>Donanım bölümü önce dijital tasarım, parça listesi ve 3D prototip planlaması içindir. Gerçek montaj için uyumlu parçalar ve güvenli fiziksel çalışma gerekir.</span></div></div>}
      {page==="code"&&<div className="page-content code-page"><div className="code-heading"><div><div className="eyebrow">02 / CODE STUDIO</div><h1 className="page-title">Kod <em>stüdyosu</em></h1></div><div className="code-actions"><button onClick={saveProject}>KAYDET</button><button onClick={exportProject}>DIŞA AKTAR</button><button className="primary small-primary" onClick={()=>setPreview(!preview)}>{preview?"EDİTÖRE DÖN":"ÖNİZLE ↗"}</button></div></div><div className="project-bar"><input value={projectName} onChange={e=>setProjectName(e.target.value)} aria-label="Proje adı"/><span>{files.length} DOSYA</span></div><div className="editor-layout"><div className="file-list"><div className="file-list-head">DOSYALAR <button onClick={()=>setShowNew(!showNew)}>＋</button></div>{showNew&&<div className="new-file"><input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="dosya.html"/><button onClick={addFile}>EKLE</button></div>}{files.map(f=><button key={f.name} onClick={()=>{setActive(f.name);setPreview(false)}} className={active===f.name?"file active-file":"file"}>◇ {f.name}</button>)}</div><div className="editor-main"><div className="editor-toolbar"><span>{active} · {current.language.toUpperCase()}</span><span>{notice}</span></div>{preview&&active==="index.html"?<iframe title="Proje önizleme" sandbox="allow-scripts" srcDoc={html} className="preview-frame"/>:<textarea spellCheck="false" value={current.code} onChange={e=>updateCode(e.target.value)} className="code-editor" aria-label="Kod editörü"/>}<div className="editor-foot">JARVIX FORGE / MANUEL KODLAMA · DOSYALAR TARAYICIDA SAKLANIR</div></div></div><div className="notice-panel"><b>AI KOD YARDIMI</b><span>İsteklerini aşağıya yazıp taslak olarak saklayabilirsin. Gerçek AI kod üretimi, bir dil modeli ve güvenli sunucu bağlantısı eklendiğinde etkinleşecek.</span></div><div className="prompt-row"><input value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="JARVIX'e yazdırmak istediğin kodu tarif et..."/><button onClick={()=>{setNotice("İSTEK TASLAĞI HAZIR — AI MODELİ BAĞLANTISI BEKLENİYOR");setPrompt(prompt)}}>İSTEK HAZIRLA ↗</button></div></div>}
      {page==="devices"&&<div className="page-content"><div className="eyebrow">03 / HARDWARE DESIGN</div><h1 className="page-title">Cihaz <em>tasarım masası</em></h1><p className="sub">Önce dijital prototip ve bileşen listesi oluştur.</p><div className="device-tabs">{[["phone","TELEFON"],["computer","BİLGİSAYAR"],["tablet","TABLET"]].map(([id,n])=><button className={device===id?"selected":""} onClick={()=>{setDevice(id);setParts(id==="phone"?["Ekran","Ana kart","Kamera","Batarya","Kasa"]:id==="computer"?["İşlemci","Anakart","RAM","Depolama","Güç kaynağı","Kasa"]:["Dokunmatik ekran","Ana kart","Batarya","Kamera","Kasa"]);}}>{n}</button>)}</div><div className="device-workbench"><div className="device-visual"><div className={"device-shape "+device}><div className="device-screen">JX<br/><small>PROTOTYPE</small></div></div><span>ÖN TASARIM / 3D GÖRÜNÜM SONRAKİ AŞAMA</span></div><div className="parts-panel"><b>BİLEŞENLER</b><p>Eklemek veya çıkarmak için bileşenlere dokun.</p>{["Ekran","Ana kart","Kamera","Batarya","Kasa","İşlemci","RAM","Depolama","Güç kaynağı","Soğutma"].map(p=><button className={parts.includes(p)?"part checked":"part"} onClick={()=>addPart(p)}><span>{parts.includes(p)?"✓":"＋"}</span>{p}</button>)}<div className="parts-count">{parts.length} BİLEŞEN SEÇİLDİ</div></div></div></div>}
      {page==="systems"&&<div className="page-content"><div className="eyebrow">04 / SYSTEM DESIGNER</div><h1 className="page-title">Kendi <em>dijital sistemin</em></h1><p className="sub">Masaüstü, uygulama ekranları ve kontrol panelleri için tasarım alanı.</p><div className="system-preview"><div className="mock-sidebar">JARVIX CORE{["Masaüstü","Uygulamalar","Dosyalar","Ayarlar"].map(x=><span>{x}</span>)}</div><div className="mock-desktop"><div className="mock-widget">SİSTEM DURUMU <b>ONLINE</b></div><div className="mock-core">J</div><div className="mock-taskbar">◉　▣　⌘　⚙</div></div></div><div className="notice-panel"><b>ARAYÜZ TASARIMI</b><span>Bu alan ilk tasarım iskeletidir. Sürükle-bırak pencere editörü, tema sistemi ve dışa aktarma sonraki geliştirme aşamasında eklenecek.</span></div></div>}
      {page==="projects"&&<div className="page-content"><div className="eyebrow">05 / PROJECT VAULT</div><h1 className="page-title">Proje <em>kasası</em></h1><p className="sub">Bu tarayıcıda kaydettiğin projeler.</p>{saved.length===0?<div className="empty-state">HENÜZ KAYITLI PROJE YOK<br/><button className="primary" onClick={()=>setPage("code")}>İLK PROJENİ OLUŞTUR</button></div>:<div className="saved-grid">{saved.map(p=><button className="saved-card" onClick={()=>openProject(p)}><b>{p.name}</b><span>{p.files.length} dosya · {p.updated}</span><em>AÇ ↗</em></button>)}</div>}</div>}
    </section>
  </main>;
}
