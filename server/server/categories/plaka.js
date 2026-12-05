const { makeQuestion, uniqueQuestions, pick } = require('./_util');

const CITIES = [
  'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Amasya', 'Ankara', 'Antalya', 'Artvin', 'Aydın', 'Balıkesir',
  'Bilecik', 'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa', 'Çanakkale', 'Çankırı', 'Çorum', 'Denizli',
  'Diyarbakır', 'Edirne', 'Elazığ', 'Erzincan', 'Erzurum', 'Eskişehir', 'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkari',
  'Hatay', 'Isparta', 'Mersin', 'İstanbul', 'İzmir', 'Kars', 'Kastamonu', 'Kayseri', 'Kırklareli', 'Kırşehir',
  'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa', 'Kahramanmaraş', 'Mardin', 'Muğla', 'Muş', 'Nevşehir',
  'Niğde', 'Ordu', 'Rize', 'Sakarya', 'Samsun', 'Siirt', 'Sinop', 'Sivas', 'Tekirdağ', 'Tokat',
  'Trabzon', 'Tunceli', 'Şanlıurfa', 'Uşak', 'Van', 'Yozgat', 'Zonguldak', 'Aksaray', 'Bayburt', 'Karaman',
  'Kırıkkale', 'Batman', 'Şırnak', 'Bartın', 'Ardahan', 'Iğdır', 'Yalova', 'Karabük', 'Kilis', 'Osmaniye', 'Düzce',
];
const pad = (n) => String(n).padStart(2, '0');

function codeToCity() {
  const i = Math.floor(Math.random() * CITIES.length);
  const others = pick(CITIES.filter((_, j) => j !== i), 3);
  return makeQuestion({
    text: `${pad(i + 1)} plaka kodu hangi ile aittir?`,
    correct: CITIES[i],
    distractors: others,
  });
}

function cityToCode() {
  const i = Math.floor(Math.random() * CITIES.length);
  // Yakın kodlar seçilerek soru zorlaştırılır.
  const near = new Set();
  while (near.size < 3) {
    const d = Math.floor(Math.random() * 13) - 6;
    const c = i + 1 + d;
    if (d !== 0 && c >= 1 && c <= 81) near.add(c);
  }
  return makeQuestion({
    text: `${CITIES[i]} ilinin plaka kodu kaçtır?`,
    correct: pad(i + 1),
    distractors: [...near].map(pad),
  });
}

module.exports = {
  id: 'plaka',
  name: 'Plaka Kodları',
  icon: '🚗',
  description: '81 ilin plaka kodlarını ne kadar iyi biliyorsun?',
  generate(count) {
    return uniqueQuestions(count, () => (Math.random() < 0.5 ? codeToCity() : cityToCode()));
  },
};
