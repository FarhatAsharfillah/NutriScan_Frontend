import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { INITIAL_REGISTER_FORM } from '../constants/authContent';
import { registerUser, loginUser } from '../services/authService';

export const useRegisterForm = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState(INITIAL_REGISTER_FORM);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.id]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const password = String(form.password || '');
    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError('Kata sandi harus mengandung kombinasi huruf dan angka (tidak boleh hanya simbol).');
      return;
    }

    setLoading(true);
    try {
      // 1. Register User
      await registerUser({
        ...form,
        target_kalori: Number(form.target_kalori),
        berat_badan: Number(form.berat_badan),
        tinggi_badan: Number(form.tinggi_badan),
        umur: Number(form.umur),
      });

      // 2. Auto-login to obtain token
      const { token, user } = await loginUser({
        email: form.email,
        password: form.password,
      });

      // 3. Update Auth Context
      await login(user, token);

      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registrasi gagal. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return { form, error, loading, handleChange, handleSubmit };
};