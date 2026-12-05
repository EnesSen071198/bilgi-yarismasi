const { makeQuestion, uniqueQuestions, distractorsFrom } = require('./_util');

const DATA = [
  ['Türkiye', 'Ankara'], ['Almanya', 'Berlin'], ['Fransa', 'Paris'], ['İtalya', 'Roma'], ['İspanya', 'Madrid'],
  ['Portekiz', 'Lizbon'], ['Birleşik Krallık', 'Londra'], ['İrlanda', 'Dublin'], ['Hollanda', 'Amsterdam'], ['Belçika', 'Brüksel'],
  ['İsviçre', 'Bern'], ['Avusturya', 'Viyana'], ['Yunanistan', 'Atina'], ['Bulgaristan', 'Sofya'], ['Romanya', 'Bükreş'],
  ['Macaristan', 'Budapeşte'], ['Polonya', 'Varşova'], ['Çekya', 'Prag'], ['İsveç', 'Stockholm'], ['Norveç', 'Oslo'],
  ['Finlandiya', 'Helsinki'], ['Danimarka', 'Kopenhag'], ['Ukrayna', 'Kiev'], ['Rusya', 'Moskova'], ['Azerbaycan', 'Bakü'],
  ['Gürcistan', 'Tiflis'], ['Kazakistan', 'Astana'], ['Özbekistan', 'Taşkent'], ['Kırgızistan', 'Bişkek'], ['Türkmenistan', 'Aşkabat'],
  ['İran', 'Tahran'], ['Irak', 'Bağdat'], ['Suudi Arabistan', 'Riyad'], ['Mısır', 'Kahire'], ['Fas', 'Rabat'],
  ['Kenya', 'Nairobi'], ['Etiyopya', 'Addis Ababa'], ['Nijerya', 'Abuja'], ['Hindistan', 'Yeni Delhi'], ['Pakistan', 'İslamabad'],
  ['Çin', 'Pekin'], ['Japonya', 'Tokyo'], ['Güney Kore', 'Seul'], ['Endonezya', 'Cakarta'], ['Tayland', 'Bangkok'],
  ['Vietnam', 'Hanoi'], ['Filipinler', 'Manila'], ['Avustralya', 'Kanberra'], ['Yeni Zelanda', 'Wellington'], ['Amerika Birleşik Devletleri', 'Washington'],
  ['Kanada', 'Ottava'], ['Meksika', 'Meksiko'], ['Brezilya', 'Brasilia'], ['Arjantin', 'Buenos Aires'], ['Şili', 'Santiago'],
  ['Kolombiya', 'Bogota'], ['Peru', 'Lima'], ['Küba', 'Havana'], ['KKTC', 'Lefkoşa'], ['Arnavutluk', 'Tiran'],
  ['Sırbistan', 'Belgrad'], ['Bosna-Hersek', 'Saraybosna'], ['Kuzey Makedonya', 'Üsküp'],
].map(([country, capital]) => ({ country, capital }));

module.exports = {
  id: 'baskent',
  name: 'Başkentler',
  icon: '🏛️',
  description: 'Ülke ve başkent eşleştirme.',
  generate(count) {
    return uniqueQuestions(count, () => {
      const c = DATA[Math.floor(Math.random() * DATA.length)];
      const others = distractorsFrom(DATA, c, 3, (x) => x.country);
      return Math.random() < 0.65
        ? makeQuestion({ text: `${c.country} ülkesinin başkenti neresidir?`, correct: c.capital, distractors: others.map((x) => x.capital) })
        : makeQuestion({ text: `${c.capital} hangi ülkenin başkentidir?`, correct: c.country, distractors: others.map((x) => x.country) });
    });
  },
};
