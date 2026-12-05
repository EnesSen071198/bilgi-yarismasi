const { makeQuestion, uniqueQuestions, distractorsFrom } = require('./_util');

// Bayrak görselleri flag-icons paketinden (MIT) /flags/<kod>.svg yolundan sunulur.
const COUNTRIES = [
  ['tr', 'Türkiye'], ['de', 'Almanya'], ['fr', 'Fransa'], ['it', 'İtalya'], ['es', 'İspanya'], ['pt', 'Portekiz'],
  ['gb', 'Birleşik Krallık'], ['ie', 'İrlanda'], ['nl', 'Hollanda'], ['be', 'Belçika'], ['ch', 'İsviçre'], ['at', 'Avusturya'],
  ['gr', 'Yunanistan'], ['bg', 'Bulgaristan'], ['ro', 'Romanya'], ['hu', 'Macaristan'], ['pl', 'Polonya'], ['cz', 'Çekya'],
  ['se', 'İsveç'], ['no', 'Norveç'], ['fi', 'Finlandiya'], ['dk', 'Danimarka'], ['is', 'İzlanda'], ['ua', 'Ukrayna'],
  ['ru', 'Rusya'], ['az', 'Azerbaycan'], ['ge', 'Gürcistan'], ['kz', 'Kazakistan'], ['uz', 'Özbekistan'], ['tm', 'Türkmenistan'],
  ['kg', 'Kırgızistan'], ['ir', 'İran'], ['iq', 'Irak'], ['sa', 'Suudi Arabistan'], ['ae', 'Birleşik Arap Emirlikleri'], ['qa', 'Katar'],
  ['eg', 'Mısır'], ['ma', 'Fas'], ['dz', 'Cezayir'], ['tn', 'Tunus'], ['ng', 'Nijerya'], ['za', 'Güney Afrika'],
  ['ke', 'Kenya'], ['et', 'Etiyopya'], ['in', 'Hindistan'], ['pk', 'Pakistan'], ['cn', 'Çin'], ['jp', 'Japonya'],
  ['kr', 'Güney Kore'], ['id', 'Endonezya'], ['my', 'Malezya'], ['th', 'Tayland'], ['vn', 'Vietnam'], ['ph', 'Filipinler'],
  ['au', 'Avustralya'], ['nz', 'Yeni Zelanda'], ['us', 'Amerika Birleşik Devletleri'], ['ca', 'Kanada'], ['mx', 'Meksika'], ['br', 'Brezilya'],
  ['ar', 'Arjantin'], ['cl', 'Şili'], ['co', 'Kolombiya'], ['pe', 'Peru'], ['jm', 'Jamaika'], ['cu', 'Küba'],
].map(([code, name]) => ({ code, name, img: `/flags/${code}.svg` }));

function flagToName() {
  const c = COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)];
  return makeQuestion({
    text: 'Bu bayrak hangi ülkeye aittir?',
    image: c.img,
    correct: c.name,
    distractors: distractorsFrom(COUNTRIES, c, 3, (x) => x.code).map((x) => x.name),
  });
}

function nameToFlag() {
  const c = COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)];
  const q = makeQuestion({
    text: `${c.name} bayrağı hangisidir?`,
    correct: { text: c.name, img: c.img },
    distractors: distractorsFrom(COUNTRIES, c, 3, (x) => x.code).map((x) => ({ text: x.name, img: x.img })),
  });
  // Görsel seçeneklerde ülke adı istemciye gönderilmez (cevap sızmasın).
  q.options = q.options.map((o) => ({ text: '', img: o.img }));
  return q;
}

module.exports = {
  id: 'bayrak',
  name: 'Ülke Bayrakları',
  icon: '🏳️',
  description: 'Bayrağı gör, ülkeyi bil.',
  generate(count) {
    return uniqueQuestions(count, () => (Math.random() < 0.7 ? flagToName() : nameToFlag()));
  },
};
