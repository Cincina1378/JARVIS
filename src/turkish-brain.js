// JARVIX LOCAL TURKISH INTELLIGENCE CORE
// Deterministic intent parsing, conversation context and TDK lookup; no external AI API.
const normalize = s => String(s||"").toLocaleLowerCase("tr-TR").replace(/[’']/g,"").replace(/[^\p{L}\p{N}\s+*/.,-]/gu," ").replace(/\s+/g," ").trim();
const includesAny = (s,list) => list.some(x=>s.includes(x));
const formatNumber = n => Number.isInteger(n)?String(n):String(Number(n.toFixed(6)));
const cap = s => s?s[0].toLocaleUpperCase("tr-TR")+s.slice(1):s;

export function detectCameraCommand(input){
  const s=normalize(input);
  if(includesAny(s,["ön kameraya geç","on kameraya gec","ön kamerayı aç","on kamerayi ac","kendime bak","selfie kamerası","selfie kamerasi"]))return "user";
  if(includesAny(s,["arka kameraya geç","arka kameraya gec","arka kamerayı aç","arka kamerayi ac","arkayı göster","arkayi goster"]))return "environment";
  return null;
}

function calculate(s){
  const m=s.match(/(-?\d+(?:[.,]\d+)?)\s*(artı|\+|eksi|çarpı|carpi|\*|x|bölü|bolu|\/)\s*(-?\d+(?:[.,]\d+)?)/u);
  if(!m)return null;
  const a=Number(m[1].replace(",",".")),b=Number(m[3].replace(",","."));
  let n;
  if(m[2]==="artı"||m[2]==="+")n=a+b;
  else if(m[2]==="eksi")n=a-b;
  else if(["çarpı","carpi","*","x"].includes(m[2]))n=a*b;
  else if(["bölü","bolu","/"].includes(m[2])){if(b===0)return "Sıfıra bölme yapılamaz.";n=a/b}
  return "Sonuç: "+formatNumber(n)+".";
}

export function buildTurkishSentence(input){
  const raw=String(input||"").trim().replace(/\s+/g," ");
  if(!raw)return "Cümle kurmam için birkaç kelime söyle.";
  const cleaned=raw.replace(/[.!?]+$/,"");
  const n=normalize(cleaned);
  if(n.includes("ben")&&includesAny(n,["jarvix","jarvis"]))return "Ben JARVIX'im. Komutlarını dinliyor ve yardımcı olmaya çalışıyorum.";
  if(n.includes("kitap")&&includesAny(n,["oku","okumak"]))return "Kitap okumak yeni bilgiler öğrenmemize yardımcı olur.";
  if(n.includes("kamera")&&includesAny(n,["aç","ac","başlat","baslat"]))return "Kamerayı açıp görüntüyü ekranda gösterebilirim.";
  const sentence=cap(cleaned);
  return /[.!?]$/.test(raw)?sentence:sentence+".";
}

export function respondTurkish(input,context={}){
  const s=normalize(input),raw=String(input||"").trim(),now=context.now||new Date();
  const previous=(context.history||[]).filter(x=>x.role==="assistant").slice(-1)[0]?.content||"";
  if(!s)return {answer:"Seni dinliyorum. Devam edebilirsin."};

  const camera=detectCameraCommand(raw);
  if(camera)return {answer:camera==="user"?"Ön kamerayı açıyorum.":"Arka kamerayı açıyorum.",action:{type:"camera",facing:camera}};
  if(includesAny(s,["merhaba","selam","günaydın","iyi akşamlar","iyi geceler","hey jarvix"])){
    const greeting=s.includes("günaydın")?"Günaydın":s.includes("iyi akşamlar")?"İyi akşamlar":s.includes("iyi geceler")?"İyi geceler":"Merhaba";
    return {answer:greeting+". Buradayım, seni dinliyorum. Ne yapmak istersin?"};
  }
  if(includesAny(s,["nasılsın","nasilsin","ne haber","keyfin nasıl","keyfin nasil"]))return {answer:"Çalışıyorum ve konuşmaya hazırım. Sen nasılsın? Bugün ne yapalım?"};
  if(includesAny(s,["adın ne","adin ne","ismin ne","kimsin","sen kimsin"]))return {answer:"Ben JARVIX. Bu sürümde Türkçe dil kuralları, komut tanıma, yerel hafıza ve sözlük aramasıyla çalışıyorum."};
  if(includesAny(s,["saat kaç","saat kac","şu an saat","su an saat"]))return {answer:"Şu an saat "+new Intl.DateTimeFormat("tr-TR",{hour:"2-digit",minute:"2-digit"}).format(now)+"."};
  if(includesAny(s,["bugün günlerden ne","bugun gunlerden ne","bugünün tarihi","bugunun tarihi","tarih ne","hangi gündeyiz"]))return {answer:"Bugünün tarihi "+new Intl.DateTimeFormat("tr-TR",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(now)+"."};
  if(includesAny(s,["teşekkür","tesekkur","sağ ol","sag ol"]))return {answer:"Rica ederim. Başka bir konuda yardımcı olayım mı?"};
  if(includesAny(s,["çok iyisin","cok iyisin","aferin","tebrikler"]))return {answer:"Teşekkür ederim. Daha iyi çalışmam için geliştirmeye devam ediyoruz."};
  if(includesAny(s,["hava nasıl","hava nasil","hava durumu"]))return {answer:"Canlı hava durumu kaynağı bağlı değil. Şu an tahmin yürütüp yanlış bilgi vermeyeceğim."};
  if(includesAny(s,["yardım","yardim","neler yapabilirsin","ne yapabiliyorsun"]))return {answer:"Türkçe konuşmanı yazıya çevirebilir, komutlarını yorumlayabilir, saat ve tarihi söyleyebilir, temel hesap yapabilir, kamerayı yönetebilir, notlarını hatırlayabilir ve TDK'da kelime arayabilirim. El kontrolü için Kamera bölümünde El Kontrolünü Aç."};
  if(includesAny(s,["sus","sesi kes","konuşmayı kes","konusmayi kes"]))return {answer:"Tamam. Ses çıkışını durduruyorum.",action:{type:"stop-speaking"}};
  if(includesAny(s,["kamerayı aç","kamerayi ac","kamera aç","kamera ac"]))return {answer:"Kamera penceresini açıyorum. Kamera izni vermen gerekecek.",action:{type:"open-panel",panel:"camera"}};
  if(includesAny(s,["galeriyi aç","galeriyi ac","fotoğrafları aç","fotograflari ac"]))return {answer:"Galeri penceresini açıyorum.",action:{type:"open-panel",panel:"gallery"}};
  if(includesAny(s,["hafızayı aç","hafizayi ac","notlarımı göster","notlarimi goster"]))return {answer:"Hafıza penceresini açıyorum.",action:{type:"open-panel",panel:"memory"}};
  const remember=raw.match(/(?:bunu hatırla|bunu hatirla|hafızana kaydet|hafizana kaydet)\s*[:,-]?\s*(.*)$/i);
  if(remember){const note=remember[1].trim();return note?{answer:"Notunu yerel hafızaya kaydediyorum: "+note,action:{type:"remember",note}}:{answer:"Hatırlamamı istediğin bilgiyi de söyle."}}
  const math=calculate(s);if(math)return {answer:math};
  const meaning=s.match(/^(.+?)\s+(?:ne demek|anlamı ne|anlami ne|nedir)$/u);
  if(meaning)return {answer:"'"+meaning[1]+"' kelimesini TDK Güncel Türkçe Sözlük'te arıyorum.",action:{type:"tdk",word:meaning[1]}};
  if(s.startsWith("cümle kur ")||s.startsWith("cumle kur "))return {answer:buildTurkishSentence(raw.replace(/^(cümle kur|cumle kur)\s*/i,""))};
  if(includesAny(s,["tekrar et","bir daha söyle","bir daha soyle","son söylediğini tekrar","son soyledigini tekrar"]))return {answer:previous||"Henüz tekrar edeceğim bir yanıtım yok."};
  if(includesAny(s,["bunu açıkla","bunu acikla","daha basit anlat","örnek ver","ornek ver"]))return {answer:previous?"Biraz daha açayım: "+previous+" İstersen tek tek örneklerle ilerleyebiliriz.":"Önce açıklamamı istediğin konuyu söyle."};
  if(includesAny(s,["neden","niçin","nicin","nasıl","nasil","ne zaman","nerede","kim","kaç","kac","hangi"]))return {answer:"Sorunu bir soru olarak algıladım: '"+raw+"'. Bu yerel sürüm her konuyu kendi başına bilecek kapsamda değil. Konuyu veya ilgili kelimeyi biraz daha belirgin söylersen bildiğim kurallarla yanıtlayabilirim."};
  if(s.endsWith("mi")||s.endsWith("mı")||s.endsWith("mu")||s.endsWith("mü"))return {answer:"Bunu bir evet-hayır sorusu olarak algıladım. Doğru yanıt verebilmem için konuyla ilgili biraz daha bilgi gerekiyor."};
  return {answer:"Söylediğini aldım: '"+raw+"'. Cümlendeki kelimeleri ve niyetini yerel Türkçe kurallarla yorumluyorum; kapsamım sınırlı. Bir komut, hesaplama, kelime anlamı veya açıklama isteği olarak daha açık ifade edebilirsin."};
}

export async function lookupTdk(word){
  const response=await fetch("/api?action=tdk&word="+encodeURIComponent(word),{cache:"no-store"});
  if(!response.ok)throw new Error("TDK sözlüğüne şu anda ulaşılamıyor.");
  return response.json();
}
