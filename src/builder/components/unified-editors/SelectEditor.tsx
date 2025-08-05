import { Label } from "@/components/ui/label";

interface SelectOption {
  value: string | number;
  label: string;
}

interface SelectEditorProps {
  label: string;
  value: string | number;
  options: SelectOption[];
  onChange: (value: string | number) => void;
  className?: string;
}

export function SelectEditor({ label, value, options, onChange, className }: SelectEditorProps) {
  return (
    <div className={className}>
      <Label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </Label>
      <select
        value={value}
        onChange={(e) => {
          const val = e.target.value;
          // Try to parse as number if it looks like a number
          const numVal = Number(val);
          onChange(isNaN(numVal) ? val : numVal);
        }}
        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}