import { ImageUpload } from "@/components/ui/image-upload";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface ImageEditorProps {
  label: string;
  imageUrl: string;
  altText?: string;
  onImageChange: (url: string) => void;
  onAltChange?: (alt: string) => void;
  className?: string;
  heightClass?: string;
  maxSizeMB?: number;
  showAltText?: boolean;
}

export function ImageEditor({ 
  label, 
  imageUrl, 
  altText, 
  onImageChange, 
  onAltChange,
  className,
  heightClass = "h-12",
  maxSizeMB = 5,
  showAltText = true
}: ImageEditorProps) {
  return (
    <div className={className}>
      <ImageUpload
        value={imageUrl || ""}
        onChange={onImageChange}
        label={label}
        className="h-16"
        heightClass={heightClass}
        maxSizeMB={maxSizeMB}
      />
      
      {showAltText && onAltChange && (
        <div className="mt-2">
          <Label className="block text-sm font-medium text-gray-700 mb-1">
            Alt Text
          </Label>
          <Input
            type="text"
            value={altText || ""}
            onChange={(e) => onAltChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder={`${label} alt text`}
          />
        </div>
      )}
    </div>
  );
}