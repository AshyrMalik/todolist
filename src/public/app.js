const API_BASE = '';

const el = (id) => document.getElementById(id);
const state = {
  token: localStorage.getItem('token') || null,
  user: JSON.parse(localStorage.getItem('user') || 'null'),
};

function setAuth(token, user) {
  state.token = token;
  state.user = user;
  if (token) localStorage.setItem('token', token); else localStorage.removeItem('token');
  if (user) localStorage.setItem('user', JSON.stringify(user)); else localStorage.removeItem('user');
  render();
}

function showMessage(msg, isError = true) {
  const m = el('auth-message');
  m.style.color = isError ? '#fca5a5' : '#a7f3d0';
  m.textContent = msg || '';
}

async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

function render() {
  const authSection = el('auth-section');
  const appSection = el('app-section');
  const userEmail = el('user-email');

  if (state.token && state.user) {
    authSection.classList.add('hidden');
    appSection.classList.remove('hidden');
    userEmail.textContent = state.user.email;
    loadTodos();
  } else {
    authSection.classList.remove('hidden');
    appSection.classList.add('hidden');
    showMessage('');
  }
}

async function loadTodos() {
  try {
    const list = await api('/api/todos');
    const ul = el('todo-list');
    ul.innerHTML = '';
    list.forEach((t) => {
      const li = document.createElement('li');

      const left = document.createElement('div');
      left.className = 'todo-left';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = !!t.completed;
      checkbox.addEventListener('change', async () => {
        await api(`/api/todos/${t._id}`, { method: 'PUT', body: { completed: checkbox.checked } });
        loadTodos();
      });

      const span = document.createElement('span');
      span.className = 'todo-title' + (t.completed ? ' completed' : '');
      span.textContent = t.title;

      left.appendChild(checkbox);
      left.appendChild(span);

      const right = document.createElement('div');

      const editBtn = document.createElement('button');
      editBtn.textContent = 'Edit';
      editBtn.className = 'secondary';
      editBtn.addEventListener('click', async () => {
        const newTitle = prompt('Edit title', t.title);
        if (newTitle && newTitle.trim()) {
          await api(`/api/todos/${t._id}`, { method: 'PUT', body: { title: newTitle.trim() } });
          loadTodos();
        }
      });

      const delBtn = document.createElement('button');
      delBtn.textContent = 'Delete';
      delBtn.className = 'danger';
      delBtn.addEventListener('click', async () => {
        if (confirm('Delete this todo?')) {
          await api(`/api/todos/${t._id}`, { method: 'DELETE' });
          loadTodos();
        }
      });

      right.appendChild(editBtn);
      right.appendChild(delBtn);

      li.appendChild(left);
      li.appendChild(right);

      ul.appendChild(li);
    });
  } catch (e) {
    console.error(e);
  }
}

function setupAuthUI() {
  const tabLogin = el('tab-login');
  const tabSignup = el('tab-signup');
  const loginForm = el('login-form');
  const signupForm = el('signup-form');

  tabLogin.addEventListener('click', () => {
    tabLogin.classList.add('active');
    tabSignup.classList.remove('active');
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
  });

  tabSignup.addEventListener('click', () => {
    tabSignup.classList.add('active');
    tabLogin.classList.remove('active');
    signupForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showMessage('');
    const email = el('login-email').value.trim();
    const password = el('login-password').value.trim();
    try {
      const { token, user } = await api('/api/auth/login', { method: 'POST', body: { email, password } });
      setAuth(token, user);
    } catch (err) {
      showMessage(err.message || 'Login failed');
    }
  });

  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showMessage('');
    const name = el('signup-name').value.trim();
    const email = el('signup-email').value.trim();
    const password = el('signup-password').value.trim();
    try {
      const { token, user } = await api('/api/auth/signup', { method: 'POST', body: { name, email, password } });
      setAuth(token, user);
    } catch (err) {
      showMessage(err.message || 'Signup failed');
    }
  });
}

function setupAppUI() {
  el('logout-btn').addEventListener('click', () => setAuth(null, null));
  el('todo-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = el('todo-title').value.trim();
    if (!title) return;
    await api('/api/todos', { method: 'POST', body: { title } });
    el('todo-title').value = '';
    loadTodos();
  });
}

window.addEventListener('DOMContentLoaded', () => {
  setupAuthUI();
  setupAppUI();
  render();
});
