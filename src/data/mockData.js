import rawComments from './comments.json';

// ===== Sentiment Analysis (Simple keyword-based for demo) =====
const positiveWords = [
  'great', 'awesome', 'love', 'amazing', 'excellent', 'fantastic', 'good', 'best',
  'wonderful', 'interesting', 'brilliant', 'cool', 'perfect', 'beautiful', 'nice',
  'thank', 'thanks', 'appreciate', 'helpful', 'informative', 'educate', 'learned',
  'fascinating', 'incredible', 'well done', 'impressive', 'enjoy', 'fan', '❤', '😊',
  '👍', 'genius', 'insightful'
];

const negativeWords = [
  'bad', 'terrible', 'hate', 'worst', 'awful', 'horrible', 'stupid', 'boring',
  'waste', 'scam', 'fake', 'lame', 'garbage', 'trash', 'disappointing', 'unsubscrib',
  'clickbait', 'click-bait', 'sold out', 'sellout', 'sell out', 'piss off', 'suck',
  'ruined', 'destroyed', 'decline', 'propaganda', 'dishonest', 'ridiculous', 'sad',
  'misguided', 'shill', 'shameful', 'scummy'
];

const questionWords = ['?', 'how', 'what', 'why', 'does anyone', 'can someone', 'is it', 'do you'];

function analyzeSentiment(text) {
  const lower = text.toLowerCase();
  let score = 0;
  positiveWords.forEach(w => { if (lower.includes(w)) score += 1; });
  negativeWords.forEach(w => { if (lower.includes(w)) score -= 1; });

  const hasQuestion = questionWords.some(w => lower.includes(w));

  if (hasQuestion && Math.abs(score) < 2) return 'question';
  if (score >= 2) return 'positive';
  if (score <= -1) return 'negative';
  if (lower.includes('should') || lower.includes('suggest') || lower.includes('please') || lower.includes('would be') || lower.includes('idea')) return 'suggestion';
  return 'neutral';
}

// ===== Theme Categorization =====
const themeKeywords = {
  'Bilimsel Şüphecilik': ['doubt', 'skeptic', 'implausib', 'impossible', 'don\'t believe', 'fake', 'debunk', 'not possible', 'unrealistic', 'nonsense', 'physics', 'not real'],
  'İçerik Kalitesi': ['clickbait', 'click-bait', 'title', 'thumbnail', 'quality', 'content', 'video', 'editing', 'presentation', 'boring', 'interesting', 'well done', 'great video', 'lame'],
  'Kanal Sahipliği': ['private equity', 'sold out', 'sellout', 'bought', 'ownership', 'company', 'unsubscrib', 'authentic', 'integrity', 'money', 'corporate'],
  'Teknik Tartışma': ['magnetometer', 'quantum', 'magnetic', 'sensor', 'frequency', 'diamond', 'electron', 'photon', 'field', 'signal', 'detector', 'thermal'],
  'Askeri / İstihbarat': ['cia', 'military', 'rescue', 'pilot', 'helicopter', 'mission', 'iran', 'airman', 'beacon', 'classified', 'cover up', 'operation'],
  'Kişisel Deneyim': ['i remember', 'my experience', 'i think', 'in my opinion', 'personally', 'i feel', 'i believe', 'i was', 'i have', 'my mother', 'my dad'],
  'Sponsorluk / Reklam': ['ground news', 'sponsor', 'ad', 'advertisement', 'promotion', 'paid', 'better help', 'sponsored'],
};

function categorizeTheme(text) {
  const lower = text.toLowerCase();
  let bestTheme = 'Genel Yorum';
  let bestScore = 0;

  for (const [theme, keywords] of Object.entries(themeKeywords)) {
    let score = 0;
    keywords.forEach(kw => {
      if (lower.includes(kw)) score++;
    });
    if (score > bestScore) {
      bestScore = score;
      bestTheme = theme;
    }
  }

  return bestTheme;
}

// ===== Atomic Note Generation =====
function generateAtomicNote(comment) {
  let text = comment.comment || '';
  // Truncate for display
  const summary = text.length > 120 ? text.substring(0, 117) + '...' : text;

  const sentiment = analyzeSentiment(text);
  const theme = categorizeTheme(text);

  return {
    id: comment.cid,
    author: comment.author,
    fullText: text,
    summary,
    sentiment,
    theme,
    voteCount: comment.voteCount || 0,
    replyCount: comment.replyCount || 0,
    publishedTimeText: comment.publishedTimeText,
    hasCreatorHeart: comment.hasCreatorHeart,
    videoId: comment.videoId,
    videoTitle: comment.title,
    isChannelOwner: comment.authorIsChannelOwner,
    type: comment.type,
  };
}

// ===== Process Raw Data =====
// Filter only top-level comments (not replies) for main cards
const topLevelComments = rawComments.filter(c => c.type === 'comment');

// Take a manageable subset for demo performance
const selectedComments = topLevelComments.slice(0, 100);

export const atomicNotes = selectedComments.map(generateAtomicNote);

