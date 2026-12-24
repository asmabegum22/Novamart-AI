import { API_CONFIG } from './config.js';

const LOCAL_USERS_KEY = 'novamart_local_users_v1';

function loadLocalUsers() {
  try {
    const data = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveLocalUsers(users) {
  try {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore storage errors
  }
}

/**
 * Authenticates via DummyJSON live Auth API first (e.g., emilys / emilyspass),
 * and also checks locally registered accounts.
 */
export async function loginUser({ username, password }) {
  const cleanUser = (username || '').trim();
  const cleanPass = password || '';

  if (!cleanUser || !cleanPass) {
    throw new Error('Please enter both username/email and password.');
  }

  // Check locally registered accounts first
  const localUsers = loadLocalUsers();
  const matchedLocal = localUsers.find(
    (u) =>
      (u.email.toLowerCase() === cleanUser.toLowerCase() ||
        u.username.toLowerCase() === cleanUser.toLowerCase()) &&
      u.password === cleanPass
  );
  if (matchedLocal) {
    return {
      user: {
        id: matchedLocal.id,
        firstName: matchedLocal.firstName,
        lastName: matchedLocal.lastName,
        username: matchedLocal.username,
        email: matchedLocal.email,
        authMode: 'local',
      },
      token: `nm-local-${Date.now()}`,
    };
  }

  // Try DummyJSON live REST API authentication
  try {
    const res = await fetch(`${API_CONFIG.productsBaseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: cleanUser,
        password: cleanPass,
        expiresInMins: 60,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(
        errData.message || 'Invalid credentials. Try demo login: emilys / emilyspass'
      );
    }

    const data = await res.json();
    return {
      user: {
        id: data.id,
        firstName: data.firstName,
        lastName: data.lastName,
        username: data.username,
        email: data.email,
        image: data.image,
        authMode: 'api',
      },
      token: data.accessToken || data.token,
    };
  } catch (err) {
    throw new Error(
      err.message || 'Unable to sign in right now. Please try again.'
    );
  }
}

export async function signupUser({ firstName, lastName, email, password }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!firstName?.trim() || !cleanEmail || !password || password.length < 6) {
    throw new Error('Enter your name, valid email, and a password (6+ chars).');
  }

  const users = loadLocalUsers();
  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    throw new Error('An account with this email already exists.');
  }

  const username = cleanEmail.split('@')[0];
  const newUser = {
    id: `local-${Date.now()}`,
    firstName: firstName.trim(),
    lastName: (lastName || '').trim(),
    username,
    email: cleanEmail,
    password,
  };

  saveLocalUsers([...users, newUser]);

  return {
    user: {
      id: newUser.id,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      username: newUser.username,
      email: newUser.email,
      authMode: 'local',
    },
    token: `nm-local-${Date.now()}`,
  };
}
