"use client";

import { useState, useRef } from "react";
import { uploadImage } from "@/actions/upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function BusinessPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{
    success?: boolean;
    error?: string;
    fileInfo?: {
      name: string;
      size: number;
      type: string;
      sizeInMB: number;
      url?: string;
      key?: string;
    };
  } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const handleImageUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsUploading(true);
    setUploadResult(null);

    const formData = new FormData(event.currentTarget);
    const result = await uploadImage(formData);
    
    setUploadResult(result);
    setIsUploading(false);

    // Reset form if successful
    if (result.success && formRef.current) {
      formRef.current.reset();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="flex items-center justify-center w-full px-6 py-10 border-b">
        <div className="max-w-[1350px] w-full">
          <h1 className="text-3xl font-medium tracking-tight">Settings</h1>
        </div>
      </div>
      <div className="p-6 flex justify-center w-full">
        <div className="max-w-[1350px] w-full space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Image upload</CardTitle>
            </CardHeader>
            <CardContent>
              <form ref={formRef} onSubmit={handleImageUpload} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="image-upload">Upload image</Label>
                  <Input
                    id="image-upload"
                    name="image"
                    type="file"
                    accept="image/*"
                    required
                    disabled={isUploading}
                    className="cursor-pointer"
                  />
                  <p className="text-sm text-gray-600">
                    Max size: 5MB
                  </p>
                </div>
                <Button type="submit" disabled={isUploading}>
                  {isUploading ? "Uploading..." : "Upload Image"}
                </Button>
              </form>

              {uploadResult && (
                <div className="mt-4">
                  {uploadResult.success && uploadResult.fileInfo ? (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-md">
                      <h4 className="text-green-800 font-medium">Upload successful!</h4>
                      <div className="mt-2 text-sm text-green-700 space-y-2">
                        <p><strong>File:</strong> {uploadResult.fileInfo.name}</p>
                        <p><strong>Size:</strong> {uploadResult.fileInfo.sizeInMB} MB ({uploadResult.fileInfo.size.toLocaleString()} bytes)</p>
                        <p><strong>Type:</strong> {uploadResult.fileInfo.type}</p>
                        {uploadResult.fileInfo.url && (
                          <>
                            <p><strong>URL:</strong> 
                              <a 
                                href={uploadResult.fileInfo.url} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="ml-2 text-blue-600 hover:text-blue-800 underline break-all"
                              >
                                {uploadResult.fileInfo.url}
                              </a>
                            </p>
                            <div className="mt-3">
                              <p className="font-medium text-green-800 mb-2">Preview:</p>
                              <img 
                                src={uploadResult.fileInfo.url} 
                                alt="Uploaded image" 
                                className="max-w-xs max-h-48 rounded-md shadow-sm border"
                              />
                            </div>
                          </>
                        )}
                        {uploadResult.fileInfo.key && (
                          <p><strong>S3 Key:</strong> <code className="bg-gray-100 px-1 rounded text-xs">{uploadResult.fileInfo.key}</code></p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-md">
                      <h4 className="text-red-800 font-medium">Upload Failed</h4>
                      <p className="mt-2 text-sm text-red-700">{uploadResult.error}</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Additional Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <p>More features will be added soon!</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
