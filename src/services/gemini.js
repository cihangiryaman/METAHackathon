import { GoogleGenAI } from '@google/genai';

let aiClient = null;

function getClient(apiKey) {
  if (!aiClient || aiClient._apiKey !== apiKey) {
    aiClient = new GoogleGenAI({ apiKey });
    aiClient._apiKey = apiKey;
  }
  return aiClient;
}

const HARDCODED_API_KEY = 'AIzaSyDWAjcEoy4RPH2N8BgsDwhqcZ0OSr_BQPI';

// ===== API Key Management =====
export function getStoredApiKey() {
  return HARDCODED_API_KEY;
}

export function storeApiKey(key) {
  // No-op since we hardcode the key
}

// ===== Prepare comment data for prompt =====
function prepareCommentsForPrompt(notes, maxNotes = 60) {
  const subset = notes.slice(0, maxNotes);
  return subset.map((n, i) =>
    `[${i + 1}] @${n.author} (${n.sentiment}, ${n.voteCount} oy): "${n.fullText.substring(0, 300)}"`
  ).join('\n');
}

// ===== Analysis Types =====
export const ANALYSIS_TYPES = [
  {
    id: 'full',
    label: 'Tam Analiz',
    icon: '🧠',
    desc: 'Tüm yorumların kapsamlı analizi: duygu durumu, temalar, öneriler',
  },
  {
    id: 'sentiment',
    label: 'Duygu Analizi',
    icon: '💬',
    desc: 'Yorumlardaki duygu durumu ve ton derinlemesine inceleme',
  },
  {
    id: 'themes',
    label: 'Tema Çıkarımı',
    icon: '🏷️',
    desc: 'Ana konuları ve alt temaları tespit et, kümeleme yap',
  },
  {
    id: 'content_ideas',
    label: 'İçerik Önerileri',
    icon: '💡',
    desc: 'Yorumlardan yeni video/içerik fikirleri üret',
  },
  {
    id: 'audience',
    label: 'Kitle Profili',
    icon: '👥',
    desc: 'İzleyici demografisi, ilgi alanları ve davranış kalıpları',
  },
  {
    id: 'risks',
    label: 'Risk & Kriz Analizi',
    icon: '⚠️',
    desc: 'Potansiyel kriz sinyalleri, olumsuz eğilimler ve uyarılar',
  },
  {
    id: 'atomic',
    label: 'Atomik Notlar (Zettelkasten)',
    icon: '📓',
    desc: 'Yorumlardan damıtılmış, birbirine bağlanabilir yapılandırılmış notlar (Atomik Bilgi)',
  },
];

