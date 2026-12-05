const { makeQuestion, uniqueQuestions, distractorsFrom } = require('./_util');

// [boşluklu atasözü, eksik kelime]
const DATA = [
  ['Damlaya damlaya ___ olur.', 'göl'],
  ['Sakla samanı, gelir ___.', 'zamanı'],
  ['Ak akçe ___ gün içindir.', 'kara'],
  ['Ayağını yorganına göre ___.', 'uzat'],
  ['Bugünün işini ___ bırakma.', 'yarına'],
  ['Üzüm üzüme baka baka ___.', 'kararır'],
  ['Tatlı dil yılanı ___ çıkarır.', 'deliğinden'],
  ['Sabreden derviş ___ ermiş.', 'muradına'],
  ['Bin bilsen de bir bilene ___.', 'danış'],
  ['Ağaç yaş iken ___.', 'eğilir'],
  ['Acele işe ___ karışır.', 'şeytan'],
  ['Az veren candan, çok veren ___.', 'maldan'],
  ['Balık baştan ___.', 'kokar'],
  ['Dost kara günde ___.', 'belli olur'],
  ['İşleyen demir ___.', 'ışıldar'],
  ['Keskin sirke ___ zarar.', 'küpüne'],
  ['Mum dibine ___ vermez.', 'ışık'],
  ['Sütten ağzı yanan ___ üfleyerek yer.', 'yoğurdu'],
  ['Söz gümüşse sükût ___.', 'altındır'],
  ['Bir elin nesi var, iki elin ___.', 'sesi var'],
  ['Akıl akıldan ___.', 'üstündür'],
  ['Komşu komşunun ___ muhtaçtır.', 'külüne'],
  ['Gülme komşuna, gelir ___.', 'başına'],
  ['Su testisi su yolunda ___.', 'kırılır'],
  ['Ateş düştüğü yeri ___.', 'yakar'],
].map(([text, word]) => ({ text, word }));

module.exports = {
  id: 'atasozu',
  name: 'Atasözleri',
  icon: '📜',
  description: 'Boşluğu doğru kelimeyle doldur.',
  generate(count) {
    return uniqueQuestions(count, () => {
      const p = DATA[Math.floor(Math.random() * DATA.length)];
      return makeQuestion({
        text: `Boşluğa ne gelir? "${p.text}"`,
        correct: p.word,
        distractors: distractorsFrom(DATA, p, 3, (x) => x.word).map((x) => x.word),
      });
    });
  },
};
