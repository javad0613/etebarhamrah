import DatePicker from "react-multi-date-picker";
import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian";
import gregorian from "react-date-object/calendars/gregorian";
import persian_fa from "react-date-object/locales/persian_fa";
import "react-multi-date-picker/styles/layouts/mobile.css";
import { Label } from "@/components/ui/label";

interface PersianDatePickerProps {
  label?: string;
  value: string;
  onChange: (date: string) => void;
  placeholder?: string;
}

const toEnglishDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

export function PersianDatePicker({
  label,
  value,
  onChange,
  placeholder = "تاریخ را انتخاب کنید",
}: PersianDatePickerProps) {
  const displayValue = value
    ? new DateObject({
        date: toEnglishDigits(value),
        calendar: gregorian,
        format: "YYYY-MM-DD",
      }).convert(persian)
    : "";

  return (
    <div className="space-y-2">
      {label && <Label>{label}</Label>}

      <DatePicker
        value={displayValue}
        calendar={persian}
        locale={persian_fa}
        calendarPosition="bottom-right"
        format="YYYY/MM/DD"
        placeholder={placeholder}
        inputClass="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base text-right ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:text-sm"
        containerClassName="w-full"
        onChange={(date) => {
          if (!date) {
            onChange("");
            return;
          }

          const gregorianDate = new DateObject(date)
            .convert(gregorian)
            .format("YYYY-MM-DD");

          onChange(toEnglishDigits(gregorianDate));
        }}
      />
    </div>
  );
}