// ===== Prompts =====
function buildPrompt(analysisType, notes, videoTitle) {
  const commentsText = prepareCommentsForPrompt(notes);

  const systemContext = `Sen profesyonel bir sosyal medya analisti ve içerik stratejistisin. Bir YouTube videosunun yorumlarını analiz ediyorsun.

Video Başlığı: "${videoTitle}"
Toplam Yorum Sayısı: ${notes.length}

Aşağıdaki yorumları analiz et ve Türkçe olarak yanıtla. Markdown formatında yaz, başlıklar, listeler ve emoji kullan. Yanıtın yapılandırılmış, profesyonel ve uygulanabilir olsun.`;

  const prompts = {
    full: `${systemContext}

YORUMLAR:
${commentsText}

Lütfen aşağıdaki başlıklar altında kapsamlı bir analiz yap:

## 📊 Genel Duygu Özeti
- Genel eğilim (pozitif/negatif/karışık)
- En güçlü duygusal tepkiler
- Dikkat çeken kalıplar

## 🏷️ Ana Temalar (en az 5 tema)
Her tema için: isim, açıklama, yorum sayısı tahmini, örnek yorum

## 🔥 Öne Çıkan Bulgular
- En çok tartışılan konular
- Beklenmedik içgörüler
- Topluluk dinamikleri

## 💡 İçerik Önerileri (en az 4)
Her öneri için: başlık, açıklama, neden işe yarar

## ⚠️ Dikkat Edilmesi Gerekenler
- Potansiyel riskler veya hassas konular
- İzleyici memnuniyetsizlik sinyalleri

## 📈 Aksiyon Planı
- Kısa vadeli (bu hafta)
- Orta vadeli (bu ay)
- Uzun vadeli (çeyrek)`,

    sentiment: `${systemContext}

YORUMLAR:
${commentsText}

Duygu durumu analizini derinlemesine yap:

## 📊 Genel Duygu Dağılımı
- Pozitif/Negatif/Nötr oranlarını tahmin et
- Baskın duyguyu belirle

## 😊 Pozitif Yorumlar
- Ana pozitif temalar
- İzleyicilerin en çok sevdiği konular
- Örnek pozitif yorumlar

## 😤 Negatif Yorumlar
- Ana negatif temalar
- Şikayet ve eleştirilerin kaynağı
- Çözüm önerileri

## 🤔 Kararsız/Nötr Yorumlar
- Nötr yorumlardaki sinyaller
- Kaçırılan fırsatlar

## 📈 Duygu Trendi
- Zaman içinde değişim tahmini
- Gelecek projeksiyonu`,

    themes: `${systemContext}

YORUMLAR:
${commentsText}

Tematik analiz yap:

## 🗂️ Ana Temalar
Her tema için:
- **Tema Adı**: kısa ve açıklayıcı
- **Açıklama**: ne hakkında konuşuluyor
- **Yoğunluk**: (yüksek/orta/düşük)
- **Duygu**: baskın duygu
- **Örnek Yorumlar**: 2-3 örnek

## 🔗 Temalar Arası İlişkiler
- Hangi temalar birbiriyle bağlantılı
- Çatışan temalar var mı

## 📊 Tema Hiyerarşisi
- Birincil temalar vs alt temalar
- Gizli/örtük temalar

## 🎯 Stratejik Çıkarımlar
- Her tema için ne yapılmalı`,

    content_ideas: `${systemContext}

YORUMLAR:
${commentsText}

Yorumlardan video/içerik fikirleri üret:

## 💡 Talep Edilen İçerikler
Yorumlarda doğrudan veya dolaylı olarak talep edilen konular

## 🎬 Video Fikirleri (en az 6)
Her fikir için:
- **Başlık**: çekici YouTube başlığı
- **Format**: (explainer, deep-dive, Q&A, debate, vb.)
- **Açıklama**: 2-3 cümle
- **Neden**: bu fikri destekleyen yorum kanıtı
- **Potansiyel**: (yüksek/orta)

## 🔄 Seri/Format Önerileri
- Tekrarlayan format fikirleri
- İzleyici etkileşimini artıracak seriler

## 📋 İçerik Takvimi Önerisi
- Öncelik sırasına göre ilk 4 video`,

    audience: `${systemContext}

YORUMLAR:
${commentsText}

Kitle profili analizi yap:

## 👥 İzleyici Profili
- Bilgi seviyesi (uzman/orta/başlangıç)
- İlgi alanları
- Yazım tonu ve dili

## 🎯 Kitle Segmentleri
En az 4 farklı izleyici segmenti belirle:
- Segment adı
- Karakteristik özellikleri
- Bu segmentin beklentileri
- Tahmini oran

## 💬 İletişim Tarzı
- İzleyicilerin konuşma tarzı
- Kullanılan jargon ve referanslar
- Mizah vs ciddiyet dengesi

## 🔗 Topluluk Dinamikleri
- İzleyiciler birbirleriyle etkileşiyor mu
- Topluluk normları
- Lider/etkili yorumcular

## 📊 Etkileşim Kalıpları
- Hangi tür yorumlar daha fazla oy alıyor
- Yanıt oranları ne anlatıyor`,

    risks: `${systemContext}

YORUMLAR:
${commentsText}

Risk ve kriz analizi yap:

## 🚨 Aktif Risk Sinyalleri
Hemen dikkat edilmesi gereken konular

## ⚠️ Potansiyel Kriz Alanları
- Büyüyebilecek olumsuz eğilimler
- Hassas konular
- Topluluk kırılma noktaları

## 📉 Negatif Trend Analizi
- Azalan memnuniyet sinyalleri
- Abone kaybı riskleri
- Güven erozyonu belirtileri

## 🛡️ Koruyucu Öneriler
Her risk için:
- Aciliyet seviyesi
- Önerilen aksiyon
- Beklenen sonuç

## 📋 Kriz İletişim Planı
- Proaktif adımlar
- Reaktif strateji`,

    atomic: `${systemContext}

YORUMLAR:
${commentsText}

Sen bir Zettelkasten uzmanısın. Yukarıdaki yorum setini analiz et ve içindeki en değerli, en özlü bilgileri "Atomik Notlar" (Atomic Notes) haline getir.
Atomik not prensipleri:
1. Her not tek bir ana fikri barındırmalıdır.
2. Notlar kendi başına anlaşılır ve açıklayıcı olmalıdır.
3. Birbiriyle ilişkilendirilebilir bir konsept vermelidir.

Lütfen en önemli bulgulardan en az 5 Atomik Not oluştur:

## 📓 Atomik Notlar Listesi

Her atomik not için şu formatı kullan:

**[Not-ID: (Örn: AN-001)] Başlık (Tek bir ana fikir/kavram)**
- **Kavram:** Konunun özü (2-3 cümle)
- **Bağlam:** Bu fikir yorumlarda nasıl ortaya çıktı? Neden önemli?
- **Bağlantılar:** (Örn: #içerik-kalitesi, #izleyici-güveni, #bilimsel-iletişim gibi etiketler)
---
(Diğer notlarla devam et...)`,
  };

  return prompts[analysisType] || prompts.full;
}

// ===== Main Analysis Function =====
export async function runAnalysis(analysisType, notes, videoTitle, onStream) {
  const client = getClient(HARDCODED_API_KEY);
  const prompt = buildPrompt(analysisType, notes, videoTitle);

  try {
    const response = await client.models.generateContentStream({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let fullText = '';
    for await (const chunk of response) {
      const text = chunk.text || '';
      fullText += text;
      if (onStream) {
        onStream(fullText);
      }
    }

    return fullText;
  } catch (error) {
    if (error.message?.includes('API_KEY') || error.message?.includes('401') || error.message?.includes('403')) {
      throw new Error('Geçersiz API anahtarı. Lütfen Gemini API anahtarınızı kontrol edin.');
    }
    if (error.message?.includes('429') || error.message?.includes('quota')) {
      throw new Error('API kota limiti aşıldı. Lütfen biraz bekleyin ve tekrar deneyin.');
    }
    throw new Error(`Analiz hatası: ${error.message}`);
  }
}

// ===== Test API Key =====
export async function testApiKey(apiKey) {
  try {
    const client = getClient(apiKey);
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Merhaba, bağlantı testi. Sadece "OK" yaz.',
    });
    return { success: true, message: response.text || 'OK' };
  } catch (error) {
    return { success: false, message: error.message };
  }
}
