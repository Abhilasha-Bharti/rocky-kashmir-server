export const addDaysToDate = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

export const isDateInPast = (date: Date): boolean => {
  return new Date() > date;
};

export const formatIsoDateToYMD = (date: Date): string => {
  return date.toISOString().split('T')[0];
};
