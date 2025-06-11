"use client";

import { useState, useEffect, useRef } from "react";
import {
  Send,
  Instagram,
  ArrowRight,
  Store,
  Package,
  DollarSign,
  Camera,
  Sparkles,
} from "lucide-react";

type DesignStep =
  | "welcome"
  | "instagram"
  | "brand"
  | "products"
  | "visualization"
  | "pricing"
  | "storefront";

const stepLabels = {
  welcome: "Welcome",
  instagram: "Instagram Setup",
  brand: "Brand Vision",
  products: "Product Selection",
  visualization: "Product Visualization",
  pricing: "Pricing Structure",
  storefront: "Store Setup",
};

const welcomeMessage =
  "Your personal brand, effortlessly brought to life. Tell us your vision, and we'll connect the dots.";

// Mock data for demonstration
const mockProductSuggestions = [
  {
    name: "Custom T-Shirts",
    price: "$25-35",
    description: "High-quality cotton tees with your designs",
  },
  {
    name: "Branded Mugs",
    price: "$15-20",
    description: "Ceramic mugs perfect for your brand aesthetic",
  },
  {
    name: "Sticker Packs",
    price: "$8-12",
    description: "Vinyl stickers featuring your brand elements",
  },
];

const mockPricingOptions = [
  {
    name: "Premium",
    markup: "40-50%",
    description: "Higher margins, luxury positioning",
  },
  {
    name: "Competitive",
    markup: "25-35%",
    description: "Market competitive pricing",
  },
  {
    name: "Volume",
    markup: "15-25%",
    description: "Lower margins, higher volume strategy",
  },
];

