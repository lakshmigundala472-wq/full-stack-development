const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'db.json');
function loadDb() {
  if (!fs.existsSync(dbPath)) return null;
  return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
}
function saveDb(db) {
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
}

function sample(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

const categories = ['Electronics','Home','Garden','Toys','Books','Beauty','Clothing','Sports','Automotive','Grocery','Health','Tools'];
const adjectives = ['Premium','Advanced','Compact','Portable','Smart','Eco','Deluxe','Wireless','Multi-purpose','Ultra','Classic','Pro'];
const items = ['Headphones','Blender','Laptop','Vacuum','Backpack','Watch','Camera','Speaker','Mixer','Shampoo','Sneakers','Drill','Tent','Coffee Maker','Light Bulb','Router','Thermostat','Keyboard','Mouse','Monitor'];

function generateProduct(id) {
  const name = `${sample(adjectives)} ${sample(items)}`;
  const category = sample(categories);
  const price = Math.round((5 + Math.random() * 995) * 100) / 100; // 5.00 - 1000.00
  const stock = Math.floor(Math.random() * 200);
  const description = `${name} — high quality ${category.toLowerCase()} product from CodeAlpha. Ideal for everyday use and built to last.`;
  const image = `https://via.placeholder.com/320x240?text=${encodeURIComponent(name)}`;
  const logoText = name
    .split(' ')
    .map(word => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const logo = `https://via.placeholder.com/64?text=${encodeURIComponent(logoText)}`;
  return { id, name, category, price, description, stock, image, logo };
}

function main() {
  let db = loadDb();
  if (!db) {
    db = { products: [], users: [], orders: [], posts: [], comments: [] };
  }
  const existingIds = new Set(db.products.map(p => p.id));
  let nextId = db.products.length ? Math.max(...db.products.map(p => p.id)) + 1 : 1;

  const toAdd = 200; // add 200 products
  for (let i = 0; i < toAdd; i++) {
    const prod = generateProduct(nextId);
    db.products.push(prod);
    nextId += 1;
  }

  saveDb(db);
  console.log(`Added ${toAdd} products, new total: ${db.products.length}`);
}

main();
