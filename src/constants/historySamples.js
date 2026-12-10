import { Beef, Wheat, Droplets } from 'lucide-react';

export const HISTORY_TABS = ['Hari Ini', 'Minggu Ini', 'Bulan Ini'];

export const WEEKLY_DATA = [
  { day: 'Sen', kkal: 1820, target: 2000 },
  { day: 'Sel', kkal: 2100, target: 2000 },
  { day: 'Rab', kkal: 1650, target: 2000 },
  { day: 'Kam', kkal: 1950, target: 2000 },
  { day: 'Jum', kkal: 2200, target: 2000 },
  { day: 'Sab', kkal: 1750, target: 2000 },
  { day: 'Min', kkal: 1846, target: 2000 },
];

export const MAX_BAR = Math.max(...WEEKLY_DATA.map((d) => d.kkal), 2200);

export const MACROS = [
  { label: 'Protein',     pct: 28, g: 142, color: '#059669', bg: 'bg-[#059669]', icon: Beef },
  { label: 'Karbohidrat', pct: 48, g: 243, color: '#F59E0B', bg: 'bg-[#F59E0B]', icon: Wheat },
  { label: 'Lemak',       pct: 24, g: 62,  color: '#EF4444', bg: 'bg-[#EF4444]', icon: Droplets },
];

export const DUMMY_LOGS = [
  { id: 1, nama_makanan: 'Grilled Chicken Salad', waktu: '12.30 PM', kalori: 385 },
  { id: 2, nama_makanan: 'Oatmeal with Berries',  waktu: '08.00 AM', kalori: 280 },
  { id: 3, nama_makanan: 'Nasi Goreng Telur',     waktu: '07.00 PM', kalori: 520 },
];
