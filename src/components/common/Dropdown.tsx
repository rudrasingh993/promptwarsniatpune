interface DropdownOption<T extends string> {
  value: T;
  label: string;
}

interface DropdownProps<T extends string> {
  label: string;
  value: T;
  options: DropdownOption<T>[];
  onChange: (value: T) => void;
  id?: string;
  className?: string;
}

export function Dropdown<T extends string>({
  label,
  value,
  options,
  onChange,
  id,
  className = "",
}: DropdownProps<T>) {
  const selectId = id ?? `dropdown-${label.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <div className={className}>
      <label
        htmlFor={selectId}
        className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
      >
        {label}
      </label>
      <select
        id={selectId}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
