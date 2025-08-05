"use client";

import React from "react";
import Image from "next/image";
import { Upload } from "lucide-react";
import { PrintifyUpload } from "./types";

interface UploadsTabProps {
  uploads: PrintifyUpload[];
  uploadFile: File | null;
  uploadImageUrl: string;
  uploadProgress: string;
  loading: boolean;
  onRefresh: () => void;
  onFileChange: (file: File | null) => void;
  onImageUrlChange: (url: string) => void;
  onUploadFile: () => void;
  onUploadUrl: () => void;
}

export default function UploadsTab({
  uploads,
  uploadFile,
  uploadImageUrl,
  uploadProgress,
  loading,
  onRefresh,
  onFileChange,
  onImageUrlChange,
  onUploadFile,
  onUploadUrl,
}: UploadsTabProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">
          Uploaded Images
        </h2>
        <button
          onClick={onRefresh}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
        >
          Refresh
        </button>
      </div>

      {/* Upload Section */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Upload New Image
        </h3>

        <div className="space-y-6">
          {/* File Upload */}
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-3">
              Upload Image File
            </h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Image File
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    onFileChange(file);
                  }}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Supported formats: JPEG, PNG, WebP (max 10MB, min 1KB)
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  💡 Tip: Use high-quality images (300+ DPI) for best results
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  🚀 Images are uploaded to your CDN first, then to Printify
                </p>
              </div>

              {uploadFile && (
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      Selected: {uploadFile.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      Size: {(uploadFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                    {uploadFile.size > 5 * 1024 * 1024 && (
                      <p className="text-xs text-orange-600">
                        ⚠️ Large file (&gt;5MB) - consider using image URL
                        instead
                      </p>
                    )}
                  </div>
                  <button
                    onClick={onUploadFile}
                    disabled={loading}
                    className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                  >
                    {loading ? "Uploading..." : "Upload File"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">OR</span>
            </div>
          </div>

          {/* Image URL Upload */}
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-3">
              Upload via Image URL
            </h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  value={uploadImageUrl}
                  onChange={(e) => onImageUrlChange(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Recommended for files larger than 5MB
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  💡 Tip: Use direct image URLs (ending in .jpg, .png, etc.)
                </p>
              </div>

              {uploadImageUrl && (
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      URL: {uploadImageUrl}
                    </p>
                  </div>
                  <button
                    onClick={onUploadUrl}
                    disabled={loading}
                    className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
                  >
                    {loading ? "Uploading..." : "Upload URL"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {uploadProgress && (
            <div className="text-sm text-blue-600">{uploadProgress}</div>
          )}
        </div>
      </div>

      {uploads.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <Upload className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>No uploaded images found.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(Array.isArray(uploads) ? uploads : []).map((upload) => (
            <div
              key={upload.id}
              className="border border-gray-200 rounded-lg p-4"
            >
              <Image
                src={upload.preview_url}
                alt={upload.file_name}
                width={300}
                height={128}
                className="w-full h-32 object-cover rounded mb-3"
              />
              <h3 className="font-semibold text-gray-900 truncate">
                {upload.file_name}
              </h3>
              <div className="mt-2 space-y-1">
                <p className="text-xs text-gray-500">
                  Size: {upload.width} × {upload.height}
                </p>
                <p className="text-xs text-gray-500">
                  File size: {(upload.size / 1024).toFixed(1)} KB
                </p>
                <p className="text-xs text-gray-500">
                  Type: {upload.mime_type}
                </p>
                <p className="text-xs text-gray-500">
                  Uploaded: {new Date(upload.upload_time).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
