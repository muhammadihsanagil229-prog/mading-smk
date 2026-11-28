export interface MonthConfig {
  monthIndex: number; // 0 = Jan ... 11 = Dec
  label: string;
  name: string;
  shortName: string;
  daysInMonth: number;
  startOffset: number; // Monday=0 ... Sunday=6 for 2026
  prevMonthName: string;
  prevMonthDays: number;
  nextMonthShort: string;
}

export const MONTHS_2026: MonthConfig[] = [
  {
    monthIndex: 0,
    label: 'Januari 2026',
    name: 'Januari',
    shortName: 'Jan',
    daysInMonth: 31,
    startOffset: 3, // Thu
    prevMonthName: 'Desember',
    prevMonthDays: 31,
    nextMonthShort: 'Feb',
  },
  {
    monthIndex: 1,
    label: 'Februari 2026',
    name: 'Februari',
    shortName: 'Feb',
    daysInMonth: 28,
    startOffset: 6, // Sun
    prevMonthName: 'Januari',
    prevMonthDays: 31,
    nextMonthShort: 'Mar',
  },
  {
    monthIndex: 2,
    label: 'Maret 2026',
    name: 'Maret',
    shortName: 'Mar',
    daysInMonth: 31,
    startOffset: 6, // Sun
    prevMonthName: 'Februari',
    prevMonthDays: 28,
    nextMonthShort: 'Apr',
  },
  {
    monthIndex: 3,
    label: 'April 2026',
    name: 'April',
    shortName: 'Apr',
    daysInMonth: 30,
    startOffset: 2, // Wed
    prevMonthName: 'Maret',
    prevMonthDays: 31,
    nextMonthShort: 'Mei',
  },
  {
    monthIndex: 4,
    label: 'Mei 2026',
    name: 'Mei',
    shortName: 'Mei',
    daysInMonth: 31,
    startOffset: 4, // Fri
    prevMonthName: 'April',
    prevMonthDays: 30,
    nextMonthShort: 'Jun',
  },
  {
    monthIndex: 5,
    label: 'Juni 2026',
    name: 'Juni',
    shortName: 'Jun',
    daysInMonth: 30,
    startOffset: 0, // Mon
    prevMonthName: 'Mei',
    prevMonthDays: 31,
    nextMonthShort: 'Jul',
  },
  {
    monthIndex: 6,
    label: 'Juli 2026',
    name: 'Juli',
    shortName: 'Jul',
    daysInMonth: 31,
    startOffset: 2, // Wed
    prevMonthName: 'Juni',
    prevMonthDays: 30,
    nextMonthShort: 'Agu',
  },
  {
    monthIndex: 7,
    label: 'Agustus 2026',
    name: 'Agustus',
    shortName: 'Agu',
    daysInMonth: 31,
    startOffset: 5, // Sat
    prevMonthName: 'Juli',
    prevMonthDays: 31,
    nextMonthShort: 'Sep',
  },
  {
    monthIndex: 8,
    label: 'September 2026',
    name: 'September',
    shortName: 'Sep',
    daysInMonth: 30,
    startOffset: 1, // Tue
    prevMonthName: 'Agustus',
    prevMonthDays: 31,
    nextMonthShort: 'Okt',
  },
  {
    monthIndex: 9,
    label: 'Oktober 2026',
    name: 'Oktober',
    shortName: 'Okt',
    daysInMonth: 31,
    startOffset: 3, // Thu
    prevMonthName: 'September',
    prevMonthDays: 30,
    nextMonthShort: 'Nov',
  },
  {
    monthIndex: 10,
    label: 'November 2026',
    name: 'November',
    shortName: 'Nov',
    daysInMonth: 30,
    startOffset: 6, // Sun
    prevMonthName: 'Oktober',
    prevMonthDays: 31,
    nextMonthShort: 'Des',
  },
  {
    monthIndex: 11,
    label: 'Desember 2026',
    name: 'Desember',
    shortName: 'Des',
    daysInMonth: 31,
    startOffset: 1, // Tue
    prevMonthName: 'November',
    prevMonthDays: 30,
    nextMonthShort: 'Jan',
  },
];

export const MONTH_NAME_TO_INDEX: Record<string, number> = MONTHS_2026.reduce(
  (acc, m) => {
    acc[m.name] = m.monthIndex;
    return acc;
  },
  {} as Record<string, number>
);
