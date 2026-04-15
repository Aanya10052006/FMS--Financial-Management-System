const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 9000);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    return await response.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function saveUserProfile(profile) {
  const data = await request('/user', {
    method: 'POST',
    body: JSON.stringify(profile)
  });
  return data.userData || null;
}

export async function fetchUserProfile() {
  const data = await request('/user');
  return data.userData || null;
}

export async function fetchAnalysis(profile) {
  const data = await request('/analyze', {
    method: 'POST',
    body: JSON.stringify(profile || {})
  });

  return data.analysis || null;
}

export async function fetchRecommendations(profile) {
  const data = await request('/recommend', {
    method: 'POST',
    body: JSON.stringify(profile || {})
  });

  return {
    analysis: data.analysis || null,
    recommendations: Array.isArray(data.recommendations) ? data.recommendations : []
  };
}

export async function fetchChatReply(question, userData) {
  const data = await request('/chat', {
    method: 'POST',
    body: JSON.stringify({ question, userData })
  });

  return data.response || '';
}

export async function checkApiHealth() {
  return request('/health');
}
