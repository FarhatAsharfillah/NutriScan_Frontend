import api from './api';

export const fetchDailyLogs = async (date) => {
  const res = await api.get('/log-konsumsi/daily', {
    params: date ? { date } : undefined,
  });
  return res.data;
};

export const fetchLogsByRange = async (from, to) => {
  const res = await api.get('/log-konsumsi/range', {
    params: { from, to },
  });
  return res.data;
};

export const deleteFoodLog = async (id) => {
  const res = await api.delete(`/log-konsumsi/${id}`);
  return res.data;
};

export const deleteAllFoodLogs = async () => {
  const res = await api.delete('/log-konsumsi');
  return res.data;
};

export const saveFoodLog = async ({ makananId, ukuranPorsi, snapshotBlob }) => {
  const fd = new FormData();
  fd.append('makanan_id', makananId);
  fd.append('ukuran_porsi', ukuranPorsi);

  if (snapshotBlob) {
    fd.append('foto', snapshotBlob, 'snapshot.jpg');
  }

  return api.post('/log-konsumsi', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};