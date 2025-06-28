"use client";

import { useState } from "react";
import { ImageUpload } from "./image-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Trash2, GripVertical } from "lucide-react";
import { ImageWithMetadata } from "@/utils/image-validation";

// Re-export for convenience
export type { ImageWithMetadata };

interface MultiImageUploadProps {
  label?: string;
  value: ImageWithMetadata[];
  onChange: (images: ImageWithMetadata[]) => void;
  maxImages?: number;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function MultiImageUpload({
  label = "Product Images",
  value,
  onChange,
  maxImages = 10,
  required = false,
  disabled = false,
  className = "",
}: MultiImageUploadProps) {
  const [errors, setErrors] = useState<{ [key: number]: string }>({});

  const addImage = () => {
    if (value.length < maxImages) {
      onChange([...value, { src: "", alt: "", caption: "" }]);
    }
  };

  const removeImage = (index: number) => {
    const newImages = value.filter((_, i) => i !== index);
    onChange(newImages);
    
    // Remove any errors for this index
    const newErrors = { ...errors };
    delete newErrors[index];
    setErrors(newErrors);
  };

  const updateImage = (index: number, field: keyof ImageWithMetadata, newValue: string) => {
    const newImages = [...value];
    newImages[index] = { ...newImages[index], [field]: newValue };
    onChange(newImages);

    // Clear error for this field
    if (errors[index]) {
      const newErrors = { ...errors };
      delete newErrors[index];
      setErrors(newErrors);
    }
  };

  const _validateImages = () => {
    const newErrors: { [key: number]: string } = {};
    
    value.forEach((image, index) => {
      if (!image.src) {
        newErrors[index] = "Image is required";
      } else if (!image.alt) {
        newErrors[index] = "Alt text is required";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const moveImage = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= value.length) return;
    
    const newImages = [...value];
    const [movedImage] = newImages.splice(fromIndex, 1);
    newImages.splice(toIndex, 0, movedImage);
    onChange(newImages);
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <Label className="text-base font-medium">
          {label} {required && <span className="text-red-500">*</span>}
        </Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addImage}
          disabled={disabled || value.length >= maxImages}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Image ({value.length}/{maxImages})
        </Button>
      </div>

      {value.length === 0 ? (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <p className="text-gray-500 mb-4">No images added yet</p>
          <Button
            type="button"
            variant="outline"
            onClick={addImage}
            disabled={disabled}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add First Image
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {value.map((image, index) => (
            <Card key={index} className="relative">
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  {/* Drag handle */}
                  <div className="flex flex-col items-center space-y-2 pt-4">
                    <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      #{index + 1}
                    </span>
                    {index > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => moveImage(index, index - 1)}
                        className="p-1 h-6 w-6"
                      >
                        ↑
                      </Button>
                    )}
                    {index < value.length - 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => moveImage(index, index + 1)}
                        className="p-1 h-6 w-6"
                      >
                        ↓
                      </Button>
                    )}
                  </div>

                  {/* Image upload */}
                  <div className="w-48 flex-shrink-0">
                    <ImageUpload
                      value={image.src}
                      onChange={(url) => updateImage(index, "src", url)}
                      disabled={disabled}
                      className="h-32"
                    />
                  </div>

                  {/* Metadata */}
                  <div className="flex-1 space-y-3">
                    <div>
                      <Label htmlFor={`alt-${index}`} className="text-sm">
                        Alt Text <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id={`alt-${index}`}
                        value={image.alt}
                        onChange={(e) => updateImage(index, "alt", e.target.value)}
                        placeholder="Describe this image for accessibility"
                        disabled={disabled}
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor={`caption-${index}`} className="text-sm">
                        Caption (Optional)
                      </Label>
                      <Textarea
                        id={`caption-${index}`}
                        value={image.caption || ""}
                        onChange={(e) => updateImage(index, "caption", e.target.value)}
                        placeholder="Optional caption for this image"
                        disabled={disabled}
                        rows={2}
                        className="mt-1"
                      />
                    </div>

                    {errors[index] && (
                      <p className="text-sm text-red-600">{errors[index]}</p>
                    )}
                  </div>

                  {/* Remove button */}
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => removeImage(index)}
                    disabled={disabled}
                    className="mt-4"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {value.length > 0 && (
        <p className="text-xs text-gray-500">
          First image will be used as the main product image. Drag to reorder.
        </p>
      )}
    </div>
  );
} 