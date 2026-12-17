// JARVIX TURKISH BRAIN — deterministic, offline-first Turkish conversation engine.
// It does not call an LLM or any generative AI model.
const normalize = (s) => String(s||"").toLocaleLowerCase("tr-TR").replace(/[’']/g,"").replace(/[^\\p{L}\\p{N}\\s]/gu," ").replace(/\\s+/g," ").trim();
const includesAny = (s, list) => list.some(x => s.includes(x));
const cap = s => s ? s[0].toLocaleUpperCase("tr-TR")+s.slice(1) : s;

export function detectCameraCommand(input) {
  const s=normalize(input);
  if(includesAny(s,["ön kameraya geç","on kameraya gec","ön kamerayı aç","on kamerayi ac","kendime bak","selfie kamerasi","selfie kamerası"])) return "user";
  if(includesAny(s,["arka kameraya geç","arka kameraya gec","arka kamerayı aç","arka kamerayi ac","arkayı göster","arkayi goster"])) return "environment";
  return null;
}

export function respondTurkish(input, context={}) {
  const s=normalize(input);
  const name=context.name || "efendim";
  const time=context.now || new Date();
  if(!s) return {answer:"Seni dinliyorum. Ne yapmak istersin?"};
  const camera=detectCameraCommand(input);
  if(camera) return {answer:camera==="user"?"Ön kameraya geçiyorum.":"Arka kameraya geçiyorum.",action:{type:"camera",facing:camera}};
  if(includesAny(s,["merhaba","selam","günaydın","iyi akşamlar","iyi geceler"])) {
    const greeting=s.includes("günaydın")?"Günaydın":s.includes("iyi akşamlar")?"İyi akşamlar":s.includes("iyi geceler")?"İyi geceler":"Merhaba";
    return {answer:greeting+"! Buradayım. Bugün ne yapıyoruz?"};
  }
  if(includesAny(s,["nasılsın","nasilsin","ne haber","keyfin nasıl","keyfin nasil"])) return {answer:"Çalışıyorum ve seni dinliyorum. Senin için ne yapabilirim?"};
  if(includesAny(s,["adın ne","adin ne","ismin ne","kimsin","sen kimsin"])) return {answer:"Ben JARVIX. Bu sistemde harici bir yapay zekâ modeli kullanmıyorum; Türkçe kurallar, kelime bilgisi ve komut motoruyla çalışıyorum."};
  if(includesAny(s,["saat kaç","saat kac","şu an saat","su an saat"])) return {answer:"Şu an saat "+new Intl.DateTimeFormat("tr-TR",{hour:"2-digit",minute:"2-digit"}).format(time)+"."};
  if(includesAny(s,["bugün günlerden ne","bugun gunlerden ne","bugünün tarihi","bugunun tarihi","tarih ne"])) return {answer:"Bugünün tarihi "+new Intl.DateTimeFormat("tr-TR",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(time)+"."};
  if(includesAny(s,["teşekkür","tesekkur","sağ ol","sag ol"])) return {answer:"Rica ederim. Başka bir konuda yardımcı olayım mı?"};
  if(includesAny(s,["hava nasıl","hava nasil","hava durumu"])) return {answer:"Hava durumunu şu anda canlı bir kaynaktan alamıyorum. Yanlış bilgi vermek istemem."};
  if(includesAny(s,["yardım","yardim","neler yapabilirsin","ne yapabiliyorsun"])) return {answer:"Benimle yazarak veya mikrofon düğmesiyle konuşabilirsin. Kamerayı açıp 'ön kameraya geç' ya da 'arka kameraya geç' diyebilirsin. Saat ve tarihi söyleyebilir, Türkçe kelimeleri açıklamak için TDK sözlüğünde arama yapabilirim."};
  if(includesAny(s,["kamera","kamerayı aç","kamerayi ac"])) return {answer:"Kamera penceresini açıp izin vermen gerekiyor. Ardından ön veya arka kameraya geçmemi söyleyebilirsin.",action:{type:"open-panel",panel:"camera"}};
  if(includesAny(s,["hafızana kaydet","hafizana kaydet","bunu hatırla","bunu hatirla"])) {
    const note=input.replace(/.*?(hafızana kaydet|hafizana kaydet|bunu hatırla|bunu hatirla)/i,"").trim();
    return {answer:note?"Bu bilgiyi hafızaya eklemek için Hafıza bölümünü kullanabilirsin: "+note:"Neyi hatırlamamı istediğini mesajın sonuna ekle."};
  }
  const meaning=s.match(/^(.+?)\\s+(?:ne demek|anlamı ne|anlami ne)$/u);
  if(meaning) return {answer:"'"+meaning[1]+"' kelimesinin TDK Güncel Türkçe Sözlük'teki maddesini arıyorum.",action:{type:"tdk",word:meaning[1]}};
  if(s.startsWith("cümle kur ")||s.startsWith("cumle kur ")) {
    const raw=input.replace(/^(cümle kur|cumle kur)\\s*/i,"");
    return {answer:buildTurkishSentence(raw)};
  }
  if(includesAny(s,["neden","niçin","nasil","nasıl","ne zaman","nerede","kim","kaç","kac"])) {
    return {answer:"Sorunu anladım: '"+input.trim()+"'. Bu konuda elimde doğrulanmış bilgi yoksa tahmin yürütmem. Biraz daha ayrıntı verir misin?"};
  }
  return {answer:"Söylediğini aldım: '"+input.trim()+"'. Bunu şu an kendi Türkçe kural ve komut sistemimle yorumluyorum. Daha doğru yanıt verebilmem için neyi öğrenmek veya yaptırmak istediğini biraz açar mısın?"};
}

export function buildTurkishSentence(input) {
  const words=String(input||"").trim().split(/\\s+/).filter(Boolean);
  if(!words.length)return "Cümle kurmam için birkaç kelime yaz.";
  const raw=words.join(" ").replace(/[.!?]+$/,"");
  const n=normalize(raw);
  if(n.includes("hava")&&includesAny(n,["güzel","guzel","iyi","açık","acik"])) return "Bugün hava güzel görünüyor.";
  if(n.includes("ben")&&includesAny(n,["jarvix","jarvis"])) return "Ben JARVIX'im ve senin komutlarını dinliyorum.";
  if(n.includes("kamera")&&includesAny(n,["aç","ac","başlat","baslat"])) return "Kamerayı açıp görüntüyü ekranda gösterebilirim.";
  if(n.includes("kitap")&&includesAny(n,["oku","okumak"])) return "Kitap okumak yeni bilgiler öğrenmeme yardımcı olur.";
  const first=raw[0].toLocaleUpperCase("tr-TR");
  return first+raw.slice(1)+(/[.!?]$/.test(raw)?"":".");
}

export async function lookupTdk(word) {
  const response=await fetch("/api?action=tdk&word="+encodeURIComponent(word),{cache:"no-store"});
  if(!response.ok) throw new Error("TDK sözlüğüne şu anda ulaşılamıyor.");
  return response.json();
}
