import api from './api';

export const registerUser = async (payload) => {
  return api.post('/auth/register', payload);
};

export const loginUser = async (credentials) => {
  const res = await api.post('/auth/login', credentials);
  return res.data;
};

export const fetchProfile = async () => {
  return api.get('/auth/me');
};

export const updateUserProfile = async (payload) => {
  return api.put('/auth/profile', payload);
};

export const changeUserPassword = async ({ oldPassword, newPassword }) => {
  const res = await api.put('/auth/password', {
    oldPassword,
    newPassword,
  });
  return res.data;
};

export const syncGuestData = async (logIds, token) => {
  return api.post(
    '/auth/sync-guest-data',
    { logIds },
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
};