// ===== Group by Video =====
export const videoGroups = {};
atomicNotes.forEach(note => {
  if (!videoGroups[note.videoId]) {
    videoGroups[note.videoId] = {
      videoId: note.videoId,
      title: note.videoTitle,
      notes: [],
    };
  }
  videoGroups[note.videoId].notes.push(note);
});

// ===== For demo: split single video into pseudo-columns by theme =====
// Since dataset has 1 video, we create thematic columns for better Kanban demo
export const themeColumns = {};
atomicNotes.forEach(note => {
  if (!themeColumns[note.theme]) {
    themeColumns[note.theme] = {
      theme: note.theme,
      notes: [],
    };
  }
  themeColumns[note.theme].notes.push(note);
});

// ===== Sentiment Stats =====
export function getSentimentStats(notes) {
  const stats = { positive: 0, negative: 0, neutral: 0, question: 0, suggestion: 0 };
  notes.forEach(n => { stats[n.sentiment] = (stats[n.sentiment] || 0) + 1; });
  return stats;
}

// ===== Theme Stats =====
export function getThemeStats(notes) {
  const stats = {};
  notes.forEach(n => {
    stats[n.theme] = (stats[n.theme] || 0) + 1;
  });
  return stats;
}

// ===== Graph Data =====
export function buildGraphData(notes) {
  const themes = {};
  notes.forEach(n => {
    if (!themes[n.theme]) {
      themes[n.theme] = [];
    }
    themes[n.theme].push(n);
  });

  const nodes = [];
  const links = [];

  // Center node
  nodes.push({
    id: 'center',
    label: 'Veritasium',
    type: 'center',
    val: 30,
    color: '#0ea5e9',
  });

  // Theme nodes
  const themeColors = {
    'Bilimsel Şüphecilik': '#ef4444',
    'İçerik Kalitesi': '#6366f1',
    'Kanal Sahipliği': '#f97316',
    'Teknik Tartışma': '#0ea5e9',
    'Askeri / İstihbarat': '#f43f5e',
    'Kişisel Deneyim': '#eab308',
    'Sponsorluk / Reklam': '#10b981',
    'Genel Yorum': '#64748b',
  };

  const sentimentColors = {
    positive: '#0ea5e9',
    negative: '#ef4444',
    neutral: '#64748b',
    question: '#6366f1',
    suggestion: '#eab308',
  };

  for (const [theme, themeNotes] of Object.entries(themes)) {
    const themeId = `theme-${theme}`;
    nodes.push({
      id: themeId,
      label: theme,
      type: 'theme',
      val: 12 + themeNotes.length * 2,
      color: themeColors[theme] || '#8888a0',
      noteCount: themeNotes.length,
    });

    links.push({
      source: 'center',
      target: themeId,
      color: `${themeColors[theme] || '#8888a0'}66`,
    });

    // Note nodes (limit per theme for readability)
    const limitedNotes = themeNotes.slice(0, 8);
    limitedNotes.forEach(note => {
      nodes.push({
        id: note.id,
        label: note.summary.substring(0, 40) + '...',
        fullText: note.fullText,
        author: note.author,
        sentiment: note.sentiment,
        type: 'note',
        val: 4 + (note.voteCount > 0 ? 2 : 0),
        color: sentimentColors[note.sentiment] || '#8888a0',
        theme: theme,
      });

      links.push({
        source: themeId,
        target: note.id,
        color: `${sentimentColors[note.sentiment] || '#8888a0'}44`,
      });
    });
  }

  return { nodes, links };
}

// ===== Trend Analysis (for summary panel) =====
export const trendAnalysis = {
  overallSentiment: (() => {
    const stats = getSentimentStats(atomicNotes);
    const total = Object.values(stats).reduce((a, b) => a + b, 0);
    const positiveRatio = (stats.positive / total) * 100;
    const negativeRatio = (stats.negative / total) * 100;
    if (positiveRatio > 40) return 'Pozitif Eğilim';
    if (negativeRatio > 40) return 'Negatif Eğilim';
    return 'Karışık / Nötr';
  })(),
  topThemes: (() => {
    const stats = getThemeStats(atomicNotes);
    return Object.entries(stats)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  })(),
  contentIdeas: [
    {
      title: 'Bilimsel Yöntem Serisi',
      desc: 'Şüphecilik ve bilimsel doğrulama üzerine derinlemesine içerik',
      icon: '🔬',
    },
    {
      title: 'Kanal Şeffaflığı',
      desc: 'Sahiplik yapısı ve editoryal bağımsızlık hakkında açık iletişim',
      icon: '🤝',
    },
    {
      title: 'Teknik Derinlik',
      desc: 'Kuantum manyetometre ve NV merkezleri üzerine detaylı içerik',
      icon: '⚛️',
    },
    {
      title: 'İzleyici Soru-Cevap',
      desc: 'Yorumlardaki soruları yanıtlayan özel video formatı',
      icon: '❓',
    },
  ],
  engagement: {
    totalComments: atomicNotes.length,
    avgVotes: Math.round(atomicNotes.reduce((s, n) => s + n.voteCount, 0) / atomicNotes.length * 10) / 10,
    withReplies: atomicNotes.filter(n => n.replyCount > 0).length,
    channelOwner: atomicNotes.filter(n => n.isChannelOwner).length,
  },
};

