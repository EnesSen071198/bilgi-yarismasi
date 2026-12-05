const { makeQuestion, pick } = require('./_util');

// Sabit soru bankası örneği: [soru, doğru, yanlış1, yanlış2, yanlış3]
const BANK = [
  ['Türkiye Cumhuriyeti hangi yıl ilan edilmiştir?', '1923', '1920', '1919', '1938'],
  ['Türkiye\'nin en yüksek dağı hangisidir?', 'Ağrı Dağı', 'Erciyes Dağı', 'Uludağ', 'Kaçkar Dağı'],
  ['Türkiye\'nin en büyük gölü hangisidir?', 'Van Gölü', 'Tuz Gölü', 'Beyşehir Gölü', 'Eğirdir Gölü'],
  ['Türkiye\'nin en uzun nehri (tamamı yurt içinde) hangisidir?', 'Kızılırmak', 'Fırat', 'Sakarya', 'Yeşilırmak'],
  ['İstiklal Marşı\'nın yazarı kimdir?', 'Mehmet Akif Ersoy', 'Namık Kemal', 'Ziya Gökalp', 'Tevfik Fikret'],
  ['Dünyanın en büyük okyanusu hangisidir?', 'Büyük Okyanus', 'Atlas Okyanusu', 'Hint Okyanusu', 'Arktik Okyanusu'],
  ['Güneş Sistemi\'nin en büyük gezegeni hangisidir?', 'Jüpiter', 'Satürn', 'Neptün', 'Dünya'],
  ['Kızıl Gezegen olarak bilinen gezegen hangisidir?', 'Mars', 'Venüs', 'Merkür', 'Jüpiter'],
  ['Suyun kimyasal formülü nedir?', 'H₂O', 'CO₂', 'O₂', 'NaCl'],
  ['Elektrik akımının birimi nedir?', 'Amper', 'Volt', 'Ohm', 'Watt'],
  ['Elektrik direncinin birimi nedir?', 'Ohm', 'Amper', 'Joule', 'Hertz'],
  ['Işık hızı yaklaşık kaç km/s\'dir?', '300.000', '150.000', '30.000', '1.000.000'],
  ['Bir yılda kaç gün vardır (artık yıl hariç)?', '365', '360', '366', '364'],
  ['"Sefiller" romanının yazarı kimdir?', 'Victor Hugo', 'Lev Tolstoy', 'Charles Dickens', 'Émile Zola'],
  ['"Suç ve Ceza" romanının yazarı kimdir?', 'Fyodor Dostoyevski', 'Anton Çehov', 'Lev Tolstoy', 'Maksim Gorki'],
  ['Mona Lisa tablosunun ressamı kimdir?', 'Leonardo da Vinci', 'Michelangelo', 'Raffaello', 'Rembrandt'],
  ['İstanbul\'un fethi hangi yılda gerçekleşmiştir?', '1453', '1071', '1299', '1517'],
  ['Malazgirt Meydan Muharebesi hangi yılda yapılmıştır?', '1071', '1176', '1243', '1453'],
  ['Osmanlı Devleti\'nin kurucusu kimdir?', 'Osman Bey', 'Orhan Bey', 'Ertuğrul Gazi', 'I. Murad'],
  ['Türkiye Büyük Millet Meclisi hangi tarihte açılmıştır?', '23 Nisan 1920', '29 Ekim 1923', '19 Mayıs 1919', '30 Ağustos 1922'],
  ['Japonya\'nın başkenti neresidir?', 'Tokyo', 'Kyoto', 'Osaka', 'Seul'],
  ['Avustralya\'nın başkenti neresidir?', 'Kanberra', 'Sidney', 'Melbourne', 'Perth'],
  ['Kanada\'nın başkenti neresidir?', 'Ottava', 'Toronto', 'Vancouver', 'Montreal'],
  ['İnsan vücudundaki en büyük organ hangisidir?', 'Deri', 'Karaciğer', 'Akciğer', 'Beyin'],
  ['Bir futbol takımı sahada kaç oyuncuyla başlar?', '11', '10', '9', '12'],
  ['Satrançta tahta kaç kareden oluşur?', '64', '81', '49', '100'],
  ['Hangi element periyodik tabloda "Fe" sembolüyle gösterilir?', 'Demir', 'Flor', 'Fosfor', 'Fermiyum'],
  ['Altının kimyasal sembolü nedir?', 'Au', 'Ag', 'Al', 'Gd'],
  ['Pi sayısının ilk iki ondalık basamağıyla değeri nedir?', '3,14', '3,41', '2,71', '1,61'],
  ['Dünyanın en uzun nehri olarak kabul edilen nehirlerden biri hangisidir?', 'Nil', 'Tuna', 'Volga', 'Ren'],
  ['Türkiye kaç coğrafi bölgeye ayrılır?', '7', '6', '8', '5'],
  ['Kapadokya hangi ilimizle özdeşleşmiştir?', 'Nevşehir', 'Konya', 'Kayseri', 'Aksaray'],
];

module.exports = {
  id: 'genel',
  name: 'Genel Kültür',
  icon: '🧠',
  description: 'Tarih, bilim, coğrafya ve daha fazlası.',
  generate(count) {
    return pick(BANK, count).map(([text, correct, ...wrong]) => makeQuestion({ text, correct, distractors: wrong }));
  },
};