export default function BrandBuilderFlow() {
  type Message = {
    text: string;
    sender: string;
    image?: string;
    products?: any[];
    pricing?: any[];
  };
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<DesignStep>("welcome");
  const [instagramUsername, setInstagramUsername] = useState("");
  const [brandInfo, setBrandInfo] = useState("");
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [selectedPricing, setSelectedPricing] = useState("");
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

  const handleStepProgression = async (userInput: string) => {
    const userMessage = { text: userInput, sender: "user" };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    let assistantMessage: Message;

    switch (currentStep) {
      case "welcome":
        // Check if input contains Instagram handle or seems like brand description
        if (
          userInput.includes("@") ||
          userInput.toLowerCase().includes("instagram")
        ) {
          const username = userInput.replace("@", "").split(" ")[0];
          setInstagramUsername(username);
          setCurrentStep("brand");
          assistantMessage = {
            text: `Great! I've noted your Instagram handle (@${username}). Now, tell me more about your brand vision and what you're looking to create. What's your brand's personality and target audience?`,
            sender: "assistant",
          };
        } else {
          setBrandInfo(userInput);
          setCurrentStep("instagram");
          assistantMessage = {
            text: "Thanks for sharing your brand vision! To better understand your aesthetic and audience, would you like to connect your Instagram account? Just share your handle, or type 'skip' to proceed without Instagram integration.",
            sender: "assistant",
          };
        }
        break;

      case "instagram":
        if (userInput.toLowerCase() === "skip") {
          setCurrentStep("brand");
          assistantMessage = {
            text: "No problem! Let's focus on your brand vision. Can you tell me more about your brand's personality, target audience, and what kind of products you're envisioning?",
            sender: "assistant",
          };
        } else {
          const username = userInput.replace("@", "");
          setInstagramUsername(username);
          setCurrentStep("brand");
          assistantMessage = {
            text: `Perfect! I've connected to @${username}. Based on your Instagram aesthetic, let's define your brand vision. What's the core message and vibe you want your products to convey?`,
            sender: "assistant",
          };
        }
        break;

      case "brand":
        setBrandInfo(userInput);
        setCurrentStep("products");
        assistantMessage = {
          text: "Based on your brand description, here are some product suggestions that could work well for you:",
          sender: "assistant",
          products: mockProductSuggestions,
        };
        break;

      case "products":
        const selectedProduct = userInput.toLowerCase();
        setSelectedProducts([selectedProduct]);
        setCurrentStep("visualization");
        assistantMessage = {
          text: `Excellent choice! Let's visualize your ${selectedProduct}. I'm generating some design concepts based on your brand vision...`,
          sender: "assistant",
          image:
            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=300&fit=crop&crop=center",
        };
        break;

      case "visualization":
        setCurrentStep("pricing");
        assistantMessage = {
          text: "Great feedback on the design! Now let's talk pricing strategy. Here are some options based on your product selection:",
          sender: "assistant",
          pricing: mockPricingOptions,
        };
        break;

      case "pricing":
        setSelectedPricing(userInput);
        setCurrentStep("storefront");
        assistantMessage = {
          text: `Perfect! With your ${selectedPricing} pricing strategy, we're ready to set up your storefront. I can help you create a simple store page or integrate with platforms like Shopify, Etsy, or create a custom solution. What's your preference?`,
          sender: "assistant",
        };
        break;

      case "storefront":
        assistantMessage = {
          text: `Fantastic! Your brand is coming together beautifully. I've noted your storefront preferences. Here's a summary of what we've built:\n\n• Brand: ${brandInfo}\n• Products: ${selectedProducts.join(
            ", "
          )}\n• Pricing: ${selectedPricing}\n• Platform: ${userInput}\n\nWould you like me to help you with any specific aspects or move forward with implementation?`,
          sender: "assistant",
        };
        break;

      default:
        assistantMessage = {
          text: "I'm here to help with your brand journey. What would you like to explore next?",
          sender: "assistant",
        };
    }

    setMessages((prev) => [...prev, assistantMessage]);
    setIsLoading(false);
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const messageText = input;
    setInput("");
    await handleStepProgression(messageText);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleQuickAction = async (action: string) => {
    setInput(action);
    await handleStepProgression(action);
  };

  const getStepIcon = (step: DesignStep) => {
    switch (step) {
      case "welcome":
        return <Sparkles className="w-4 h-4" />;
      case "instagram":
        return <Instagram className="w-4 h-4" />;
      case "brand":
        return <Sparkles className="w-4 h-4" />;
      case "products":
        return <Package className="w-4 h-4" />;
      case "visualization":
        return <Camera className="w-4 h-4" />;
      case "pricing":
        return <DollarSign className="w-4 h-4" />;
      case "storefront":
        return <Store className="w-4 h-4" />;
    }
  };

  const getInputPlaceholder = () => {
    switch (currentStep) {
      case "welcome":
        return "Tell us about your brand vision or share your Instagram handle...";
      case "instagram":
        return "Enter your Instagram username or type 'skip'...";
      case "brand":
        return "Describe your brand's personality and target audience...";
      case "products":
        return "Choose a product or ask for more suggestions...";
      case "visualization":
        return "Share your thoughts on the design concepts...";
      case "pricing":
        return "Select a pricing strategy or ask for details...";
      case "storefront":
        return "Choose your preferred platform or ask for recommendations...";
      default:
        return "Type your message...";
    }
  };

  const renderQuickActions = () => {
    switch (currentStep) {
      case "products":
        return (
          <div className="flex flex-wrap gap-2 mb-4">
            {mockProductSuggestions.map((product, index) => (
              <button
                key={index}
                onClick={() => handleQuickAction(product.name)}
                className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm transition-colors text-black"
              >
                {product.name}
              </button>
            ))}
          </div>
        );
      case "pricing":
        return (
          <div className="flex flex-wrap gap-2 mb-4">
            {mockPricingOptions.map((option, index) => (
              <button
                key={index}
                onClick={() => handleQuickAction(option.name)}
                className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm transition-colors text-black"
              >
                {option.name} ({option.markup})
              </button>
            ))}
          </div>
        );
      case "storefront":
        return (
          <div className="flex flex-wrap gap-2 mb-4">
            {["Shopify", "Etsy", "Custom Website", "Instagram Shop"].map(
              (platform) => (
                <button
                  key={platform}
                  onClick={() => handleQuickAction(platform)}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm transition-colors text-black"
                >
                  {platform}
                </button>
              )
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl h-[90vh] flex flex-col bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-900">
              Brand Builder
            </h1>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              {getStepIcon(currentStep)}
              <span>{stepLabels[currentStep]}</span>
            </div>
          </div>
          {/* Progress Steps */}
          <div className="mt-4 flex items-center space-x-2 overflow-x-auto">
            {Object.entries(stepLabels).map(([step, label], index) => (
              <div key={step} className="flex items-center flex-shrink-0">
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
            <div key={index} className="space-y-3">
              <div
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
                      <img
                        src={msg.image}
                        alt="Generated product"
                        className="rounded-lg w-full"
                      />
                    </div>
                  )}
                  {msg.products && (
                    <div className="mt-3 space-y-2">
                      {msg.products.map((product, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-white rounded-lg border"
                        >
                          <div className="font-medium">{product.name}</div>
                          <div className="text-green-600 font-medium">
                            {product.price}
                          </div>
                          <div className="text-gray-600 text-xs">
                            {product.description}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {msg.pricing && (
                    <div className="mt-3 space-y-2">
                      {msg.pricing.map((option, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-white rounded-lg border"
                        >
                          <div className="font-medium">{option.name}</div>
                          <div className="text-blue-600 font-medium">
                            {option.markup}
                          </div>
                          <div className="text-gray-600 text-xs">
                            {option.description}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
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
          {renderQuickActions()}
          <div className="flex gap-3 items-end">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={getInputPlaceholder()}
              className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200 text-black"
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
