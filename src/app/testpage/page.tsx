// src/app/testpage/page.tsx
"use client";

import React, { useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import Image from "next/image";

export default function TestPage() {
  const [prompt, setPrompt] = useState("");
  // Removed selectedImageFile and selectedImagePreview as image input is not for image generation with Imagen-3.0-generate-002 model
  // Removed responseText and responseLoading as they are for chat API responses

  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [_error, setError] = useState<string | null>(null);

  // Removed fileInputRef as image upload is not directly for image generation in this context
  // const fileInputRef = useRef<HTMLInputElement>(null);

  // Removed handleImageSelect as it's for image input to chat API
  // const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => { /* ... */ };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const response = await fetch("/api/image-gen", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate image");
      }

      const data = await response.json();
      if (data.imageUrl) {
        setGeneratedImage(data.imageUrl);
      } else {
        throw new Error("No image URL received");
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("Error generating image:", err);
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  // Removed handleSendPrompt as it's for chat API
  // const handleSendPrompt = async () => { /* ... */ };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e); // Make Enter key trigger image generation
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-xl p-8 space-y-8">
        <h1 className="text-3xl font-bold text-gray-900 text-center">
          ⚡ Image Generation Test Playground 🧪
        </h1>

        {/* Prompt Input Area - Now solely for image generation prompt */}
        <div className="space-y-4">
          <label
            htmlFor="prompt-input"
            className="block text-lg font-medium text-gray-700"
          >
            Enter Prompt for Image Generation:
          </label>
          <div className="flex items-end gap-3">
            <textarea
              id="prompt-input"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Describe the image you want to generate (e.g., 'A cat riding a skateboard in space')..."
              className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-base resize-y min-h-[60px] max-h-[150px] focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 text-gray-800"
              disabled={isLoading} // Only disable for image loading
            />
            <button
              onClick={handleSubmit}
              disabled={!prompt.trim() || isLoading}
              className="bg-purple-600 text-white p-3 rounded-xl shadow-md hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              title="Generate Image from Text Prompt"
            >
              {isLoading ? (
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-100"></div>
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-200"></div>
                </div>
              ) : (
                <ImageIcon className="w-5 h-5" />
              )}
            </button>
          </div>
          {/* Removed Image Preview Area */}
        </div>

        {/* Removed AI Chat Response Area */}

        {/* Image Generation Area - Main focus */}
        <div className="space-y-4 text-center">
          <h2 className="text-2xl font-semibold text-gray-900">
            Generated Image:
          </h2>
          <div className="min-h-[300px] bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
            {isLoading ? (
              <div className="text-gray-500 flex flex-col items-center">
                <ImageIcon className="w-10 h-10 animate-pulse text-gray-400" />
                <p className="mt-2">Generating image...</p>
              </div>
            ) : generatedImage ? (
              <Image
                src={generatedImage}
                alt="Generated from prompt"
                width={400}
                height={400}
                className="max-w-full h-auto rounded-lg shadow-lg"
              />
            ) : (
              <div className="text-gray-500">
                <ImageIcon className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                <p>Generated image will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
