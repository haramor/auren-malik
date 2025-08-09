"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, Image as ImageIcon, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CustomProductPage() {
  const [moodBoardImages, setMoodBoardImages] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const router = useRouter();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newImages: string[] = [];
    const fileReadPromises: Promise<void>[] = [];

    Array.from(files)
      .slice(0, 3 - moodBoardImages.length)
      .forEach((file) => {
        const promise = new Promise<void>((resolve) => {
          const reader = new FileReader();
          reader.onload = (event) => {
            if (event.target?.result) {
              newImages.push(event.target.result as string);
            }
            resolve();
          };
          reader.readAsDataURL(file);
        });
        fileReadPromises.push(promise);
      });

    Promise.all(fileReadPromises).then(() => {
      setMoodBoardImages([...moodBoardImages, ...newImages].slice(0, 3));
    });
  };

  const removeImage = (index: number) => {
    setMoodBoardImages(moodBoardImages.filter((_, i) => i !== index));
  };

  const handleGenerate = () => {
    if (moodBoardImages.length === 0 && !description.trim()) return;

    // Avoid 431 by not putting base64 data in the URL. Store in sessionStorage and pass a short token.
    const token =
      typeof crypto !== "undefined" && (crypto as any).randomUUID
        ? (crypto as any).randomUUID()
        : String(Date.now());

    try {
      const payload = { description, moodBoardImages };
      sessionStorage.setItem(`customEditor:${token}`, JSON.stringify(payload));
    } catch (e) {
      // If storage fails (quota), fall back to navigation without images
      console.error(
        "Failed to store custom editor payload in sessionStorage",
        e
      );
    }

    router.push(`/design-v2/custom/editor?token=${encodeURIComponent(token)}`);
  };

  const handleBack = () => {
    router.push("/design-v2");
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <button
          onClick={handleBack}
          className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg">
              <Sparkles className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Create Something Custom</h1>
              <p className="text-neutral-600">
                Design unique products from scratch
              </p>
            </div>
          </div>

          <div className="space-y-8">
            {/* Description Section */}
            <div>
              <h2 className="text-lg font-semibold mb-3">
                Describe Your Vision
              </h2>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what you want to create... (e.g., 'Traditional Indian kurta with modern patterns', 'Minimalist wooden furniture with Japanese influence', 'Custom embroidered jacket with floral designs')"
                className="w-full h-32 px-4 py-3 border border-neutral-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Mood Board Section */}
            <div>
              <h2 className="text-lg font-semibold mb-3">
                Mood Board (Optional)
                <span className="text-sm font-normal text-neutral-500 ml-2">
                  Upload 0-3 reference images
                </span>
              </h2>

              <div className="grid grid-cols-3 gap-4">
                {[0, 1, 2].map((index) => (
                  <div key={index} className="aspect-square">
                    {moodBoardImages[index] ? (
                      <div className="relative w-full h-full group">
                        <Image
                          src={moodBoardImages[index]}
                          alt={`Mood board ${index + 1}`}
                          width={200}
                          height={200}
                          className="w-full h-full object-cover rounded-lg"
                        />
                        <button
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center w-full h-full border-2 border-dashed border-neutral-300 rounded-lg cursor-pointer hover:border-neutral-400 transition-colors">
                        <ImageIcon className="w-8 h-8 text-neutral-400 mb-2" />
                        <span className="text-sm text-neutral-500">
                          Upload Image
                        </span>
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={moodBoardImages.length >= 3}
                        />
                      </label>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Examples */}
            <div className="bg-neutral-50 rounded-lg p-6">
              <h3 className="font-medium mb-3">Examples of Custom Products</h3>
              <ul className="space-y-2 text-sm text-neutral-600">
                <li>• Traditional attire with modern twists</li>
                <li>• Custom furniture designs</li>
                <li>• Unique accessories and jewelry</li>
                <li>• Personalized home decor items</li>
                <li>• Bespoke clothing with cultural elements</li>
              </ul>
            </div>

            {/* Important Note */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> Custom products require discussion about
                materials, manufacturing feasibility, and upfront costs. Our
                team will contact you after design approval.
              </p>
            </div>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={moodBoardImages.length === 0 && !description.trim()}
              className="w-full"
              size="lg"
            >
              Generate Custom Design
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
