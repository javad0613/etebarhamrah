import moment from "moment-jalaali";

// Configure moment-jalaali to use Persian
moment.loadPersian({ dialect: "persian-modern" });

/**
 * Format a date to Persian (Jalali) calendar format
 * @param date - Date string or Date object
 * @param format - Format string (jYYYY/jMM/jDD for date, jYYYY/jMM/jDD HH:mm for datetime)
 * @returns Formatted Persian date string
 */
export const formatPersianDate = (date: string | Date, format: string = "jYYYY/jMM/jDD"): string => {
  if (!date) return "—";
  try {
    return moment(date).format(format);
  } catch (error) {
    console.error("Error formatting date:", error);
    return "—";
  }
};

/**
 * Format a date to Persian date and time
 */
export const formatPersianDateTime = (date: string | Date): string => {
  return formatPersianDate(date, "jYYYY/jMM/jDD HH:mm");
};

/**
 * Format a date to Persian date with day name and full month name
 * Example: شنبه ۱۵ اردیبهشت ۱۴۰۳
 */
export const formatPersianDateWithDay = (date: string | Date): string => {
  return formatPersianDate(date, "dddd jD jMMMM jYYYY");
};

/**
 * Format a date to Persian with short format including day name
 * Example: شنبه ۱۵ اردیبهشت
 */
export const formatPersianDateShort = (date: string | Date): string => {
  return formatPersianDate(date, "dddd jD jMMMM");
};
