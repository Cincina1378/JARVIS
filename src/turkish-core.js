// JARVIX TURKISH CORE: local starter lexicon and deterministic sentence patterns.
export const TURKISH_LEXICON = {
  zamir:["ben","sen","o","biz","siz","onlar"],
  isim:["hava","kitap","cihaz","kamera","dosya","müzik","sistem","çekirdek","ışık","ses","zaman","gün","ev","bilgi","mesaj","fotoğraf","video","nesne","yol","uygulama"],
  fiil:["aç","kapat","getir","araştır","bul","göster","anlat","oluştur","çalıştır","kaydet","sil","düzenle","başlat","durdur","öğren","konuş","dinle"],
  sifat:["güzel","büyük","küçük","hızlı","yeni","eski","güvenli","önemli","doğru","yanlış","hazır","aktif","kapalı"],
  zarf:["bugün","şimdi","yarın","hemen","yavaşça","hızlıca","daha","çok","az"],
  baglac:["ve","ama","fakat","çünkü","ancak","veya","sonra"],
  nezaket:["lütfen","efendim","teşekkürler","rica ederim","merhaba"]
};
const categories = new Map(Object.entries(TURKISH_LEXICON).flatMap(([kind,words])=>words.map(word=>[word,kind])));
const clean = value => String(value||"").toLocaleLowerCase("tr-TR").replace(/[^\\p{L}\\p{N}\\s'-]/gu," ").replace(/\\s+/g," ").trim();
export function analyzeTurkishText(input) {
  return clean(input).split(" ").filter(Boolean).map(word=>({word,category:categories.get(word)||"bilinmeyen",known:categories.has(word)}));
}
export function buildSentenceFromWords(input) {
  const tokens=analyzeTurkishText(input), words=tokens.map(x=>x.word);
  if(!words.length)return "";
  const time=words.find(w=>["bugün","şimdi","yarın"].includes(w));
  const noun=words.find(w=>TURKISH_LEXICON.isim.includes(w));
  const adjective=words.find(w=>TURKISH_LEXICON.sifat.includes(w));
  const verb=words.find(w=>TURKISH_LEXICON.fiil.includes(w));
  if(words.includes("hava")&&adjective)return [time,"hava",adjective==="güzel"?"çok güzel":adjective].filter(Boolean).join(" ")+".";
  if(noun&&adjective)return [time,noun,adjective].filter(Boolean).join(" ")+".";
  if(noun&&verb)return [noun,verb].join(" ")+".";
  if(verb)return (time?time+" ":"")+verb+".";
  return words.join(" ").replace(/^./u,c=>c.toLocaleUpperCase("tr-TR"))+".";
}
export function createTurkishSystemHint(input) {
  const tokens=analyzeTurkishText(input), known=tokens.filter(x=>x.known), unknown=tokens.filter(x=>!x.known);
  return ["JARVIX TURKISH CORE: Türkçe ön işleme katmanı. Doğal Türkçe söz dizimi ve ek uyumuna dikkat et.",
    known.length?"Tanımlanan kelimeler: "+known.map(x=>x.word+" ("+x.category+")").join(", "):"",
    unknown.length?"Sözlükte bulunmayan kelimeler: "+unknown.map(x=>x.word).join(", ")+". Bunları bağlamdan değerlendir.":""].filter(Boolean).join("\\n");
}
