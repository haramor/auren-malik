// src/app/testpage/page.tsx
"use client";

import React, { useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import Image from "next/image";

export default function TestPage() {
  const [prompt, setPrompt] = useState("");
  const [conversationHistory, setConversationHistory] = useState<
    Array<{ role: string; content: string }>
  >([
    {
      role: "assistant",
      content:
        "Welcome! I'm here to help you create amazing product images. What kind of product are you thinking about?",
    },
    {
      role: "user",
      content: "I want to create a t-shirt with a retro robot design",
    },
    {
      role: "assistant",
      content:
        "Great choice! A retro robot t-shirt sounds awesome. What colors are you thinking? Any specific style preferences?",
    },
    {
      role: "user",
      content:
        "I like neon colors, maybe cyan and pink, with a vintage 80s aesthetic",
    },
    {
      role: "assistant",
      content:
        "Perfect! Neon cyan and pink with an 80s vibe will look amazing. Any text or lettering you want on the shirt?",
    },
    {
      role: "user",
      content:
        "Yes, I want 'FUTURE VIBES' in a pixelated font underneath the robot",
    },
  ]);

  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  type ImageJson = Record<string, unknown>;
  const [currentImageJson, setCurrentImageJson] = useState<ImageJson | null>(
    null
  ); // Store JSON for modifications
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
      // Add current prompt to conversation history
      const updatedHistory = [
        ...conversationHistory,
        { role: "user", content: prompt },
      ];

      // Prepare request body - use existing JSON for modifications if available
      const requestBody: Record<string, unknown> = {};

      if (currentImageJson) {
        // If we have existing JSON, modify it based on user feedback
        requestBody.previousImageJson = currentImageJson;
        requestBody.prompt = prompt; // User's modification request
      } else {
        // First generation - use conversation history
        requestBody.conversationHistory = updatedHistory;
        requestBody.prompt = prompt;
      }

      const response = await fetch("/api/image-gen", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error("Failed to generate image");
      }

      const data = await response.json();
      if (data.imageUrl) {
        setGeneratedImage(data.imageUrl);
        setCurrentImageJson(data.imageJson); // Store the JSON for future modifications
        // Update conversation history with the successful prompt
        setConversationHistory(updatedHistory);
        setPrompt(""); // Clear the input
      } else {
        throw new Error("No image URL received");
      }
    } catch (err) {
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

        {/* Conversation History */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Conversation History
          </h2>
          <div className="bg-gray-50 rounded-lg p-4 max-h-40 overflow-y-auto">
            {conversationHistory.map((msg, index) => (
              <div
                key={index}
                className={`mb-2 ${
                  msg.role === "user" ? "text-blue-600" : "text-green-600"
                }`}
              >
                <strong>{msg.role === "user" ? "User" : "Assistant"}:</strong>{" "}
                {msg.content}
              </div>
            ))}
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => setConversationHistory([])}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Clear History
            </button>
            <button
              onClick={() => {
                setConversationHistory([]);
                setCurrentImageJson(null);
                setGeneratedImage(null);
              }}
              className="text-sm text-red-500 hover:text-red-700"
            >
              Reset All
            </button>
          </div>
        </div>

        {/* Prompt Input Area - Now solely for image generation prompt */}
        <div className="space-y-4">
          <label
            htmlFor="prompt-input"
            className="block text-lg font-medium text-gray-700"
          >
            {currentImageJson ? (
              <>
                <span className="text-blue-600">Modify Current Image:</span>
                <span className="ml-2 text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  Modification Mode
                </span>
              </>
            ) : (
              <>
                <span>Enter Additional Prompt for Image Generation:</span>
                <span className="ml-2 text-sm bg-green-100 text-green-800 px-2 py-1 rounded">
                  First Generation
                </span>
              </>
            )}
          </label>
          <div className="flex items-end gap-3">
            <textarea
              id="prompt-input"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={
                currentImageJson
                  ? "Describe how to modify the current image (e.g., 'make it more vibrant', 'change background to blue', 'add text saying Hello')..."
                  : "Add more details or refinements (e.g., 'make it more vibrant', 'add sparkles')..."
              }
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

        {/* Current Image JSON Display */}
        {currentImageJson && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Current Image JSON
            </h2>
            <div className="bg-gray-50 rounded-lg p-4 text-left">
              <pre className="text-sm text-gray-700 whitespace-pre-wrap overflow-x-auto">
                {JSON.stringify(currentImageJson, null, 2)}
              </pre>
            </div>
            <p className="text-sm text-gray-600">
              This JSON structure will be used as the base for your next
              modification.
            </p>
          </div>
        )}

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
