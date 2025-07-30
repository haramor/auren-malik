import React from "react";
import { Button } from "@/components/ui/button";
import { ImageUpload } from "@/components/ui/image-upload";

// Text input with optional show/hide toggle
interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  showToggle?: boolean;
  showValue?: boolean;
  onToggleChange?: (show: boolean) => void;
  rows?: number;
  className?: string;
}

export function TextField({
  label,
  value,
  onChange,
  placeholder = "",
  showToggle = false,
  showValue = true,
  onToggleChange,
  rows = 1,
  className = "",
}: TextFieldProps) {
  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-1">
        <label className="text-sm font-medium text-gray-700">{label}</label>
        {showToggle && onToggleChange && (
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={showValue}
              onChange={(e) => onToggleChange(e.target.checked)}
              className="mr-2 h-4 w-4"
            />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        )}
      </div>
      {rows > 1 ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder={placeholder}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder={placeholder}
        />
      )}
    </div>
  );
}

// Color picker field
interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function ColorField({
  label,
  value,
  onChange,
  className = "",
}: ColorFieldProps) {
  return (
    <div className={className}>
      <label className="block text-xs text-gray-600 mb-1">{label}</label>
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 border border-gray-300 rounded-md"
      />
    </div>
  );
}

// Number input field
interface NumberFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  className?: string;
}

export function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  className = "",
}: NumberFieldProps) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value) || 0)}
        min={min}
        max={max}
        step={step}
        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
      />
    </div>
  );
}

// Select dropdown field
interface SelectFieldProps {
  label: string;
  value: string | number;
  onChange: (value: string | number) => void;
  options: Array<{ value: string | number; label: string }>;
  className?: string;
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  className = "",
}: SelectFieldProps) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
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

// Image upload field
interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  heightClass?: string;
  maxSizeMB?: number;
  className?: string;
}

export function ImageField({
  label,
  value,
  onChange,
  heightClass = "h-16",
  maxSizeMB = 5,
  className = "",
}: ImageFieldProps) {
  return (
    <div className={className}>
      <ImageUpload
        value={value}
        onChange={onChange}
        label={label}
        className={heightClass}
        heightClass={heightClass}
        maxSizeMB={maxSizeMB}
      />
    </div>
  );
}

// Link item interface
interface LinkItem {
  name: string;
  href: string;
  icon?: string;
}

// Link array field
interface LinkArrayFieldProps {
  label: string;
  value: LinkItem[];
  onChange: (value: LinkItem[]) => void;
  showIcon?: boolean;
  iconOptions?: Array<{ value: string; label: string }>;
  className?: string;
}

export function LinkArrayField({
  label,
  value,
  onChange,
  showIcon = false,
  iconOptions = [],
  className = "",
}: LinkArrayFieldProps) {
  const addLink = () => {
    const newLink: LinkItem = {
      name: "",
      href: "",
      ...(showIcon && { icon: "" }),
    };
    onChange([...value, newLink]);
  };

  const removeLink = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const updateLink = (
    index: number,
    field: keyof LinkItem,
    newValue: string
  ) => {
    const newLinks = [...value];
    newLinks[index] = { ...newLinks[index], [field]: newValue };
    onChange(newLinks);
  };

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <div className="space-y-2">
        {value.map((link, index) => (
          <div key={index} className="flex gap-2">
            <input
              type="text"
              value={link.name}
              onChange={(e) => updateLink(index, "name", e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="Link name"
            />
            <input
              type="text"
              value={link.href}
              onChange={(e) => updateLink(index, "href", e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="URL"
            />
            {showIcon && (
              <select
                value={link.icon || ""}
                onChange={(e) => updateLink(index, "icon", e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="">Select Icon</option>
                {iconOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
            <Button
              onClick={() => removeLink(index)}
              variant="outline"
              size="sm"
            >
              ×
            </Button>
          </div>
        ))}
        <Button onClick={addLink} variant="outline" size="sm">
          + Add Link
        </Button>
      </div>
    </div>
  );
}

// Grid layout for color fields
interface ColorGridProps {
  colors: Array<{
    label: string;
    value: string;
    onChange: (value: string) => void;
  }>;
  className?: string;
}

export function ColorGrid({ colors, className = "" }: ColorGridProps) {
  return (
    <div className={`border-t pt-4 ${className}`}>
      <h3 className="text-sm font-medium text-gray-700 mb-3">
        Color Customization
      </h3>
      <div className="grid grid-cols-2 gap-4">
        {colors.map((color) => (
          <ColorField
            key={color.label}
            label={color.label}
            value={color.value}
            onChange={color.onChange}
          />
        ))}
      </div>
    </div>
  );
}
