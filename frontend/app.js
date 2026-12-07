const API = window.API_URL;
const list = document.getElementById('plant-list');
const summary = document.getElementById('summary');
const form = document.getElementById('plant-form');

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function daysUntil(date) {
  return Math.ceil((new Date(date) - new Date()) / (24 * 60 * 60 * 1000));
}

async function loadPlants() {
  let plants;
  try {
    const res = await fetch(`${API}/plants`);
    plants = await res.json();
  } catch {
    summary.textContent = '⚠️ Cannot reach the API';
    return;
  }

  const thirsty = plants.filter((p) => p.isThirsty).length;
  summary.textContent = `${plants.length} plants · ${thirsty} need water today`;

  list.innerHTML = plants.length ? '' : '<p class="muted">No plants yet. Add one above.</p>';
  for (const p of plants) {
    const d = daysUntil(p.nextWatering);
    const status = p.isThirsty ? '💧 Needs water!' : `Next watering in ${d} day${d === 1 ? '' : 's'}`;
    const card = document.createElement('div');
    card.className = 'card plant' + (p.isThirsty ? ' thirsty' : '');
    card.innerHTML = `
      <div>
        <strong>${escapeHtml(p.name)}</strong>
        ${p.species ? `<em class="muted"> · ${escapeHtml(p.species)}</em>` : ''}
        <div class="muted">${escapeHtml(p.location || 'No location')} · every ${p.waterEveryDays} days</div>
        <div class="status">${status}</div>
      </div>
      <div class="actions">
        <button class="water">Watered</button>
        <button class="delete">✕</button>
      </div>`;
    card.querySelector('.water').onclick = async () => {
      await fetch(`${API}/plants/${p._id}/water`, { method: 'POST' });
      loadPlants();
    };
    card.querySelector('.delete').onclick = async () => {
      await fetch(`${API}/plants/${p._id}`, { method: 'DELETE' });
      loadPlants();
    };
    list.appendChild(card);
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await fetch(`${API}/plants`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: document.getElementById('name').value,
      species: document.getElementById('species').value,
      location: document.getElementById('location').value,
      waterEveryDays: Number(document.getElementById('every').value)
    })
  });
  if (!res.ok) return alert((await res.json()).error);
  form.reset();
  loadPlants();
});

loadPlants();
