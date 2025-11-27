const baseUrl = '/api/resources';
const resourcesDiv = document.getElementById('resources');
const form = document.getElementById('resourceForm');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const clearBtn = document.getElementById('clearBtn');

async function fetchResources(q = '') {
  const url = q ? `${baseUrl}?q=${encodeURIComponent(q)}` : baseUrl;
  const res = await fetch(url);
  const data = await res.json();
  renderResources(data);
}

function renderResources(items) {
  resourcesDiv.innerHTML = '';
  if (!items.length) {
    resourcesDiv.innerHTML = '<p>No resources found.</p>';
    return;
  }
  items.forEach(item => {
    const el = document.createElement('div');
    el.className = 'resource';
    el.innerHTML = `
      <h3>${escapeHtml(item.title)}</h3>
      <p><strong>Type:</strong> ${item.type || '—'} | <strong>Location:</strong> ${item.location || '—'}</p>
      <p>${escapeHtml(item.description || '')}</p>
      <button data-id="${item._id}" class="deleteBtn">Delete</button>
    `;
    resourcesDiv.appendChild(el);
  });
}

function escapeHtml(text) {
  return text ? text.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) : '';
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    title: document.getElementById('title').value,
    type: document.getElementById('type').value,
    location: document.getElementById('location').value,
    description: document.getElementById('description').value,
  };
  await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  form.reset();
  fetchResources();
});

resourcesDiv.addEventListener('click', async (e) => {
  if (e.target.classList.contains('deleteBtn')) {
    const id = e.target.dataset.id;
    await fetch(`${baseUrl}/${id}`, { method: 'DELETE' });
    fetchResources();
  }
});

searchBtn.addEventListener('click', () => fetchResources(searchInput.value));
clearBtn.addEventListener('click', () => { searchInput.value=''; fetchResources(); });

// initial load
fetchResources();
