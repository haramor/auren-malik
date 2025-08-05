"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Loader2, Check, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  imageUrl?: string;
  timestamp: Date;
  isRefinement?: boolean;
  parentMessageId?: string;
  responseId?: string; // Add field to store OpenAI response ID
}

interface DesignChatProps {
  onDesignGenerated: (imageUrl: string) => void;
  isGenerating: boolean;
  setIsGenerating: (generating: boolean) => void;
}

const INITIAL_MESSAGE: Message = {
  id: "1",
  role: "assistant",
  content:
    "Hi! I can help you create design elements for your product. Tell me what you'd like - a logo, text in a specific style, graphics, or patterns. I'll generate them as transparent images you can place on your product.",
  timestamp: new Date(),
};

export function DesignChat({
  onDesignGenerated,
  isGenerating,
  setIsGenerating,
}: DesignChatProps) {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [currentDesignContext, setCurrentDesignContext] = useState<
    string | null
  >(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isGenerating) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsGenerating(true);

    try {
      // Include context if this is a refinement
      const requestBody = {
        prompt: input,
        messages: [...messages, userMessage],
      };

      // If currentDesignContext is set, this is a refinement regardless of the text
      if (currentDesignContext) {
        requestBody.prompt = `Based on the previous design, ${input}`;
      }

      // Call API to generate transparent PNG
      // Using OpenAI for more reliable results
      const response = await fetch("/api/design-v2/generate-element-openai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (response.ok) {
        const data = await response.json();

        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content:
            data.message ||
            "Here's your design! You can use it as-is or ask me to refine it.",
          imageUrl: data.imageUrl,
          timestamp: new Date(),
          isRefinement: currentDesignContext !== null,
          parentMessageId: currentDesignContext ? userMessage.id : undefined,
          responseId: data.responseId, // Store the OpenAI response ID
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Clear context after use
        setCurrentDesignContext(null);
      } else {
        throw new Error("Failed to generate design");
      }
    } catch (error) {
      console.error("Error generating design:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          "Sorry, I couldn't generate that design. Please try again with a different description.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="p-4 border-b border-neutral-200">
        <h3 className="font-semibold">Design Assistant</h3>
        <p className="text-sm text-neutral-600">
          Generate custom designs for your product
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-lg px-4 py-2 ${
                  message.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-neutral-100 text-neutral-900"
                }`}
              >
                <p className="text-sm">{message.content}</p>
                {message.imageUrl && message.role === "assistant" && (
                  <div className="mt-3">
                    <div
                      className="relative rounded-lg overflow-hidden"
                      style={{
                        backgroundImage: `repeating-conic-gradient(#e5e7eb 0% 25%, white 0% 50%)`,
                        backgroundPosition: "0 0, 10px 10px",
                        backgroundSize: "20px 20px",
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={message.imageUrl}
                        alt="Generated design"
                        className="w-full h-auto max-w-[200px]"
                      />
                    </div>
                    <div className="flex gap-2 mt-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          onDesignGenerated(message.imageUrl!);
                          // Update message to show it was used
                          setMessages((prev) =>
                            prev.map((msg) =>
                              msg.id === message.id
                                ? {
                                    ...msg,
                                    content: msg.content + " (Added to canvas)",
                                  }
                                : msg
                            )
                          );
                        }}
                        className="gap-1"
                      >
                        <Check className="w-3 h-3" />
                        Use This Design
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setCurrentDesignContext(message.imageUrl!);
                          setInput("Make it ");
                        }}
                        className="gap-1"
                      >
                        <RefreshCw className="w-3 h-3" />
                        Refine Design
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {isGenerating && (
            <div className="flex justify-start">
              <div className="bg-neutral-100 rounded-lg px-4 py-2">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Generating your design...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="p-4 border-t border-neutral-200">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Describe your design..."
            className="flex-1"
            disabled={isGenerating}
          />
          <Button
            onClick={handleSend}
            disabled={isGenerating || !input.trim()}
            size="icon"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex gap-2 mt-3 flex-wrap">
          <button
            onClick={() => setInput("Bold star design")}
            className="text-xs px-3 py-1.5 bg-neutral-100 rounded-full hover:bg-neutral-200"
          >
            Star
          </button>
          <button
            onClick={() => setInput("Text saying 'DREAM BIG' in bold letters")}
            className="text-xs px-3 py-1.5 bg-neutral-100 rounded-full hover:bg-neutral-200"
          >
            Text Design
          </button>
          <button
            onClick={() => setInput("Simple heart shape")}
            className="text-xs px-3 py-1.5 bg-neutral-100 rounded-full hover:bg-neutral-200"
          >
            Heart
          </button>
          <button
            onClick={() => setInput("Minimalist mountain logo")}
            className="text-xs px-3 py-1.5 bg-neutral-100 rounded-full hover:bg-neutral-200"
          >
            Logo
          </button>
        </div>
      </div>
    </div>
  );
}
