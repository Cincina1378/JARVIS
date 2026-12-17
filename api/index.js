// JARVIX local-rule API. No LLM, no external model inference.
function json(res,status,body){
  res.setHeader("Content-Type","application/json; charset=utf-8");
  res.setHeader("Cache-Control","no-store");
  res.setHeader("X-Content-Type-Options","nosniff");
  return res.status(status).json(body);
}
export default async function handler(req,res){
  if(req.method!=="GET"){
    res.setHeader("Allow","GET");
    return json(res,405,{error:"Yalnızca GET destekleniyor."});
  }
  if(req.query?.action==="health"){
    return json(res,200,{ok:true,service:"JARVIX Turkish Rule Engine",version:"1.0.0",provider:"local_rules",inference_configured:true,model:"none",voice_provider:"browser_speech"});
  }
  if(req.query?.action==="tdk"){
    const word=String(req.query?.word||"").trim().slice(0,80);
    if(!word||!/^[\\p{L}\\p{M}\\s'-]+$/u.test(word)) return json(res,400,{error:"Geçerli bir Türkçe kelime gir."});
    try{
      const upstream=await fetch("https://sozluk.gov.tr/gts?ara="+encodeURIComponent(word),{headers:{"Accept":"application/json","User-Agent":"JARVIX/1.0 dictionary lookup"}});
      if(!upstream.ok) return json(res,502,{error:"TDK sözlüğü yanıt vermedi."});
      const data=await upstream.json();
      const entries=Array.isArray(data)?data:[];
      const definitions=entries.flatMap(entry=>(entry.anlamlarListe||[]).map(item=>({meaning:item.anlam,kind:item.ozelliklerListe?.map(x=>x.tur).filter(Boolean).join(", ")||""}))).filter(x=>x.meaning).slice(0,8);
      return json(res,200,{word,definitions,source:"Türk Dil Kurumu Güncel Türkçe Sözlük",sourceUrl:"https://sozluk.gov.tr/?aranan="+encodeURIComponent(word)});
    }catch{return json(res,502,{error:"TDK sözlüğüne şu anda ulaşılamıyor."});}
  }
  return json(res,200,{ok:true,service:"JARVIX",provider:"local_rules"});
}
