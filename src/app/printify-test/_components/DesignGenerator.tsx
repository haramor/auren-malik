"use client";

import React, { useState, useCallback } from "react";
import Image from "next/image";
import {
  Sparkles,
  RefreshCw,
  Check,
  Loader2,
  MessageSquare,
  Upload,
  X,
} from "lucide-react";

interface GeneratedDesign {
  id: string;
  imageUrl: string;
  prompt: string;
  timestamp: Date;
}

interface DesignGeneratorProps {
  onDesignSelect: (imageUrl: string) => void;
  onBack: () => void;
  onNext: () => void;
  hasUploadedImages: boolean;
}

export default function DesignGenerator({
  onDesignSelect,
  onBack,
  onNext,
  hasUploadedImages,
}: DesignGeneratorProps) {
  const [description, setDescription] = useState("");
  const [moodBoardImages, setMoodBoardImages] = useState<string[]>([]);
  const [generatedDesigns, setGeneratedDesigns] = useState<GeneratedDesign[]>(
    []
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [refinementPrompt, setRefinementPrompt] = useState("");
  const [selectedDesign, setSelectedDesign] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const generateDesign = useCallback(
    async (prompt: string) => {
      setIsGenerating(true);

      try {
        const response = await fetch("/api/design-v2/generate-custom", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            description: prompt,
            moodBoardImages: moodBoardImages,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const newDesign: GeneratedDesign = {
            id: Date.now().toString(),
            imageUrl: data.imageUrl,
            prompt: prompt,
            timestamp: new Date(),
          };

          setGeneratedDesigns((prev) => [...prev, newDesign]);
          setSelectedDesign(newDesign.id);
        } else {
          // Handle rate limit (429) explicitly
          if (response.status === 429) {
            const retryAfter = response.headers.get("Retry-After");
            let waitSec = retryAfter ? Number(retryAfter) : undefined;
            if (!waitSec || Number.isNaN(waitSec)) {
              try {
                const body = await response.json();
                waitSec = body?.retryAfter ?? 60;
              } catch {
                waitSec = 60;
              }
            }
            alert(
              `Image generator is busy. Please wait about ${waitSec}s and try again.`
            );
          } else {
            const errorData = await response.json().catch(() => ({}));
            alert(
              `Failed to generate design: ${errorData.error || "Unknown error"}`
            );
          }
        }
      } catch (error) {
        console.error("Error generating custom design:", error);
        alert("Failed to generate design. Please try again.");
      } finally {
        setIsGenerating(false);
      }
    },
    [moodBoardImages]
  );

  const handleRefine = () => {
    if (!refinementPrompt.trim()) return;

    const fullPrompt = selectedDesign
      ? `${description}. Additionally: ${refinementPrompt}`
      : refinementPrompt;

    generateDesign(fullPrompt);
    setRefinementPrompt("");
  };

  const handleDesignSelect = (designId: string) => {
    setSelectedDesign(designId);
    const design = generatedDesigns.find((d) => d.id === designId);
    if (design) {
      onDesignSelect(design.imageUrl);
    }
  };

  const handleProceed = () => {
    if (selectedDesign) {
      onNext();
    }
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const files = Array.from(e.dataTransfer.files);
      const imageFiles = files.filter((file) => file.type.startsWith("image/"));

      imageFiles.forEach((file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          if (result) {
            setMoodBoardImages((prev) => [...prev, result]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  }, []);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const files = Array.from(e.target.files);
      const imageFiles = files.filter((file) => file.type.startsWith("image/"));

      imageFiles.forEach((file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          if (result) {
            setMoodBoardImages((prev) => [...prev, result]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeMoodBoardImage = (index: number) => {
    setMoodBoardImages((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Generate Custom Design
        </h3>
        <p className="text-sm text-gray-600 mb-6">
          Use AI to generate custom designs for your product. You can provide a
          description and upload reference images for inspiration.
        </p>

        {/* Design Description */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Design Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your ideal design... (e.g., 'A minimalist logo with geometric shapes', 'Vintage floral pattern with earthy tones', 'Modern typography with bold colors')"
            className="w-full h-24 px-3 py-2 border border-gray-300 rounded-lg resize-none text-sm"
            disabled={isGenerating}
          />
        </div>

        {/* Mood Board */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Reference Images (Optional)
          </label>
          <div
            className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors ${
              dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm text-gray-600 mb-2">
              Drop reference images here or click to browse
            </p>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileInputChange}
              className="hidden"
              id="mood-board-upload"
            />
            <label
              htmlFor="mood-board-upload"
              className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 transition-colors cursor-pointer"
            >
              Choose Images
            </label>
          </div>

          {moodBoardImages.length > 0 && (
            <div className="mt-4">
              <p className="text-sm text-gray-600 mb-2">Reference Images:</p>
              <div className="grid grid-cols-3 gap-2">
                {moodBoardImages.map((img, index) => (
                  <div key={index} className="relative group">
                    <Image
                      src={img}
                      alt={`Reference ${index + 1}`}
                      width={100}
                      height={100}
                      className="w-full aspect-square object-cover rounded"
                    />
                    <button
                      onClick={() => removeMoodBoardImage(index)}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Generate Button */}
        <div className="mb-6">
          <button
            onClick={() => generateDesign(description)}
            disabled={!description.trim() || isGenerating}
            className="w-full bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            {isGenerating ? "Generating..." : "Generate Design"}
          </button>
        </div>

        {/* Refinement Input */}
        {generatedDesigns.length > 0 && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Refine Design
            </label>
            <div className="space-y-3">
              <textarea
                value={refinementPrompt}
                onChange={(e) => setRefinementPrompt(e.target.value)}
                placeholder="Describe changes or additions... (e.g., 'Make it more colorful', 'Add traditional patterns', 'Change the style to minimalist')"
                className="w-full h-20 px-3 py-2 border border-gray-300 rounded-lg resize-none text-sm"
                disabled={isGenerating}
              />
              <button
                onClick={handleRefine}
                disabled={!refinementPrompt.trim() || isGenerating}
                className="w-full bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Generate Variation
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Generated Designs */}
      {isGenerating && (
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center justify-center h-32">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
              <p className="text-gray-600">Generating your custom design...</p>
            </div>
          </div>
        </div>
      )}

      {generatedDesigns.length > 0 && !isGenerating && (
        <div className="bg-white rounded-lg border p-6">
          <h4 className="font-medium text-gray-900 mb-4">Generated Designs</h4>

          {generatedDesigns.length === 0 && (
            <div className="text-center py-8">
              <MessageSquare className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500">No designs generated yet</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            {generatedDesigns.map((design) => (
              <div
                key={design.id}
                className={`
                  border-2 rounded-lg overflow-hidden cursor-pointer transition-all
                  ${
                    selectedDesign === design.id
                      ? "border-blue-500 shadow-lg"
                      : "border-gray-200 hover:border-gray-300"
                  }
                `}
                onClick={() => handleDesignSelect(design.id)}
              >
                <div className="aspect-square">
                  <Image
                    src={design.imageUrl}
                    alt="Generated design"
                    width={300}
                    height={300}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3">
                  <p className="text-xs text-gray-500 mb-1">
                    {new Date(design.timestamp).toLocaleTimeString()}
                  </p>
                  <p className="text-xs line-clamp-2">{design.prompt}</p>
                  {selectedDesign === design.id && (
                    <div className="mt-2 flex items-center text-blue-600 text-xs">
                      <Check className="w-3 h-3 mr-1" />
                      Selected
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
        >
          Back
        </button>
        <div className="flex gap-3">
          {hasUploadedImages && (
            <button
              onClick={() => onNext()}
              className="bg-gray-400 text-white px-6 py-2 rounded-lg hover:bg-gray-500 transition-colors"
            >
              Skip Design
            </button>
          )}
          <button
            onClick={handleProceed}
            disabled={!selectedDesign}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next: Customize Variants
          </button>
        </div>
      </div>
    </div>
  );
}
