"use client";

import { useState, useRef } from "react";
import { uploadImage } from "@/actions/upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import Image from "next/image";

interface ImageUploadProps {
  label?: string;
  value?: string;
  onChange: (url: string) => void;
  onRemove?: () => void;
  accept?: string;
  maxSizeMB?: number;
  className?: string;
  disabled?: boolean;
  required?: boolean;
  heightClass?: string;
}

export function ImageUpload({
  label = "Upload Image",
  value,
  onChange,
  onRemove,
  accept = "image/*",
  maxSizeMB = 5,
  className = "",
  disabled = false,
  required = false,
  heightClass = "h-48",
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxSizeMB) {
      setError(`File size exceeds ${maxSizeMB}MB limit`);
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const result = await uploadImage(formData);

      if (result.success && result.fileInfo?.url) {
        onChange(result.fileInfo.url);
      } else {
        setError(result.error || "Upload failed");
      }
    } catch (err) {
      setError("Upload failed");
      console.error("Upload error:", err);
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemove = () => {
    if (onRemove) {
      onRemove();
    } else {
      onChange("");
    }
    setError(null);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <Label>
          {label} {required && <span className="text-red-500">*</span>}
        </Label>
      )}

      {value && value.trim() ? (
        <div className="relative">
          <div
            className={`relative w-full ${heightClass} border border-gray-300 rounded-lg overflow-hidden bg-gray-50`}
          >
            <Image
              src={value}
              alt="Uploaded image"
              fill
              className="object-cover"
            />
          </div>
          <div className="absolute top-2 right-2 flex gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleUploadClick}
              disabled={disabled || isUploading}
            >
              <Upload className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleRemove}
              disabled={disabled || isUploading}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div
          className={`w-full ${heightClass} border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-gray-400 transition-colors`}
          onClick={handleUploadClick}
        >
          {isUploading ? (
            <div className="flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600 mb-2"></div>
              <p className="text-sm text-gray-600">Uploading...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center">
              <ImageIcon
                className={`text-gray-400 ${
                  heightClass === "h-12" ? "w-6 h-6 mb-1" : "w-12 h-12 mb-2"
                }`}
              />
              <p
                className={`text-gray-600 text-center ${
                  heightClass === "h-12" ? "text-xs mb-0" : "text-sm mb-1"
                }`}
              >
                Click to upload image
              </p>
              {heightClass !== "h-12" && (
                <p className="text-xs text-gray-500 text-center">
                  Max size: 1 MB
                </p>
              )}
            </div>
          )}
        </div>
      )}

      <Input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled || isUploading}
      />

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
