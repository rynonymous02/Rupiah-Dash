import type { StepDateInfo, YearData } from '@/types/game';

export const HISTORICAL_YEARS: YearData[] = [
  { year: 1997, rate: 2450, era: 'Pra-Krisis', volatile: false, alert: '' },
  { year: 1998, rate: 14800, era: 'Krismon!', volatile: true, alert: 'Krismon 1998! Volatilitas ekstrem!' },
  { year: 1999, rate: 7850, era: 'Rebound', volatile: false, alert: '' },
  { year: 2000, rate: 8420, era: 'Pemulihan', volatile: false, alert: '' },
  { year: 2001, rate: 10260, era: 'Tekanan Politik', volatile: true, alert: 'Volatile market! Some candles are moving' },
  { year: 2002, rate: 9310, era: 'Stabilisasi', volatile: false, alert: '' },
  { year: 2003, rate: 8570, era: 'Penguatan', volatile: false, alert: '' },
  { year: 2004, rate: 8930, era: 'Konsolidasi', volatile: false, alert: '' },
  { year: 2005, rate: 9700, era: 'Kenaikan BBM', volatile: true, alert: 'Volatile market! Some candles are moving' },
  { year: 2006, rate: 9160, era: 'Stabil', volatile: false, alert: '' },
  { year: 2007, rate: 9140, era: 'Boom Komoditas', volatile: false, alert: '' },
  { year: 2008, rate: 10950, era: 'Krisis Global', volatile: true, alert: 'Krisis Global 2008! Some candles are moving' },
  { year: 2009, rate: 9400, era: 'Pemulihan Cepat', volatile: false, alert: '' },
  { year: 2010, rate: 9080, era: 'Ekspansi', volatile: false, alert: '' },
  { year: 2011, rate: 8770, era: 'Rupiah Kuat', volatile: false, alert: '' },
  { year: 2012, rate: 9380, era: 'Defisit Neraca', volatile: false, alert: '' },
  { year: 2013, rate: 12180, era: 'Taper Tantrum', volatile: true, alert: 'Taper Tantrum! Some candles are moving' },
  { year: 2014, rate: 12440, era: 'Transisi', volatile: true, alert: '' },
  { year: 2015, rate: 13790, era: 'Devaluasi Yuan', volatile: true, alert: 'Volatile market! Some candles are moving' },
  { year: 2016, rate: 13430, era: 'Tax Amnesty', volatile: false, alert: '' },
  { year: 2017, rate: 13540, era: 'Stabil', volatile: false, alert: '' },
  { year: 2018, rate: 14480, era: 'Perang Dagang', volatile: true, alert: 'Perang Dagang! Some candles are moving' },
  { year: 2019, rate: 13900, era: 'Reda', volatile: false, alert: '' },
  { year: 2020, rate: 14900, era: 'Pandemi COVID', volatile: true, alert: 'Pandemi 2020! Volatile market!' },
  { year: 2021, rate: 14270, era: 'Pemulihan', volatile: false, alert: '' },
  { year: 2022, rate: 15570, era: 'Suku Bunga Fed', volatile: true, alert: 'Volatile market! Some candles are moving' },
  { year: 2023, rate: 15410, era: 'Tahan Suku Bunga', volatile: true, alert: '' },
  { year: 2024, rate: 16160, era: 'Tekanan Global', volatile: true, alert: 'Volatile market! Some candles are moving' },
  { year: 2025, rate: 16850, era: 'Transisi 2025', volatile: true, alert: 'Speed Up! Memasuki 2025!' },
  { year: 2026, rate: 18250, era: 'Mode Ekstrem', volatile: true, alert: 'Speed Up! Memasuki Tahun 2026!' },
];

export const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
] as const;

export const STEPS_PER_YEAR = 24; // 1 candlestick = 15 days

export function getYearData(index: number): YearData {
  if (index < HISTORICAL_YEARS.length) {
    return HISTORICAL_YEARS[index];
  }
  const extra = index - (HISTORICAL_YEARS.length - 1);
  return {
    year: 2026 + extra,
    rate: 18250 + extra * 650,
    era: 'Endless Mode',
    volatile: true,
    alert: 'Endless Market! Extreme volatility!',
  };
}

export function getStepDateInfo(stepIdx: number): StepDateInfo {
  const safeStep = Math.max(0, stepIdx);
  const yearIdx = Math.floor(safeStep / STEPS_PER_YEAR);
  const stepInYear = safeStep % STEPS_PER_YEAR;
  const monthIdx = Math.floor(stepInYear / 2);
  const day = stepInYear % 2 === 0 ? 1 : 16;
  const yrObj = getYearData(yearIdx);
  const shortYear = String(yrObj.year).slice(-2);
  const isNewYear = monthIdx === 0 && day === 1;

  return {
    yearIdx,
    year: yrObj.year,
    era: yrObj.era,
    volatile: yrObj.volatile,
    alert: yrObj.alert,
    monthIdx,
    day,
    isNewYear,
    shortLabel: `${day} ${MONTH_NAMES[monthIdx]} '${shortYear}`,
    fullDate: `${day} ${MONTH_NAMES[monthIdx]} ${yrObj.year}`,
  };
}

export function getInterpolatedRate(stepFloat: number): number {
  const yrFloat = Math.max(0, stepFloat / STEPS_PER_YEAR);
  const idx0 = Math.floor(yrFloat);
  const frac = yrFloat - idx0;
  const r0 = getYearData(idx0).rate;
  const r1 = getYearData(idx0 + 1).rate;
  return r0 + (r1 - r0) * frac;
}
