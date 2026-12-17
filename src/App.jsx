import React, { useEffect, useRef, useState } from "react";
import ArcReactor from "./components/ArcReactor.jsx";\nimport { analyzeTurkishText, buildSentenceFromWords, createTurkishSystemHint } from "./turkish-core.js";

const INITIAL_PANELS = ["chat", "camera", "gallery", "memory", "voice", "language"];
const TITLES = { chat:"JARVIX AI", camera:"CAMERA INPUT", gallery:"PHOTO / FILE WINDOW", memory:"PERSONAL MEMORY", voice:"VOICE CONTROL", language:"TURKISH CORE" };

function formatDate(date) {
  return new Intl.DateTimeFormat("tr-TR",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(date);
}
function formatTime(date) {
  return new Intl.DateTimeFormat("tr-TR",{hour:"2-digit",minute:"2-digit",second:"2-digit"}).format(date);
}

function FloatingPanel({ id, title, children, onClose, className="" }) {
  const [position,setPosition]=useState({x:0,y:0});
  const drag=useRef(null);
  function startDrag(e) {
    if (e.target.closest("button,input,textarea,video,label,select")) return;
    drag.current={x:e.clientX-position.x,y:e.clientY-position.y};
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }
  function moveDrag(e) {
    if (!drag.current) return;
    setPosition({x:Math.max(-window.innerWidth/2,Math.min(window.innerWidth/2,e.clientX-drag.current.x)),y:Math.max(-window.innerHeight/2,Math.min(window.innerHeight/2,e.clientY-drag.current.y))});
  }
  return <section className={`floating-panel ${className}`} style={{"--dx":position.x+"px","--dy":position.y+"px"}} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}>
    <header className="panel-title"><span><i />{title}</span><button onClick={onClose} aria-label={title+" kapat"}>×</button></header>
    <div className="panel-content">{children}</div>
  </section>;
}

