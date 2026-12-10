import api from './api';

export const fetchFoodList = async () => {
  let res;
  try {
    res = await api.get('/makanan/foods');
  } catch {
    res = await api.get('/makanan');
  }
  return res.data?.data || res.data || [];
};

export const scanFoodImage = async (blob) => {
  const fd = new FormData();
  fd.append('image', blob, 'snapshot.jpg');
  const res = await api.post('/makanan/scan', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 180000,
  });
  return res.data?.data;
};
