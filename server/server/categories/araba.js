const { makeQuestion, uniqueQuestions, distractorsFrom, pick } = require('./_util');

// Marka logoları telifli/tescilli olduğu için kullanılmaz; sorular metin tabanlıdır.
// İleride lisanslı görsel eklenirse soru nesnesine `image` alanı verilebilir.
const BRANDS = [
  ['Toyota', 'Japonya', ['Corolla', 'Camry', 'RAV4', 'Yaris', 'C-HR']],
  ['Honda', 'Japonya', ['Civic', 'Accord', 'CR-V', 'Jazz']],
  ['Nissan', 'Japonya', ['Qashqai', 'Juke', 'Micra', 'X-Trail']],
  ['Mazda', 'Japonya', ['MX-5', 'CX-5']],
  ['Subaru', 'Japonya', ['Impreza', 'Forester', 'Outback']],
  ['Mitsubishi', 'Japonya', ['Lancer', 'Outlander', 'L200']],
  ['Suzuki', 'Japonya', ['Swift', 'Vitara', 'Jimny']],
  ['Hyundai', 'Güney Kore', ['i20', 'Tucson', 'Elantra', 'Santa Fe']],
  ['Kia', 'Güney Kore', ['Sportage', 'Picanto', 'Ceed', 'Rio']],
  ['Volkswagen', 'Almanya', ['Golf', 'Passat', 'Polo', 'Tiguan']],
  ['BMW', 'Almanya', ['X5', 'M3', 'i3']],
  ['Audi', 'Almanya', ['A4', 'Q7', 'TT']],
  ['Opel', 'Almanya', ['Astra', 'Corsa', 'Insignia']],
  ['Porsche', 'Almanya', ['911', 'Cayenne', 'Panamera', 'Taycan']],
  ['Renault', 'Fransa', ['Clio', 'Megane', 'Symbol', 'Captur']],
  ['Peugeot', 'Fransa', ['208', '3008', 'Partner']],
  ['Citroën', 'Fransa', ['C3', 'C4', 'Berlingo']],
  ['Fiat', 'İtalya', ['Egea', 'Doblo', 'Punto', '500']],
  ['Ferrari', 'İtalya', ['F40', 'Enzo', 'Roma']],
  ['Lamborghini', 'İtalya', ['Aventador', 'Huracán', 'Urus']],
  ['Alfa Romeo', 'İtalya', ['Giulia', 'Stelvio', 'Giulietta']],
  ['Ford', 'ABD', ['Focus', 'Fiesta', 'Mustang', 'Transit']],
  ['Chevrolet', 'ABD', ['Camaro', 'Corvette', 'Cruze']],
  ['Tesla', 'ABD', ['Model S', 'Model 3', 'Model Y']],
  ['Jeep', 'ABD', ['Wrangler', 'Cherokee', 'Renegade']],
  ['Volvo', 'İsveç', ['XC90', 'XC60', 'S60']],
  ['Skoda', 'Çekya', ['Octavia', 'Superb', 'Fabia']],
  ['Dacia', 'Romanya', ['Duster', 'Sandero', 'Logan']],
  ['Seat', 'İspanya', ['Leon', 'Ibiza', 'Ateca']],
  ['Togg', 'Türkiye', ['T10X', 'T10F']],
  ['Land Rover', 'Birleşik Krallık', ['Defender', 'Discovery']],
  ['Aston Martin', 'Birleşik Krallık', ['DB11', 'Vantage']],
].map(([brand, country, models]) => ({ brand, country, models }));

const COUNTRIES = [...new Set(BRANDS.map((b) => b.country))];

function modelToBrand() {
  const b = BRANDS[Math.floor(Math.random() * BRANDS.length)];
  const model = pick(b.models, 1)[0];
  return makeQuestion({
    text: `"${model}" hangi otomobil markasının modelidir?`,
    correct: b.brand,
    distractors: distractorsFrom(BRANDS, b, 3, (x) => x.brand).map((x) => x.brand),
  });
}

function brandToCountry() {
  const b = BRANDS[Math.floor(Math.random() * BRANDS.length)];
  return makeQuestion({
    text: `${b.brand} hangi ülke kökenli bir otomobil markasıdır?`,
    correct: b.country,
    distractors: pick(COUNTRIES.filter((c) => c !== b.country), 3),
  });
}

function countryToBrand() {
  const b = BRANDS[Math.floor(Math.random() * BRANDS.length)];
  const wrong = pick(BRANDS.filter((x) => x.country !== b.country), 3).map((x) => x.brand);
  return makeQuestion({
    text: `Aşağıdakilerden hangisi ${b.country} kökenli bir markadır?`,
    correct: b.brand,
    distractors: wrong,
  });
}

module.exports = {
  id: 'araba',
  name: 'Araba Markaları',
  icon: '🏎️',
  description: 'Modeller, markalar ve menşe ülkeler.',
  generate(count) {
    const gens = [modelToBrand, modelToBrand, brandToCountry, countryToBrand];
    return uniqueQuestions(count, () => gens[Math.floor(Math.random() * gens.length)]());
  },
};