export default function App() {
  const gestureRef=useRef({pinchDistance:null,rotateImpulse:0,tilt:0});
  const statusRef=useRef("idle");
  const videoRef=useRef(null);
  const recognitionRef=useRef(null);
  const [now,setNow]=useState(new Date());
  const [health,setHealth]=useState({state:"checking",model:"unknown"});
  const [messages,setMessages]=useState(()=>{try{return JSON.parse(localStorage.getItem("jarvix-chat")||"[]")}catch{return[]}});
  const [draft,setDraft]=useState("");
  const [sending,setSending]=useState(false);
  const [chatError,setChatError]=useState("");
  const [panels,setPanels]=useState(INITIAL_PANELS);
  const [cameraState,setCameraState]=useState("Kapalı");
  const [cameraStream,setCameraStream]=useState(null);
  const [photo,setPhoto]=useState(null);
  const [voiceState,setVoiceState]=useState("Hazır değil");
  const [memory,setMemory]=useState(()=>{try{return JSON.parse(localStorage.getItem("jarvix-memory")||"[]")}catch{return[]}});
  const [memoryDraft,setMemoryDraft]=useState("");\n  const [languageDraft,setLanguageDraft]=useState("hava bugün güzel");\n  const [languageOutput,setLanguageOutput]=useState("Bugün hava çok güzel.");\n  const [languageAnalysis,setLanguageAnalysis]=useState(()=>analyzeTurkishText("hava bugün güzel"));

  useEffect(()=>{
    const timer=window.setInterval(()=>setNow(new Date()),1000);
    const check=()=>fetch("/api?action=health",{cache:"no-store"}).then(r=>r.json()).then(d=>setHealth({state:d.ok?"online":"offline",model:d.model||"unknown"})).catch(()=>setHealth({state:"offline",model:"unknown"}));
    check();
    return ()=>window.clearInterval(timer);
  },[]);
  useEffect(()=>{try{localStorage.setItem("jarvix-memory",JSON.stringify(memory))}catch{}},[memory]);
  useEffect(()=>{try{localStorage.setItem("jarvix-chat",JSON.stringify(messages.slice(-100)))}catch{}},[messages]);
  useEffect(()=>()=>{cameraStream?.getTracks().forEach(t=>t.stop());recognitionRef.current?.stop?.()},[cameraStream]);

  function togglePanel(id){setPanels(p=>p.includes(id)?p.filter(x=>x!==id):[...p,id])}
  async function startCamera(){
    if(!navigator.mediaDevices?.getUserMedia){setCameraState("Bu tarayıcı kamera erişimini desteklemiyor");return}
    try{
      setCameraState("İzin isteniyor");
      const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"},audio:false});
      setCameraStream(stream);
      if(videoRef.current)videoRef.current.srcObject=stream;
      setCameraState("Aktif");
    }catch(e){setCameraState(e.name==="NotAllowedError"?"Kamera izni reddedildi":"Kamera açılamadı")}
  }
  function stopCamera(){cameraStream?.getTracks().forEach(t=>t.stop());setCameraStream(null);setCameraState("Kapalı")}
  useEffect(()=>{if(videoRef.current&&cameraStream)videoRef.current.srcObject=cameraStream},[cameraStream,panels]);
  function startVoice(){
    const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SpeechRecognition){setVoiceState("Bu tarayıcıda konuşma tanıma desteklenmiyor");return}
    const recognition=new SpeechRecognition();
    recognition.lang="tr-TR";recognition.continuous=false;recognition.interimResults=false;
    recognition.onstart=()=>setVoiceState("Dinliyor");
    recognition.onresult=e=>{const phrase=e.results?.[0]?.[0]?.transcript||"";setDraft(phrase);setVoiceState("Algılandı: "+phrase)};
    recognition.onerror=e=>setVoiceState("Ses hatası: "+e.error);
    recognition.onend=()=>{if(voiceState==="Dinliyor")setVoiceState("Hazır")};
    recognitionRef.current=recognition;recognition.start();
  }
  async function speak(text){
    if(!text)return;
    try{
      const response=await fetch("/api",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"speech",text})});
      if(response.ok){const blob=await response.blob();const url=URL.createObjectURL(blob);const audio=new Audio(url);audio.onended=()=>URL.revokeObjectURL(url);await audio.play();setVoiceState("ElevenLabs ses motoru aktif");return;}
    }catch{}
    if(!("speechSynthesis" in window)){setVoiceState("Sesli yanıt desteklenmiyor");return;}
    window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="tr-TR";u.rate=1.12;window.speechSynthesis.speak(u);
  }
  function composeTurkish(){const result=buildSentenceFromWords(languageDraft);setLanguageOutput(result);setLanguageAnalysis(analyzeTurkishText(languageDraft));}
  async function sendMessage(event){
    event.preventDefault();const text=draft.trim();if(!text||sending)return;
    const next=[...messages,{role:"user",content:text}];setMessages(next);setDraft("");setSending(true);setChatError("");statusRef.current="thinking";
    try{
      const response=await fetch("/api",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:[{role:"system",content:"Sen JARVIX'sin. Türkçe konuş. Açık, doğru ve güvenli yanıt ver. Yapmadığın işlemleri yapmış gibi gösterme. "+createTurkishSystemHint(text)},...next]})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Model isteği başarısız.");
      setMessages([...next,{role:"assistant",content:data.answer}]);statusRef.current="speaking";speak(data.answer);
    }catch(error){setChatError(error.message||"Model sunucusuna bağlanılamadı.");statusRef.current="idle"}
    finally{setSending(false);if(statusRef.current==="speaking")window.setTimeout(()=>statusRef.current="idle",1500)}
  }
  function addMemory(){const value=memoryDraft.trim();if(!value)return;setMemory(m=>[...m,{id:Date.now(),text:value,created:new Date().toISOString()}]);setMemoryDraft("")}
  function removeMemory(id){setMemory(m=>m.filter(x=>x.id!==id))}
  const apiLabel=health.state==="online"?"ÇEVRİM İÇİ":health.state==="checking"?"KONTROL EDİLİYOR":"BAĞLANTI YOK";
  const modelLabel=health.model==="not_configured"?"MODEL BAĞLI DEĞİL":String(health.model).toUpperCase();

  return <main className="jarvix">
    <div className="scanlines" aria-hidden="true"/>
    <header className="topbar">
      <div className="brand"><span className="brand-mark">JX</span><span><strong>JARVIX</strong><small>PERSONAL INTELLIGENCE SYSTEM</small></span></div>
      <div className="top-meta"><span className="live-dot"/><span>CONTROL LAYER</span><span className="top-divider"/><span>{formatDate(now)}</span><strong className="clock">{formatTime(now)}</strong></div>
    </header>
    <nav className="module-bar" aria-label="JARVIX modülleri">
      {Object.entries(TITLES).map(([id,title])=><button key={id} className={panels.includes(id)?"active":""} onClick={()=>togglePanel(id)}>{title}</button>)}
    </nav>
    <section className="hero">
      <aside className="side-info left-info">
        <div className="section-kicker">SYSTEM MONITOR</div>
        <div className="readout"><span>API LINK</span><b className={health.state==="online"?"ok":"warn"}>{apiLabel}</b></div>
        <div className="readout"><span>AI MODEL</span><b className="warn">{modelLabel}</b></div>
        <div className="readout"><span>CAMERA</span><b className={cameraStream?"ok":"muted"}>{cameraState.toUpperCase()}</b></div>
        <div className="side-line"/>
        <div className="section-kicker">TOUCH CONTROL</div><p>Merkezi çekirdeği sürükleyerek döndür; yakınlaştırmak için iki parmağını kullan.</p>
      </aside>
      <div className="core-stage">
        <div className="core-label top-label">JARVIX / CENTRAL CORE</div><div className="core-orbit orbit-a"/><div className="core-orbit orbit-b"/>
        <div className="reactor-wrap"><ArcReactor gestureRef={gestureRef} statusRef={statusRef}/></div>
        <div className="core-label bottom-label"><span className="pulse-dot"/>SYSTEM STANDBY</div>
      </div>
      <aside className="side-info right-info">
        <div className="section-kicker">SYSTEM STATUS</div><div className="model-state">{modelLabel}</div>
        <p>Model bağlantısı sunucu ortam değişkenleriyle yapılandırılır. Anahtarlar tarayıcıya gönderilmez.</p>
        <div className="side-line"/><div className="section-kicker">SESSION</div>
        <div className="readout"><span>MEMORY ITEMS</span><b>{memory.length}</b></div><div className="readout"><span>OPEN MODULES</span><b>{panels.length}</b></div>
      </aside>
    </section>
    <section className="module-dock"><span>ACTIVE MODULE WINDOWS</span><div>{panels.map(id=><button key={id} onClick={()=>togglePanel(id)}>{TITLES[id]} <b>×</b></button>)}</div></section>
    <section className="workspace">
      {panels.includes("chat")&&<FloatingPanel id="chat" title={TITLES.chat} onClose={()=>togglePanel("chat")} className="chat-window">
        <div className="chat-transcript" aria-live="polite">{messages.length===0&&<p className="chat-empty">JARVIX hazır. Model sunucusu bağlandığında sohbet burada çalışır.</p>}{messages.map((m,i)=><div className={"chat-message "+m.role} key={i}><b>{m.role==="user"?"SEN":"JARVIX"}</b><p>{m.content}</p></div>)}{sending&&<div className="chat-message assistant"><b>JARVIX</b><p>Yanıt hazırlanıyor…</p></div>}</div>
        {chatError&&<p className="chat-error">{chatError}</p>}<form className="chat-form" onSubmit={sendMessage}><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder="JARVIX'e komut yaz..." aria-label="Mesaj" maxLength={4000}/><button disabled={sending||!draft.trim()}>{sending?"BEKLE":"GÖNDER"}</button></form>
      </FloatingPanel>}
      {panels.includes("camera")&&<FloatingPanel id="camera" title={TITLES.camera} onClose={()=>togglePanel("camera")}><video ref={videoRef} className="camera-preview" autoPlay playsInline muted/><div className="panel-actions"><button onClick={startCamera} disabled={!!cameraStream}>KAMERAYI AÇ</button><button onClick={stopCamera} disabled={!cameraStream}>KAPAT</button></div><p className="panel-note">Durum: {cameraState}. Kamera yalnızca sen açtığında ve izin verdiğinde çalışır.</p></FloatingPanel>}
      {panels.includes("gallery")&&<FloatingPanel id="gallery" title={TITLES.gallery} onClose={()=>togglePanel("gallery")}><label className="file-picker">FOTOĞRAF / VİDEO SEÇ<input type="file" accept="image/*,video/*" onChange={e=>{const f=e.target.files?.[0];if(f)setPhoto({name:f.name,url:URL.createObjectURL(f),type:f.type})}}/></label>{photo&&<div className="media-preview">{photo.type.startsWith("video/")?<video src={photo.url} controls/>:<img src={photo.url} alt="Seçilen medya"/>}<p>{photo.name}</p><button onClick={()=>{URL.revokeObjectURL(photo.url);setPhoto(null)}}>PENCEREYİ KAPAT</button></div>}<p className="panel-note">Seçilen dosya bu oturumda görüntülenir; henüz yapay zekâ görsel analizi bağlı değildir.</p></FloatingPanel>}
      {panels.includes("memory")&&<FloatingPanel id="memory" title={TITLES.memory} onClose={()=>togglePanel("memory")}><p className="panel-note">Bu tarayıcıda yerel olarak saklanan notlar. Buraya eklediğin bilgileri görüntüleyebilir ve silebilirsin.</p><div className="memory-add"><input value={memoryDraft} onChange={e=>setMemoryDraft(e.target.value)} placeholder="Hatırlanacak not..."/><button onClick={addMemory}>EKLE</button></div><div className="memory-list">{memory.map(item=><div key={item.id}><span>{item.text}</span><button onClick={()=>removeMemory(item.id)} aria-label="Notu sil">×</button></div>)}</div><button className="danger-button" onClick={()=>setMemory([])}>TÜM YEREL NOTLARI SİL</button></FloatingPanel>}
      {panels.includes("language")&&<FloatingPanel id="language" title={TITLES.language} onClose={()=>togglePanel("language")}><p className="panel-note">Yerel Türkçe kelime veritabanı. Kelimeleri türlerine ayırır ve temel kalıplarla cümle kurar.</p><div className="memory-add"><input value={languageDraft} onChange={e=>setLanguageDraft(e.target.value)} placeholder="Örn. hava bugün güzel"/><button onClick={composeTurkish}>CÜMLE KUR</button></div><div className="chat-message assistant"><b>JARVIX TURKISH CORE</b><p>{languageOutput}</p></div><div className="memory-list">{languageAnalysis.map((item,i)=><div key={i}><span>{item.word}</span><b>{item.category}</b></div>)}</div><p className="panel-note">Başlangıç sözlüğüdür; kapsamlı dilbilgisi ve serbest cümle üretimi modelle birlikte çalışır.</p></FloatingPanel>}
      {panels.includes("voice")&&<FloatingPanel id="voice" title={TITLES.voice} onClose={()=>togglePanel("voice")}><div className="voice-status">{voiceState}</div><div className="panel-actions"><button onClick={startVoice}>KONUŞARAK YAZ</button><button onClick={()=>recognitionRef.current?.stop?.()}>DİNLEMEYİ DURDUR</button></div><p className="panel-note">Tarayıcı destekliyorsa Türkçe konuşmayı metne çevirir. Sürekli arka plan dinlemesi yapmaz.</p></FloatingPanel>}
    </section>
    <section className="data-section"><div className="data-heading"><div><div className="section-kicker">LIVE SYSTEM DATA</div><h1>Çekirdek Bilgileri</h1></div><span className="data-caption">GERÇEK DURUM / TARAYICI OTURUMU</span></div><div className="data-grid">
      <article className="data-panel"><span className="panel-index">01 / CONNECTION</span><h2>Sunucu bağlantısı</h2><strong className={health.state==="online"?"ok":"warn"}>{apiLabel}</strong><p>JARVIX sağlık uç noktası</p></article>
      <article className="data-panel"><span className="panel-index">02 / AI ENGINE</span><h2>Yapay zekâ motoru</h2><strong className="warn">{modelLabel}</strong><p>Model sunucusu henüz yapılandırılmamış olabilir.</p></article>
      <article className="data-panel"><span className="panel-index">03 / DEVICE</span><h2>Kamera</h2><strong className={cameraStream?"ok":"muted"}>{cameraState.toUpperCase()}</strong><p>İzin yalnızca kullanıcı etkileşimiyle istenir.</p></article>
      <article className="data-panel"><span className="panel-index">04 / SESSION</span><h2>Oturum saati</h2><strong>{formatTime(now)}</strong><p>{formatDate(now)}</p></article>
    </div></section>
    <footer className="footer"><span>JARVIX CONTROL SYSTEM</span><span>3D HUD COMPONENT: DEVYUV / JARVIS · MIT</span></footer>
  </main>;
}
