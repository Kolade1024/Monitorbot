const fetchJSON = async (url, options = {}) => {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    ...options
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || 'Request failed');
  }
  return res.json();
};

const botStatus = document.getElementById('bot-status');
const lastCheck = document.getElementById('last-check');
const pollInterval = document.getElementById('poll-interval');
const startBtn = document.getElementById('start-btn');
const stopBtn = document.getElementById('stop-btn');
const pollInput = document.getElementById('poll');
const intervalForm = document.getElementById('interval-form');
const subredditForm = document.getElementById('subreddit-form');
const subredditInput = document.getElementById('subreddit-input');
const subredditList = document.getElementById('subreddit-list');
const keywordForm = document.getElementById('keyword-form');
const keywordInput = document.getElementById('keyword-input');
const keywordList = document.getElementById('keyword-list');
const flairForm = document.getElementById('flair-form');
const flairInput = document.getElementById('flair-input');
const flairList = document.getElementById('flair-list');
const logoutBtn = document.getElementById('logout-btn');

const renderList = (items, el, key) => {
  el.innerHTML = '';
  items.forEach((item) => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${item[key]}</span>`;
    const button = document.createElement('button');
    button.textContent = 'Remove';
    button.classList.add('secondary');
    button.addEventListener('click', async () => {
      await fetchJSON(`/api/${el.dataset.type}/${item.id}`, { method: 'DELETE' });
      await refreshStatus();
    });
    li.appendChild(button);
    el.appendChild(li);
  });
};

subredditList.dataset.type = 'subreddits';
keywordList.dataset.type = 'keywords';
flairList.dataset.type = 'flairs';

const refreshStatus = async () => {
  const data = await fetchJSON('/api/status');
  botStatus.textContent = data.running ? 'Running' : 'Stopped';
  lastCheck.textContent = data.last_check_time || 'Never';
  pollInterval.textContent = data.poll_interval_ms;
  pollInput.value = data.poll_interval_ms;
  startBtn.disabled = data.running;
  stopBtn.disabled = !data.running;
  renderList(data.subreddits, subredditList, 'name');
  renderList(data.keywords, keywordList, 'phrase');
  renderList(data.flairs, flairList, 'name');
};

startBtn.addEventListener('click', async () => {
  await fetchJSON('/api/bot/start', { method: 'POST' });
  await refreshStatus();
});

stopBtn.addEventListener('click', async () => {
  await fetchJSON('/api/bot/stop', { method: 'POST' });
  await refreshStatus();
});

intervalForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const value = Number(pollInput.value);
  if (!value || value < 5000) {
    alert('Interval must be at least 5000 ms');
    return;
  }
  await fetchJSON('/api/settings/poll-interval', {
    method: 'POST',
    body: JSON.stringify({ pollInterval: value })
  });
  await refreshStatus();
});

subredditForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  await fetchJSON('/api/subreddits', {
    method: 'POST',
    body: JSON.stringify({ name: subredditInput.value })
  });
  subredditInput.value = '';
  await refreshStatus();
});

keywordForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  await fetchJSON('/api/keywords', {
    method: 'POST',
    body: JSON.stringify({ phrase: keywordInput.value })
  });
  keywordInput.value = '';
  await refreshStatus();
});

flairForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!flairInput.value) return;
  await fetchJSON('/api/flairs', {
    method: 'POST',
    body: JSON.stringify({ name: flairInput.value })
  });
  flairInput.value = '';
  await refreshStatus();
});

logoutBtn.addEventListener('click', async () => {
  await fetchJSON('/auth/logout', { method: 'POST' });
  window.location.href = '/login.html';
});

refreshStatus().catch((err) => {
  console.error(err);
  alert('Failed to load dashboard data.');
});
