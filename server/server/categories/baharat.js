const { makeQuestion, uniqueQuestions, distractorsFrom } = require('./_util');

const SPICES = [
  ['Zerdeçal', 'Köri karışımına sarı rengini veren, kökü kullanılan baharat hangisidir?'],
  ['Safran', 'Bir çiçeğin tepecik tellerinden elde edilen, dünyanın en pahalı baharatı hangisidir?'],
  ['Tarçın', 'Bir ağacın kabuğundan elde edilen, sütlaç ve salepte kullanılan baharat hangisidir?'],
  ['Karanfil', 'Kurutulmuş çiçek tomurcuğundan oluşan, çivi şeklindeki baharat hangisidir?'],
  ['Kimyon', 'Köfte ve kuru baklagil yemeklerinde sık kullanılan, keskin aromalı tohum baharat hangisidir?'],
  ['Sumak', 'Ekşi tadıyla soğan salatasına eklenen, bordo renkli baharat hangisidir?'],
  ['Pul biber', 'Kurutulmuş kırmızı acı biberin iri öğütülmüş hâline ne denir?'],
  ['İsot', 'Şanlıurfa\'ya özgü, terletilerek koyulaştırılan biber hangisidir?'],
  ['Kekik', 'Pizza ve ızgara etlerde kullanılan, kurutulmuş yaprak ot hangisidir?'],
  ['Nane', 'Yayla çorbasına ferahlık katan kurutulmuş yaprak hangisidir?'],
  ['Defne yaprağı', 'Yemeğe bütün olarak atılıp pişince çıkarılan sert yaprak hangisidir?'],
  ['Karabiber', '"Baharatların kralı" olarak anılan, en yaygın baharatlardan biri hangisidir?'],
  ['Yenibahar', 'Kokusu tarçın, karanfil ve muskat karışımını andıran tane baharat hangisidir?'],
  ['Kakule', 'Türk kahvesine eklenen, yeşil kabuklu aromatik tohum hangisidir?'],
  ['Muskat', 'Beşamel sosa rendelenerek eklenen sert çekirdek baharat hangisidir?'],
  ['Zencefil', 'Kökü kullanılan, keskin ve yakıcı tatlı, çaylarda da tercih edilen baharat hangisidir?'],
  ['Çörek otu', 'Poğaça ve çöreklerin üstüne serpilen küçük siyah tohum hangisidir?'],
  ['Susam', 'Simidin üstünü kaplayan tohum hangisidir?'],
  ['Rezene', 'Anason benzeri aromalı, çayı gaz giderici olarak bilinen tohum hangisidir?'],
  ['Anason', 'Rakıya karakteristik aromasını veren tohum hangisidir?'],
  ['Mahlep', 'Paskalya çöreği ve kurabiyelere koku veren, bir kiraz türünün çekirdek içi hangisidir?'],
  ['Vanilya', 'Bir orkide türünün kapsülünden elde edilen tatlı aromalı baharat hangisidir?'],
  ['Çemen', 'Pastırmanın dış kaplamasına adını veren baharat hangisidir?'],
].map(([name, clue]) => ({ name, clue }));

module.exports = {
  id: 'baharat',
  name: 'Baharat Çeşitleri',
  icon: '🌶️',
  description: 'Mutfağın kokulu dünyası.',
  generate(count) {
    return uniqueQuestions(count, () => {
      const s = SPICES[Math.floor(Math.random() * SPICES.length)];
      return makeQuestion({
        text: s.clue,
        correct: s.name,
        distractors: distractorsFrom(SPICES, s, 3, (x) => x.name).map((x) => x.name),
      });
    });
  },
};
