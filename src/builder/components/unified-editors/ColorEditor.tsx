interface ColorEditorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function ColorEditor({ label, value, onChange, className }: ColorEditorProps) {
  return (
    <div className={className}>
      <label className="block text-xs text-gray-600 mb-1">
        {label}
      </label>
      <input
        type="color"
        value={value || "#000000"}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 border border-gray-300 rounded-md"
      />
    </div>
  );
}