const API_BASE = 'http://localhost:3001/api';

function el(tag, className, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  children.forEach(c => node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
  return node;
}

function gameCard(game) {
  const card = el('div', 'card');
  const img = el('img');
  img.src = game.thumbnail || 'https://via.placeholder.com/320x200?text=Game';
  img.alt = game.title;
  img.style.width = '100%';
  img.style.borderRadius = '6px';
  const title = el('div');
  title.textContent = game.title;
  title.style.marginTop = '6px';
  title.style.fontWeight = '600';
  card.appendChild(img);
  card.appendChild(title);
  card.onclick = () => window.alert('TODO: 跳转到详情页 ID=' + game.id);
  return card;
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('network error');
  return await res.json();
}

async function loadCategories() {
  try {
    const ret = await fetchJson(`${API_BASE}/categories`);
    const chips = document.getElementById('category-chips');
    chips.innerHTML = '';
    ret.data.forEach(c => {
      const chip = el('div', 'chip', [c.name]);
      chips.appendChild(chip);
    });
  } catch (e) {
    console.error(e);
  }
}

async function loadFeatured() {
  try {
    const ret = await fetchJson(`${API_BASE}/games?isFeatured=true&page=1&pageSize=12`);
    const list = document.getElementById('featured-list');
    list.innerHTML = '';
    ret.data.list.forEach(g => list.appendChild(gameCard(g)));
  } catch (e) {
    console.error(e);
  }
}

async function loadLatest() {
  try {
    const ret = await fetchJson(`${API_BASE}/games?page=1&pageSize=12`);
    const list = document.getElementById('latest-list');
    list.innerHTML = '';
    ret.data.list.forEach(g => list.appendChild(gameCard(g)));
  } catch (e) {
    console.error(e);
  }
}

async function bootstrap() {
  await Promise.all([loadCategories(), loadFeatured(), loadLatest()]);
}

bootstrap();


