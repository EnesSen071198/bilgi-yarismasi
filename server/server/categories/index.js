/**
 * Kategori kayıt defteri.
 * Yeni kategori eklemek için bu klasöre `id, name, icon, description, generate(count)`
 * dışa aktaran bir dosya koyman yeterli; otomatik yüklenir. ("_" ile başlayanlar atlanır.)
 *
 * generate(count) => [{ text, image?, options: [{text, img?}], answerIndex }]
 */
const fs = require('fs');
const path = require('path');
const { shuffle } = require('./_util');

const ORDER = ['genel', 'plaka', 'araba', 'baharat', 'bayrak', 'baskent', 'matematik', 'atasozu'];
const categories = new Map();

for (const file of fs.readdirSync(__dirname)) {
  if (!file.endsWith('.js') || file.startsWith('_') || file === 'index.js') continue;
  const cat = require(path.join(__dirname, file));
  if (!cat.id || typeof cat.generate !== 'function') throw new Error(`Geçersiz kategori: ${file}`);
  categories.set(cat.id, cat);
}

// Sanal "Karışık" kategorisi: tüm kategorilerden soru karıştırır.
const mixed = {
  id: 'karisik',
  name: 'Karışık',
  icon: '🎲',
  description: 'Her kategoriden biraz.',
  generate(count) {
    const all = [...categories.values()];
    const qs = [];
    for (let i = 0; i < count; i++) qs.push(...all[i % all.length].generate(1));
    return shuffle(qs);
  },
};

function get(id) {
  return id === 'karisik' ? mixed : categories.get(id);
}

function list() {
  const sorted = [...categories.values()].sort(
    (a, b) => (ORDER.indexOf(a.id) + 1 || 99) - (ORDER.indexOf(b.id) + 1 || 99),
  );
  return [...sorted, mixed].map(({ id, name, icon, description }) => ({ id, name, icon, description }));
}

module.exports = { get, list };