// ===== Zettelkasten Atomic Notes =====
export const zettelkastenNotes = {
  'Bilimsel Şüphecilik': {
    id: 'AN-001',
    title: 'Bilimsel İddiaların Doğrulanabilirliği',
    concept: 'İzleyiciler, sunulan teorilerin ve deneylerin bağımsız olarak doğrulanabilir olmasını beklemektedir. Açık kaynaklı veri ve metodoloji paylaşımı güveni artırır.',
    context: 'Deney sonuçlarının şeffaflığı sorgulandığında ve kanıtların yetersiz bulunduğu durumlarda ortaya çıkmıştır.',
    tags: ['#bilimsel-iletişim', '#şeffaflık', '#kanıt-temelli']
  },
  'İçerik Kalitesi': {
    id: 'AN-002',
    title: 'Görsel ve İşitsel Anlatımın Gücü',
    concept: 'Yüksek kaliteli kurgu ve anlaşılır grafikler, karmaşık bilimsel konuların anlaşılmasını doğrudan etkiler. Prodüksiyon kalitesi, algılanan güvenilirliği artırır.',
    context: 'Videodaki görselleştirmelerin ve anlatım hızının kalitesi üzerine yapılan geri bildirimlerden derlenmiştir.',
    tags: ['#prodüksiyon', '#anlatım', '#içerik-kalitesi']
  },
  'Kanal Sahipliği': {
    id: 'AN-003',
    title: 'Editoryal Bağımsızlık Algısı',
    concept: 'Kanalın sahiplik yapısındaki değişiklikler, izleyicide içeriklerin tarafsızlığına dair şüpheler uyandırabilir. Kurumsal yapı ile kişisel marka arasındaki denge kritiktir.',
    context: 'Kanalın el değiştirmesi veya kurumsallaşması sonrası içeriğin yön değiştirdiği iddialarından doğmuştur.',
    tags: ['#izleyici-güveni', '#bağımsızlık', '#kurumsallaşma']
  },
  'Teknik Tartışma': {
    id: 'AN-004',
    title: 'Karmaşık Terimlerin Erişilebilirliği',
    concept: 'Kuantum fiziği gibi derin teknik konular, günlük hayattan analojilerle desteklenmediğinde izleyici kopukluğu yaşanır. Teknik derinlik ile erişilebilirlik dengelenmelidir.',
    context: 'Videoda geçen yoğun akademik jargona ve uzman düzeyindeki açıklamalara verilen tepkilerden üretilmiştir.',
    tags: ['#popüler-bilim', '#analoji', '#teknik-derinlik']
  },
  'Askeri / İstihbarat': {
    id: 'AN-005',
    title: 'Hassas Konularda Tarafsızlık',
    concept: 'Askeri teknoloji ve istihbarat konuları işlenirken, savunma sanayii propagandası algısından kaçınılmalıdır. Etik sınırlar ve tarafsız analiz ön planda olmalıdır.',
    context: 'İncelenen teknolojilerin askeri uygulamaları ve etik sonuçları etrafında dönen hararetli tartışmalardan çıkarılmıştır.',
    tags: ['#etik', '#tarafsızlık', '#savunma-sanayii']
  },
  'Kişisel Deneyim': {
    id: 'AN-006',
    title: 'Empati Kurduran Anekdotlar',
    concept: 'İzleyicilerin kendi hayatlarından paylaştıkları benzer deneyimler, videonun etkisini ve topluluk bağını güçlendirir. Bilimin insan hayatına dokunan yüzüdür.',
    context: 'İzleyicilerin konuyla ilgili kendi başlarından geçen olayları ve hissettiklerini paylaştıkları yorumlardan sentezlenmiştir.',
    tags: ['#topluluk-bağı', '#empati', '#deneyim-paylaşımı']
  },
  'Sponsorluk / Reklam': {
    id: 'AN-007',
    title: 'Sponsorlu İçerik Entegrasyonu',
    concept: 'Reklamların içeriğin akışını bozmadan, videonun temasıyla uyumlu ve şeffaf bir şekilde sunulması izleyici tepkisini minimize eder.',
    context: 'Sponsor segmentinin uzunluğu, konumu ve içeriğin geri kalanıyla olan uyumsuzluğuna dair eleştirilerden yola çıkılmıştır.',
    tags: ['#reklam-etiği', '#sponsorluk', '#kullanıcı-deneyimi']
  },
  'Genel Yorum': {
    id: 'AN-008',
    title: 'Topluluk Aidiyeti',
    concept: 'Sürekli izleyiciler, kanalın gelişimini kendi kişisel yolculuklarının bir parçası olarak görür. Sadakat, tutarlı kalite ve samimi iletişimle beslenir.',
    context: 'Kanalı uzun süredir takip eden izleyicilerin genel takdir ve eleştiri mesajlarından derlenmiştir.',
    tags: ['#topluluk-aidiyeti', '#sadakat', '#izleyici-ilişkileri']
  }
};
