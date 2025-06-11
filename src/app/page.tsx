"use client";

import { useState, useEffect, useRef } from "react";
import { Send, Instagram, ArrowRight, Store, Package, DollarSign, Image as ImageIcon } from "lucide-react";

type DesignStep = 'welcome' | 'instagram' | 'brand' | 'products' | 'visualization' | 'pricing' | 'storefront';

const stepLabels = {
  welcome: "Welcome",
  instagram: "Instagram Setup",
  brand: "Brand Vision",
  products: "Product Selection",
  visualization: "Product Visualization",
  pricing: "Pricing Structure",
  storefront: "Store Setup"
};

const welcomeMessage = "Your personal brand, effortlessly brought to life. Tell us your vision, and we'll connect the dots.";

export default function Home() {
  type Message = { text: string; sender: string; image?: string };
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<DesignStep>('welcome');
  const [instagramUsername, setInstagramUsername] = useState("");
  const [brandInfo, setBrandInfo] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    setMessages([{ text: welcomeMessage, sender: "assistant" }]);
  }, []);

  const handleInstagramIntegration = async (username: string) => {
    try {
      const response = await fetch("/api/instagram", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setInstagramUsername(username);
      setCurrentStep('brand');
      
      setMessages(prev => [...prev, {
        text: `Great! I've connected to your Instagram account (@${username}). Now, tell me more about your brand vision and what you're looking to create.`,
        sender: "assistant"
      }]);
    } catch (error) {
      console.error("Failed to connect Instagram:", error);
      setMessages(prev => [...prev, {
        text: "Sorry, I couldn't connect to your Instagram account. Please try again or we can proceed without Instagram integration.",
        sender: "system-error"
      }]);
    }
  };

  const handleBrandInfo = async (info: string) => {
    setBrandInfo(info);
    setCurrentStep('products');
    setMessages(prev => [...prev, {
      text: "Based on your brand description, here are some product suggestions that could work well for you:",
      sender: "assistant"
    }]);
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { text: input, sender: "user" };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      if (currentStep === 'welcome') {
        setCurrentStep('instagram');
      } else if (currentStep === 'instagram') {
        await handleInstagramIntegration(input);
      } else {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ 
            message: input,
            context: {
              step: currentStep,
              instagramUsername,
              brandInfo
            }
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        const assistantMessage = { 
          text: data.reply,
          sender: "assistant",
          image: data.image
        };
        setMessages((prev) => [...prev, assistantMessage]);
      }
    } catch (error) {
      console.error("Failed to send message:", error);
      setMessages((prev) => [
        ...prev,
        { text: "Error: Could not get a response.", sender: "system-error" },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const getStepIcon = (step: DesignStep) => {
    switch (step) {
      case 'welcome':
        return <Instagram className="w-4 h-4" />;
      case 'instagram':
        return <Instagram className="w-4 h-4" />;
      case 'brand':
        return <Package className="w-4 h-4" />;
      case 'products':
        return <Package className="w-4 h-4" />;
      case 'visualization':
        return <ImageIcon className="w-4 h-4" />;
      case 'pricing':
        return <DollarSign className="w-4 h-4" />;
      case 'storefront':
        return <Store className="w-4 h-4" />;
    }
  };

  const getInputPlaceholder = () => {
    switch (currentStep) {
      case 'welcome':
        return "Tell us about yourself and your brand, or share your Instagram handle...";
      case 'instagram':
        return "Enter your Instagram username...";
      case 'brand':
        return "Tell us about your brand vision...";
      case 'products':
        return "Select a product or ask for more suggestions...";
      case 'visualization':
        return "Share your thoughts on the product design...";
      case 'pricing':
        return "Choose a pricing structure or ask for more details...";
      case 'storefront':
        return "Customize your store or ask for suggestions...";
      default:
        return "Type your message...";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl h-[90vh] flex flex-col bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-900">Brand Builder</h1>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              {getStepIcon(currentStep)}
              <span>{stepLabels[currentStep]}</span>
            </div>
          </div>
          {/* Progress Steps */}
          <div className="mt-4 flex items-center space-x-2">
            {Object.entries(stepLabels).map(([step, label], index) => (
              <div key={step} className="flex items-center">
                <div
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${
                    currentStep === step
                      ? "bg-black text-white"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {label}
                </div>
                {index < Object.keys(stepLabels).length - 1 && (
                  <ArrowRight className="w-3 h-3 mx-2 text-gray-300" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${
                msg.sender === "user" ? "justify-end" : "justify-start"
              } animate-fade-in`}
            >
              <div
                className={`
                  max-w-[70%] px-4 py-3 rounded-2xl text-sm shadow-sm
                  ${
                    msg.sender === "user"
                      ? "bg-black text-white"
                      : msg.sender === "system-error"
                      ? "bg-red-50 text-red-600 border border-red-200"
                      : "bg-gray-50 text-gray-900"
                  }
                `}
              >
                {msg.text}
                {msg.image && (
                  <div className="mt-3">
                    <img src={msg.image} alt="Generated product" className="rounded-lg w-full" />
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start animate-fade-in">
              <div className="bg-gray-50 px-4 py-3 rounded-2xl shadow-sm">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-6 border-t border-gray-100 bg-white">
          <div className="flex gap-3 items-end">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={getInputPlaceholder()}
              className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
              style={{ minHeight: "44px", maxHeight: "120px" }}
              disabled={isLoading}
            />
            <button
              onClick={sendMessage}
              disabled={isLoading || !input.trim()}
              className="bg-black text-white p-3 rounded-xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-800 transition-all duration-200 transform hover:scale-105 active:scale-95"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
