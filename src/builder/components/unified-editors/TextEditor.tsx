import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface TextEditorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  className?: string;
}

export function TextEditor({ 
  label, 
  value, 
  onChange, 
  placeholder, 
  multiline = false, 
  rows = 3,
  className 
}: TextEditorProps) {
  return (
    <div className={className}>
      <Label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </Label>
      {multiline ? (
        <Textarea
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder={placeholder}
        />
      ) : (
        <Input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder={placeholder}
        />
      )}
    </div>
  );
}