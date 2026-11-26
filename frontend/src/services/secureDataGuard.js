export function requireAuthSession() {
  const token = localStorage.getItem('ecommerce_token');
  const rawUser = localStorage.getItem('ecommerce_user');

  if (!token || !rawUser) {
    throw new Error('Acceso denegado: inicia sesión para acceder a los datos.');
  }

  return {
    token,
    user: JSON.parse(rawUser),
  };
}

export async function secureFetch(url, options = {}) {
  const { token } = requireAuthSession();

  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem('ecommerce_token');
    localStorage.removeItem('ecommerce_user');
    window.location.href = '/login';
    throw new Error('Sesión no autorizada.');
  }

  return res;
}

export async function loadProtectedMock(mockProvider) {
  requireAuthSession();
  return typeof mockProvider === 'function' ? await mockProvider() : mockProvider;
}