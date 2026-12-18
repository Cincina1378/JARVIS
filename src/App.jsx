import React, { useEffect, useRef, useState } from "react";
import ArcReactor from "./components/ArcReactor.jsx";
import NeuralCore from "./components/NeuralCore.jsx";
import { respondTurkish, lookupTdk } from "./turkish-brain.js";

const PANELS = ["chat","camera","gallery","memory","features"];
const TITLES = {chat:"JARVIX SOHBET",camera:"KAMERA",gallery:"GALERİ",memory:"HAFIZA",features:"ÖZELLİK KURUCU"};
const dateText = d => new Intl.DateTimeFormat("tr-TR",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(d);
const timeText = d => new Intl.DateTimeFormat("tr-TR",{hour:"2-digit",minute:"2-digit",second:"2-digit"}).format(d);
const HAND_ROWS = ["QWERTYUIOPĞÜ","ASDFGHJKLŞİ","ZXCVBNMÖÇ"];

function Panel({title,onClose,children,className=""}) {
  return <section className={"floating-panel "+className}>
    <header className="panel-title"><span><i />{title}</span><button onClick={onClose}>×</button></header>
    <div className="panel-content">{children}</div>
  </section>;
}

export default function App(){
  const [now,setNow]=useState(new Date());
  const [messages,setMessages]=useState(()=>{try{return JSON.parse(localStorage.getItem("jarvix-chat")||"[]")}catch{return[]}});
  const [draft,setDraft]=useState("");
  const [sending,setSending]=useState(false);
  const [error,setError]=useState("");
  const [panels,setPanels]=useState(PANELS);
  const [cameraStream,setCameraStream]=useState(null);
  const [cameraFacing,setCameraFacing]=useState("environment");
  const [cameraState,setCameraState]=useState("Kapalı");
  const [photo,setPhoto]=useState(null);
  const [visionSnapshot,setVisionSnapshot]=useState("");
  const [memory,setMemory]=useState(()=>{try{return JSON.parse(localStorage.getItem("jarvix-memory")||"[]")}catch{return[]}});
  const [memoryDraft,setMemoryDraft]=useState("");
  const [features,setFeatures]=useState(()=>{try{return JSON.parse(localStorage.getItem("jarvix-features")||"[]")}catch{return[]}});
  const [featureTrigger,setFeatureTrigger]=useState("");
  const [featureReply,setFeatureReply]=useState("");
  const [featurePanel,setFeaturePanel]=useState("none");
  const [voiceState,setVoiceState]=useState("Hazır");
  const [micActive,setMicActive]=useState(false);
  const [interimTranscript,setInterimTranscript]=useState("");
  const [handControl,setHandControl]=useState(false);
  const [handStatus,setHandStatus]=useState("Kapalı");
  const [handPoint,setHandPoint]=useState(null);
  const draftRef=useRef("");
  const keepListeningRef=useRef(false);
  const videoRef=useRef(null);
  const recognitionRef=useRef(null);
  const transcriptRef=useRef(null);
  const handLandmarkerRef=useRef(null);
  const handFrameRef=useRef(0);
  const handClickRef=useRef(0);
  const voiceSendTimerRef=useRef(null);

  useEffect(()=>{const t=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(t)},[]);
  useEffect(()=>{localStorage.setItem("jarvix-chat",JSON.stringify(messages.slice(-100)))},[messages]);
  useEffect(()=>{localStorage.setItem("jarvix-memory",JSON.stringify(memory))},[memory]);
  useEffect(()=>{localStorage.setItem("jarvix-features",JSON.stringify(features))},[features]);
  useEffect(()=>{if(videoRef.current&&cameraStream)videoRef.current.srcObject=cameraStream},[cameraStream,panels]);
  useEffect(()=>{if(transcriptRef.current)transcriptRef.current.scrollTop=transcriptRef.current.scrollHeight},[messages,sending]);
  useEffect(()=>()=>{keepListeningRef.current=false;window.clearTimeout(voiceSendTimerRef.current);cancelAnimationFrame(handFrameRef.current);handLandmarkerRef.current?.close?.();cameraStream?.getTracks().forEach(t=>t.stop());recognitionRef.current?.stop?.();window.speechSynthesis?.cancel?.()},[cameraStream]);

  function togglePanel(id){setPanels(p=>p.includes(id)?p.filter(x=>x!==id):[...p,id])}
  async function startCamera(facing){
    if(!navigator.mediaDevices?.getUserMedia){setCameraState("Tarayıcı kamera erişimini desteklemiyor");return}
    try{
      setCameraState("İzin isteniyor");
      cameraStream?.getTracks().forEach(t=>t.stop());
      const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing}},audio:false});
      setCameraStream(stream);setCameraFacing(facing);setCameraState("Aktif");
    }catch(e){setCameraState(e.name==="NotAllowedError"?"Kamera izni reddedildi":"Kamera açılamadı")}
  }
  function stopCamera(){cameraStream?.getTracks().forEach(t=>t.stop());setCameraStream(null);setCameraState("Kapalı")}
  function captureVisionFrame(){
    const video=videoRef.current;
    if(!video||video.readyState<2||!video.videoWidth){setCameraState("Önce kamerayı aç");return}
    const width=Math.min(1280,video.videoWidth),height=Math.round(video.videoHeight*width/video.videoWidth);
    const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
    canvas.getContext("2d")?.drawImage(video,0,0,width,height);
    setVisionSnapshot(canvas.toDataURL("image/jpeg",0.82));
  }
  function stopSpeaking(){window.speechSynthesis?.cancel?.();setVoiceState(keepListeningRef.current?"Eller serbest: dinliyorum":"Hazır")}
  function speak(text){
    if(!text||!("speechSynthesis" in window))return;
    window.speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(text);
    utterance.lang="tr-TR";utterance.rate=0.94;utterance.pitch=0.98;utterance.volume=1;
    const voices=window.speechSynthesis.getVoices().filter(v=>v.lang?.toLowerCase().startsWith("tr"));
    const voice=voices.find(v=>/yelda|tolga|google türkçe|turkish/i.test(v.name))||voices[0];
    if(voice)utterance.voice=voice;
    utterance.onstart=()=>setVoiceState("JARVIX konuşuyor");
    utterance.onend=()=>setVoiceState(keepListeningRef.current?"Eller serbest: dinliyorum":"Hazır");
    utterance.onerror=()=>setVoiceState(keepListeningRef.current?"Eller serbest: dinliyorum":"Hazır");
    window.speechSynthesis.speak(utterance);
  }
  function stopVoice(){
    keepListeningRef.current=false;
    recognitionRef.current?.stop?.();
    setMicActive(false);setInterimTranscript("");setVoiceState("Hazır");
  }
  function startVoice(){
    const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SpeechRecognition){setVoiceState("Bu tarayıcı sürekli sesle yazmayı desteklemiyor");return}
    keepListeningRef.current=true;
    const launch=()=>{
      if(!keepListeningRef.current)return;
      const rec=new SpeechRecognition();
      rec.lang="tr-TR";rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=1;
      rec.onstart=()=>{setMicActive(true);setVoiceState("Eller serbest: dinliyorum")};
      rec.onresult=e=>{
        let finalText="";let interimText="";
        for(let i=e.resultIndex;i<e.results.length;i++){
          const part=e.results[i][0]?.transcript||"";
          if(e.results[i].isFinal)finalText+=part;else interimText+=part;
        }
        if(interimText){setInterimTranscript(interimText);if(window.speechSynthesis?.speaking)stopSpeaking();}
        if(finalText.trim()){
          setInterimTranscript("");
          const spoken=finalText.trim();
          if(/^(jarvix\s*)?(sus|dur|konuşmayı kes|sesi kes)[.! ]*$/i.test(spoken)){
            stopSpeaking();
          }else if(/^(jarvix\s*)?(gönder|mesajı gönder|komutu gönder)[.! ]*$/i.test(spoken)){
            window.clearTimeout(voiceSendTimerRef.current);
            const ready=draftRef.current.trim();if(ready)sendText(ready);
          }else{
            const next=(draftRef.current+(draftRef.current&&!/\s$/.test(draftRef.current)?" ":"")+spoken).trimStart();
            draftRef.current=next;setDraft(next);
            window.clearTimeout(voiceSendTimerRef.current);
            voiceSendTimerRef.current=window.setTimeout(()=>{const ready=draftRef.current.trim();if(ready)sendText(ready)},1350);
          }
        }
      };
      rec.onerror=e=>{
        if(e.error==="not-allowed"||e.error==="service-not-allowed"){
          keepListeningRef.current=false;setMicActive(false);setVoiceState("Mikrofon izni gerekli");
        }else if(e.error!=="no-speech")setVoiceState("Ses tanıma: "+e.error);
      };
      rec.onend=()=>{
        if(keepListeningRef.current){setTimeout(()=>{try{launch()}catch{setMicActive(false);setVoiceState("Mikrofon yeniden başlatılamadı")}},250)}
        else{setMicActive(false);setInterimTranscript("");setVoiceState("Hazır")}
      };
      recognitionRef.current=rec;
      try{rec.start()}catch{setMicActive(false);setVoiceState("Mikrofon başlatılamadı")}
    };
    launch();
  }
  async function sendText(raw){
    window.clearTimeout(voiceSendTimerRef.current);
    const text=String(raw||"").trim();
    if(!text||sending)return;
    const userMessage={role:"user",content:text};
    const history=[...messages,userMessage];
    setMessages(history);setDraft("");setSending(true);setError("");
    try{
      const custom=features.find(item=>item.enabled&&text.toLocaleLowerCase("tr-TR").includes(item.trigger.toLocaleLowerCase("tr-TR")));
      const result=custom?{answer:custom.reply,action:custom.panel!=="none"?{type:"open-panel",panel:custom.panel}:undefined}:respondTurkish(text,{now,memory,history});
      let answer=result.answer;
      if(result.action?.type==="remember"){setMemory(m=>[...m,{id:Date.now(),text:result.action.note}]);}
      if(result.action?.type==="stop-speaking")stopSpeaking();
      if(result.action?.type==="camera"){
        togglePanel("camera");
        await startCamera(result.action.facing);
      }else if(result.action?.type==="open-panel"){
        setPanels(p=>p.includes(result.action.panel)?p:[...p,result.action.panel]);
      }else if(result.action?.type==="tdk"){
        try{
          const data=await lookupTdk(result.action.word);
          answer=data.definitions?.length
            ? "'"+data.word+"' — TDK Güncel Türkçe Sözlük:
"+data.definitions.map((d,i)=>(i+1)+". "+d.meaning+(d.kind?" ("+d.kind+")":"")).join("
")+"
Kaynak: Türk Dil Kurumu."
            : "'"+data.word+"' için TDK sözlüğünde madde bulamadım.";
        }catch{answer="TDK sözlüğüne şu anda erişemiyorum. Kelimeyi sozluk.gov.tr adresinde arayabilirsin."}
      }
      setMessages([...history,{role:"assistant",content:answer}]);
      if(result.action?.type!=="stop-speaking")speak(answer);
    }catch(e){setError("Komut işlenemedi: "+e.message)}
    finally{setSending(false);draftRef.current=""}
  }
  function submit(e){e.preventDefault();sendText(draft)}
  function addMemory(){const value=memoryDraft.trim();if(!value)return;setMemory(m=>[...m,{id:Date.now(),text:value}]);setMemoryDraft("")}
  function addFeature(){const trigger=featureTrigger.trim(),reply=featureReply.trim();if(!trigger||!reply)return;setFeatures(items=>[...items,{id:Date.now(),trigger,reply,panel:featurePanel,enabled:true}]);setFeatureTrigger("");setFeatureReply("");setFeaturePanel("none")}
  async function enableHandControl(){if(!cameraStream)await startCamera("user");setHandControl(true);setHandStatus("El modeli yükleniyor")}
  function disableHandControl(){setHandControl(false);setHandStatus("Kapalı");setHandPoint(null);cancelAnimationFrame(handFrameRef.current);handLandmarkerRef.current?.close?.();handLandmarkerRef.current=null}
  function typeHandKey(key){
    if(key==="GÖNDER"){sendText(draftRef.current);return}
    let next=draftRef.current;
    if(key==="⌫")next=Array.from(next).slice(0,-1).join("");
    else if(key==="BOŞLUK")next+=" ";
    else if(key==="TEMİZLE")next="";
    else next+=key;
    draftRef.current=next;setDraft(next);
  }
  useEffect(()=>{
    if(!handControl||!cameraStream)return;
    let stopped=false,lastVideoTime=-1,tracker=null;
    (async()=>{
      try{
        const {FilesetResolver,HandLandmarker}=await import(/* @vite-ignore */ "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs");
        const vision=await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
        const modelOptions={baseOptions:{modelAssetPath:"https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"},runningMode:"VIDEO",numHands:1,minHandDetectionConfidence:.55,minTrackingConfidence:.5};
        try{tracker=await HandLandmarker.createFromOptions(vision,{...modelOptions,baseOptions:{...modelOptions.baseOptions,delegate:"GPU"}})}catch{tracker=await HandLandmarker.createFromOptions(vision,{...modelOptions,baseOptions:{...modelOptions.baseOptions,delegate:"CPU"}})}
        if(stopped){tracker.close();return}
        handLandmarkerRef.current=tracker;setHandStatus("El takibi aktif");
        const loop=()=>{
          if(stopped)return;
          const video=videoRef.current;
          if(video&&video.readyState>=2&&video.currentTime!==lastVideoTime){
            lastVideoTime=video.currentTime;
            const result=tracker.detectForVideo(video,performance.now()),hand=result.landmarks?.[0];
            if(hand){
              const tip=hand[8],thumb=hand[4],x=1-tip.x,y=tip.y;
              setHandPoint({x,y});
              if(Math.hypot(tip.x-thumb.x,tip.y-thumb.y)<.055&&Date.now()-handClickRef.current>650){
                const target=document.elementFromPoint(window.innerWidth*x,window.innerHeight*y)?.closest("[data-hand-key],button,input,[role="+"button"+"]");
                if(target&&!target.disabled){handClickRef.current=Date.now();target.click();if(target.matches("input"))target.focus()}
              }
            }else setHandPoint(null);
          }
          handFrameRef.current=requestAnimationFrame(loop);
        };loop();
      }catch(err){setHandStatus("El takibi açılamadı: "+(err?.message||"bağlantı/model hatası"))}
    })();
    return()=>{stopped=true;cancelAnimationFrame(handFrameRef.current);tracker?.close?.();handLandmarkerRef.current=null};
  },[handControl,cameraStream]);

  return <main className="jarvix">
    <div className="scanlines" aria-hidden="true"/>
    <header className="topbar">
      <div className="brand"><span className="brand-mark">JX</span><span><strong>JARVIX</strong><small>PERSONAL INTELLIGENCE SYSTEM</small></span></div>
      <div className="top-meta"><span className="live-dot"/><span>YEREL TÜRKÇE ZEKA</span><span className="top-divider"/><span>{dateText(now)}</span><strong className="clock">{timeText(now)}</strong></div>
    </header>
    <nav className="module-bar">{Object.entries(TITLES).map(([id,title])=><button key={id} className={panels.includes(id)?"active":""} onClick={()=>togglePanel(id)}>{title}</button>)}</nav>
    <section className="hero">
      <aside className="side-info left-info">
        <div className="section-kicker">SYSTEM MONITOR</div>
        <div className="readout"><span>DİL MOTORU</span><b className="ok">ÇALIŞIYOR</b></div>
        <div className="readout"><span>YEREL ZEKA</span><b className="ok">AKTİF</b></div>
        <div className="readout"><span>KAMERA</span><b className={cameraStream?"ok":"muted"}>{cameraState.toUpperCase()}</b></div>
        <div className="side-line"/>
        <div className="section-kicker">KOMUTLAR</div><p>Yazarak veya mikrofonla konuş. Kameraya “ön kameraya geç” ya da “arka kameraya geç” diyebilirsin.</p>
      </aside>
      <div className="core-stage">
        <div className="core-label top-label">JARVIX / TURKISH CORE</div><div className="core-orbit orbit-a"/><div className="core-orbit orbit-b"/>
        <div className="reactor-wrap"><NeuralCore state={sending?"thinking":micActive?"listening":voiceState==="JARVIX konuşuyor"?"speaking":"idle"}/></div>
        <div className="core-label bottom-label"><span className="pulse-dot"/>LOCAL TURKISH INTELLIGENCE</div>
      </div>
      <aside className="side-info right-info">
        <div className="section-kicker">SYSTEM STATUS</div><div className="model-state">YEREL ZEKA MOTORU</div>
        <p>Konuşma; yerel Türkçe niyet analizi, kelime kuralları, komutlar, hafıza ve TDK aramasıyla yürütülür. Bulut modeli kullanılmaz.</p>
        <div className="side-line"/><div className="section-kicker">SESSION</div>
        <div className="readout"><span>HAFIZA KAYDI</span><b>{memory.length}</b></div><div className="readout"><span>AÇIK PENCERE</span><b>{panels.length}</b></div>
      </aside>
    </section>
    <section className="mobile-tool-dock" aria-label="Hızlı JARVIX araçları"><button onClick={()=>togglePanel("chat")}>SOHBET</button><button onClick={()=>togglePanel("camera")}>GÖRSEL MODU</button><button onClick={()=>togglePanel("memory")}>HAFIZA</button><button onClick={()=>togglePanel("features")}>ÖZELLİK KUR</button></section>
    <section className="module-dock"><span>AÇIK PENCERELER</span><div>{panels.map(id=><button key={id} onClick={()=>togglePanel(id)}>{TITLES[id]} <b>×</b></button>)}</div></section>
    <section className="workspace">
      {panels.includes("chat")&&<Panel title={TITLES.chat} onClose={()=>togglePanel("chat")} className="chat-window">
        <div className="chat-transcript" ref={transcriptRef} aria-live="polite">
          {messages.length===0&&<p className="chat-empty">Merhaba. Ben JARVIX. Bana yazabilir veya aşağıdaki mikrofonla konuşabilirsin.</p>}
          {messages.map((m,i)=><div className={"chat-message "+m.role} key={i}><b>{m.role==="user"?"SEN":"JARVIX"}</b><p>{m.content}</p></div>)}
          {sending&&<div className="chat-message assistant"><b>JARVIX</b><p>Komutunu işliyorum…</p></div>}
        </div>
        {error&&<p className="chat-error">{error}</p>}
        <p className="panel-note">Çalışma şekli: çevrim dışı Türkçe kural/komut motoru. Kelime anlamları için TDK sözlüğüne tekil arama yapılır. {interimTranscript&&<span className="live-transcript"> Şu an algılanıyor: {interimTranscript}</span>}</p>
      </Panel>}
      {panels.includes("camera")&&<Panel title={TITLES.camera} onClose={()=>togglePanel("camera")}>
        <div className="hand-video-stage">
          <video ref={videoRef} className="camera-preview" autoPlay playsInline muted/>
          {handControl&&<div className="hand-keyboard" aria-label="El hareketiyle yazma klavyesi">
            {HAND_ROWS.map((row,i)=><div className="hand-key-row" key={i}>{Array.from(row).map(key=><button type="button" data-hand-key="true" key={key} onClick={()=>typeHandKey(key)}>{key}</button>)}</div>)}
            <div className="hand-key-row hand-special">{["⌫","BOŞLUK","TEMİZLE","GÖNDER"].map(key=><button type="button" data-hand-key="true" key={key} onClick={()=>typeHandKey(key)}>{key}</button>)}</div>
          </div>}
          {handControl&&handPoint&&<div className="hand-cursor" style={{left:(handPoint.x*100)+"%",top:(handPoint.y*100)+"%"}}/>}
        </div>
        <div className="panel-actions">
          <button onClick={captureVisionFrame} disabled={!cameraStream}>GÖRÜNTÜYÜ YAKALA</button>
          <button onClick={handControl?disableHandControl:enableHandControl}>{handControl?"EL KONTROLÜNÜ KAPAT":"EL KONTROLÜNÜ AÇ"}</button>
          <button onClick={()=>startCamera("user")} disabled={!!cameraStream&&cameraFacing==="user"}>ÖN KAMERA</button>
          <button onClick={()=>startCamera("environment")} disabled={!!cameraStream&&cameraFacing==="environment"}>ARKA KAMERA</button>
          <button onClick={stopCamera} disabled={!cameraStream}>KAPAT</button>
        </div>
        {visionSnapshot&&<div className="vision-snapshot"><img src={visionSnapshot} alt="JARVIX kamera anlık görüntüsü"/><div><span>ANLIK GÖRÜNTÜ · YALNIZCA BU CİHAZDA</span><button onClick={()=>setVisionSnapshot("")}>GÖRÜNTÜYÜ KALDIR</button></div></div>}
        <p className="panel-note">Durum: {cameraState}. El kontrolü: {handStatus}. Görüntü yakalama tarayıcıda yapılır; görüntü otomatik olarak sunucuya gönderilmez ve yapay zekâ tarafından henüz analiz edilmez.</p>
      </Panel>}
      {panels.includes("gallery")&&<Panel title={TITLES.gallery} onClose={()=>togglePanel("gallery")}>
        <label className="file-picker">FOTOĞRAF / VİDEO SEÇ<input type="file" accept="image/*,video/*" onChange={e=>{const f=e.target.files?.[0];if(f)setPhoto({name:f.name,url:URL.createObjectURL(f),type:f.type})}}/></label>
        {photo&&<div className="media-preview">{photo.type.startsWith("video/")?<video src={photo.url} controls/>:<img src={photo.url} alt="Seçilen medya"/>}<p>{photo.name}</p><button onClick={()=>{URL.revokeObjectURL(photo.url);setPhoto(null)}}>PENCEREYİ KAPAT</button></div>}
      </Panel>}
      {panels.includes("features")&&<Panel title={TITLES.features} onClose={()=>togglePanel("features")} className="feature-window">
        <p className="panel-note">Kendi komut tetikleyicilerini oluştur. JARVIX tetikleyici cümleyi duyduğunda yanıt verir ve istersen ilgili pencereyi açar. Bu güvenli sürüm, rastgele kod çalıştırmaz.</p>
        <div className="feature-builder"><label>TETİKLEYİCİ KOMUT<input value={featureTrigger} onChange={e=>setFeatureTrigger(e.target.value)} placeholder="Örn. kontrol merkezini aç"/></label><label>JARVIX YANITI<textarea value={featureReply} onChange={e=>setFeatureReply(e.target.value)} placeholder="JARVIX bu komutta ne söylesin?"/></label><label>AÇILACAK MODÜL<select value={featurePanel} onChange={e=>setFeaturePanel(e.target.value)}><option value="none">Sadece yanıt ver</option>{PANELS.filter(id=>id!=="features").map(id=><option key={id} value={id}>{TITLES[id]}</option>)}</select></label><button onClick={addFeature} disabled={!featureTrigger.trim()||!featureReply.trim()}>ÖZELLİĞİ KAYDET</button></div>
        <div className="feature-list">{features.map(item=><article key={item.id}><div><strong>{item.trigger}</strong><p>{item.reply}</p><small>{item.panel==="none"?"Yalnızca yanıt":TITLES[item.panel]||item.panel}</small></div><div className="feature-actions"><button onClick={()=>setFeatures(items=>items.map(x=>x.id===item.id?{...x,enabled:!x.enabled}:x))}>{item.enabled?"AKTİF":"KAPALI"}</button><button onClick={()=>setFeatures(items=>items.filter(x=>x.id!==item.id))}>SİL</button></div></article>)}</div>
      </Panel>}
      {panels.includes("memory")&&<Panel title={TITLES.memory} onClose={()=>togglePanel("memory")}>
        <p className="panel-note">Bu cihazdaki yerel hafıza notları.</p>
        <div className="memory-add"><input value={memoryDraft} onChange={e=>setMemoryDraft(e.target.value)} placeholder="Hatırlanacak not..."/><button onClick={addMemory}>EKLE</button></div>
        <div className="memory-list">{memory.map(item=><div key={item.id}><span>{item.text}</span><button onClick={()=>setMemory(m=>m.filter(x=>x.id!==item.id))}>×</button></div>)}</div>
        <button className="danger-button" onClick={()=>setMemory([])}>TÜM NOTLARI SİL</button>
      </Panel>}
    </section>
    <form className="bottom-controls" onSubmit={submit}>
      <button type="button" className={micActive?"mic-active":"mic-button"} onClick={()=>micActive?stopVoice():startVoice()}>{micActive?"DİNLEMEYİ DURDUR":"CANLI KONUŞ"}</button>
      <button type="button" className="stop-speech-button" onClick={stopSpeaking}>SUSTUR</button>
      <input value={draft} onChange={e=>{draftRef.current=e.target.value;setDraft(e.target.value)}} placeholder={micActive?(interimTranscript||"Dinliyorum… konuşmaya devam et"):"JARVIX, ne yapmak istersin?"} aria-label="JARVIX komutu" maxLength={4000}/>
      <button type="submit" disabled={sending||!draft.trim()}>{sending?"İŞLENİYOR":"GÖNDER"}</button>
    </form>
    <section className="data-section"><div className="data-heading"><div><div className="section-kicker">LIVE SYSTEM DATA</div><h1>Çekirdek Bilgileri</h1></div><span className="data-caption">YEREL TÜRKÇE ZEKA</span></div><div className="data-grid">
      <article className="data-panel"><span className="panel-index">01 / LANGUAGE</span><h2>Türkçe motor</h2><strong className="ok">AKTİF</strong><p>Kelime ve komut kuralları</p></article>
      <article className="data-panel"><span className="panel-index">02 / AI MODEL</span><h2>Yerel dil zekâsı</h2><strong className="ok">AKTİF</strong><p>Kelime ve niyet analizi; çevrim dışı kurallar.</p></article>
      <article className="data-panel"><span className="panel-index">03 / CAMERA</span><h2>Kamera</h2><strong className={cameraStream?"ok":"muted"}>{cameraState.toUpperCase()}</strong><p>Ön / arka kamera seçimi</p></article>
      <article className="data-panel"><span className="panel-index">04 / VOICE</span><h2>Ses durumu</h2><strong>{voiceState.toUpperCase()}</strong><p>Tarayıcı Türkçe konuşma sesi</p></article>
    </div></section>
    <footer className="footer"><span>JARVIX TURKISH CORE / RULE ENGINE</span><span>3D HUD COMPONENT: DEVYUV / JARVIS · MIT</span></footer>
  </main>;
}
