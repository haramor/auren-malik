"use client";

import { useState } from "react";
import { ImageUpload } from "@/components/ui/image-upload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);

  const handleUploadComplete = (url: string) => {
    // console.log("Upload completed, URL:", url);
    setImageUrl(url);
  };

  return (
    <div className="flex flex-col items-center justify-center">
      {/* <div className="flex items-center justify-center w-full px-6 py-10 border-b">
        <div className="max-w-[1350px] w-full">
          <h1 className="text-3xl font-medium tracking-tight">Settings</h1>
        </div>
      </div> */}
      <div className="p-6 flex justify-center w-full">
        <div className="max-w-[1350px] w-full space-y-6">
          <Card>
            <CardHeader className="pt-4">
              <CardTitle>Update Profile Picture</CardTitle>
            </CardHeader>
            <CardContent className="pb-4">
              <ImageUpload
                value={imageUrl}
                onChange={handleUploadComplete}
                label="Upload your profile picture"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pt-4">
              <CardTitle>Additional Settings</CardTitle>
            </CardHeader>
            <CardContent className="pb-4">
              <p>More features will be added soon!</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
