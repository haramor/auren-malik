"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  RefreshCw,
  Check,
  Loader2,
  MessageSquare,
  Calendar,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface GeneratedDesign {
  id: string;
  imageUrl: string;
  prompt: string;
  timestamp: Date;
}

export default function CustomEditorPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [description, setDescription] = useState("");
  const [moodBoardImages, setMoodBoardImages] = useState<string[]>([]);
  const [generatedDesigns, setGeneratedDesigns] = useState<GeneratedDesign[]>(
    []
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [refinementPrompt, setRefinementPrompt] = useState("");
  const [selectedDesign, setSelectedDesign] = useState<string | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);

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
            imageUrl: data.imageUrl, // Already handled by the API
            prompt: prompt,
            timestamp: new Date(),
          };

          setGeneratedDesigns((prev) => [...prev, newDesign]);
          setSelectedDesign(newDesign.id);
        } else {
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
      } finally {
        setIsGenerating(false);
      }
    },
    [moodBoardImages]
  );

  useEffect(() => {
    // Load data from URL params
    const desc = searchParams.get("description") || "";
    setDescription(desc);

    const moodImages: string[] = [];
    for (let i = 0; i < 3; i++) {
      const img = searchParams.get(`mood${i}`);
      if (img) moodImages.push(img);
    }
    setMoodBoardImages(moodImages);

    // Generate initial design
    if (desc || moodImages.length > 0) {
      generateDesign(desc);
    }
  }, [searchParams, generateDesign]);

  const handleRefine = () => {
    if (!refinementPrompt.trim()) return;

    const fullPrompt = selectedDesign
      ? `${description}. Additionally: ${refinementPrompt}`
      : refinementPrompt;

    generateDesign(fullPrompt);
    setRefinementPrompt("");
  };

  const handleProceed = () => {
    const selected = generatedDesigns.find((d) => d.id === selectedDesign);
    if (!selected) return;

    // Show booking modal instead of alert
    setShowBookingModal(true);
  };

  const handleBookAppointment = () => {
    const selected = generatedDesigns.find((d) => d.id === selectedDesign);
    if (!selected) return;

    // Save design info to pass to Calendly (you could save this to a database or pass as parameters)
    const designInfo = {
      description: description,
      imageUrl: selected.imageUrl,
      timestamp: selected.timestamp,
    };

    // You can add the design ID as a parameter to track it
    const calendlyUrl = `https://calendly.com/hara-moraitaki/30min?hide_event_type_details=1&text_color=333333&primary_color=0099ff`;

    // Open Calendly in a new tab
    window.open(calendlyUrl, "_blank");

    // Optional: Save the design info to localStorage so you can reference it later
    localStorage.setItem(
      "customDesignConsultation",
      JSON.stringify(designInfo)
    );
  };

  const handleCloseModal = () => {
    setShowBookingModal(false);
  };

  const handleBack = () => {
    router.push("/design-v2/custom");
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="flex h-screen">
        {/* Left Panel - Mood Board & Controls */}
        <div className="w-[400px] border-r border-neutral-200 bg-white flex flex-col">
          <div className="p-6 border-b border-neutral-200">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-900 mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Setup
            </button>
            <h2 className="text-lg font-semibold">Custom Design Generator</h2>
          </div>

          {/* Original Brief */}
          <div className="p-6 border-b border-neutral-200">
            <h3 className="font-medium mb-2">Your Brief</h3>
            <p className="text-sm text-neutral-600">{description}</p>
          </div>

          {/* Mood Board */}
          {moodBoardImages.length > 0 && (
            <div className="p-6 border-b border-neutral-200">
              <h3 className="font-medium mb-3">Mood Board</h3>
              <div className="grid grid-cols-3 gap-2">
                {moodBoardImages.map((img, index) => (
                  <Image
                    key={index}
                    src={img}
                    alt={`Mood ${index + 1}`}
                    width={100}
                    height={100}
                    className="w-full aspect-square object-cover rounded"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Refinement Input */}
          <div className="flex-1 p-6">
            <h3 className="font-medium mb-3">Refine Your Design</h3>
            <div className="space-y-3">
              <textarea
                value={refinementPrompt}
                onChange={(e) => setRefinementPrompt(e.target.value)}
                placeholder="Describe changes or additions... (e.g., 'Make it more colorful', 'Add traditional patterns', 'Change the style to minimalist')"
                className="w-full h-32 px-3 py-2 border border-neutral-200 rounded-lg resize-none text-sm"
                disabled={isGenerating}
              />
              <Button
                onClick={handleRefine}
                disabled={!refinementPrompt.trim() || isGenerating}
                className="w-full"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Generate Variation
              </Button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-6 border-t border-neutral-200">
            <Button
              onClick={handleProceed}
              disabled={!selectedDesign}
              className="w-full"
              size="lg"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Book Consultation
            </Button>
            <p className="text-xs text-neutral-500 text-center mt-2">
              Discuss your design with our team
            </p>
          </div>
        </div>

        {/* Right Panel - Generated Designs */}
        <div className="flex-1 bg-neutral-50 overflow-y-auto">
          <div className="p-8">
            <h2 className="text-2xl font-bold mb-6">Generated Designs</h2>

            {isGenerating && (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                  <p className="text-neutral-600">
                    Generating your custom design...
                  </p>
                </div>
              </div>
            )}

            {generatedDesigns.length === 0 && !isGenerating && (
              <div className="text-center py-12">
                <MessageSquare className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                <p className="text-neutral-500">No designs generated yet</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-6">
              {generatedDesigns.map((design) => (
                <div
                  key={design.id}
                  className={`
                    bg-white rounded-lg overflow-hidden border-2 transition-all cursor-pointer
                    ${
                      selectedDesign === design.id
                        ? "border-blue-500 shadow-lg"
                        : "border-neutral-200 hover:border-neutral-300"
                    }
                  `}
                  onClick={() => setSelectedDesign(design.id)}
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
                  <div className="p-4">
                    <p className="text-sm text-neutral-600 mb-1">
                      {new Date(design.timestamp).toLocaleTimeString()}
                    </p>
                    <p className="text-sm line-clamp-2">{design.prompt}</p>
                    {selectedDesign === design.id && (
                      <div className="mt-2 flex items-center text-blue-600 text-sm">
                        <Check className="w-4 h-4 mr-1" />
                        Selected
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-xl font-semibold mb-4">
              Ready to Bring Your Design to Life?
            </h2>

            <div className="mb-6">
              <p className="text-neutral-600 mb-4">
                Great choice! Let's schedule a consultation to discuss:
              </p>
              <ul className="space-y-2 text-sm text-neutral-600">
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  Material options and recommendations
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  Manufacturing feasibility and timeline
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  Pricing and minimum order quantities
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  Customization options and refinements
                </li>
              </ul>
            </div>

            {selectedDesign &&
              generatedDesigns.find((d) => d.id === selectedDesign) && (
                <div className="mb-6 p-3 bg-neutral-50 rounded-lg">
                  <p className="text-sm font-medium mb-2">
                    Your Selected Design:
                  </p>
                  <Image
                    src={
                      generatedDesigns.find((d) => d.id === selectedDesign)
                        ?.imageUrl || ""
                    }
                    alt="Selected design"
                    width={400}
                    height={128}
                    className="w-full h-32 object-contain rounded"
                  />
                </div>
              )}

            <div className="flex gap-3">
              <Button onClick={handleBookAppointment} className="flex-1">
                <Calendar className="w-4 h-4 mr-2" />
                Book 30-min Call
                <ExternalLink className="w-3 h-3 ml-1" />
              </Button>
              <Button
                onClick={handleCloseModal}
                variant="outline"
                className="flex-1"
              >
                Not Yet
              </Button>
            </div>

            <p className="text-xs text-neutral-500 text-center mt-4">
              You'll be redirected to Calendly to choose a convenient time
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
