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
  Upload,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import useCurrentUser from "@/hooks/useCurrentUser";
import { Button } from "@/components/ui/button";
import { signOut } from "next-auth/react";
import Link from "next/link";

type DesignStep =
  | "welcome" // This step will now handle initial profile info
  | "product-suggestions"
  | "product-selection"
  | "product-design"
  | "store-theme"
  | "storefront-preview"
  | "pricing"
  | "factory-approval"
  | "final-launch";

const stepLabels = {
  welcome: "Welcome & Profile Setup", // Updated label
  "product-suggestions": "Product Ideas",
  "product-selection": "Product Selection",
  "product-design": "Product Design",
  "store-theme": "Store Theme",
  "storefront-preview": "Store Preview",
  pricing: "Pricing Strategy",
  "factory-approval": "Factory Approval",
  "final-launch": "Launch Ready",
};

type Message = {
  text: string;
  sender: string;
  image?: string;
  products?: any[];
  themes?: any[];
  pricing?: any[];
  storePreview?: any;
  showUpload?: boolean;
  showQuickActions?: boolean;
  quickActions?: string[];
};

export default function BrandBuilderFlow() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<DesignStep>("welcome");

  // User data state
  const [instagramUsername, setInstagramUsername] = useState("");
  const [userProfile, setUserProfile] = useState({
    vibe: "",
    audience: "",
    interests: "",
    uploadedPhotos: [],
  });
  const [selectedProductCategory, setSelectedProductCategory] = useState("");
  const [productDesign, setProductDesign] = useState({
    customText: "",
    logoUrl: "",
    designPreferences: "",
  });
  const [selectedTheme, setSelectedTheme] = useState("");
  const [selectedPricing, setSelectedPricing] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    // Initial welcome messages
    const welcomeMessages = [
      {
        text: "Let's launch your new brand. I'll guide you step by step - no design, business, or tech skills needed. Just tell me what you like, and I'll do the heavy lifting 🚀",
        sender: "assistant",
      },
      {
        text: "Let's get to know you so we can suggest the perfect product ideas. You can log in with Instagram, upload photos/reels, or just tell us about yourself.",
        sender: "assistant",
        showQuickActions: true,
        quickActions: [
          "Login with Instagram",
          "Upload Photos/Reels",
          "Tell us about yourself",
        ],
      },
    ];
    setMessages(welcomeMessages);
  }, []);

  const handleStepProgression = async (
    userInput: string,
    actionType?: string
  ) => {
    const userMessage = { text: userInput, sender: "user" };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      let assistantMessage: Message;
      let nextStep: DesignStep = currentStep;

      switch (currentStep) {
        case "welcome": // This now handles what "profile-setup" used to handle as well
          if (
            actionType === "instagram" ||
            userInput.includes("@") ||
            userInput.toLowerCase().includes("instagram")
          ) {
            const username = userInput.replace("@", "").split(" ")[0];
            setInstagramUsername(username);
            nextStep = "product-suggestions"; // Directly move to product suggestions

            const response = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: userInput,
                context: {
                  step: "product-suggestions", // Request product suggestions
                  instagramUsername: username,
                  setupType: "instagram",
                },
              }),
            });

            const data = await response.json();
            assistantMessage = {
              text: data.reply,
              sender: "assistant",
              products: data.products, // Expect products back
              showQuickActions: true,
              quickActions: [
                "Generate New Ideas",
                "I have other products in mind",
              ],
            };
          } else if (
            actionType === "upload" ||
            userInput.toLowerCase().includes("upload")
          ) {
            nextStep = "product-suggestions"; // Directly move to product suggestions
            assistantMessage = {
              text: "Great! Please upload a few photos or reels that represent your style and content. Once uploaded, I'll suggest product ideas based on your visuals.",
              sender: "assistant",
              showUpload: true,
              showQuickActions: true, // Allow user to proceed after "uploading" (simulated)
              quickActions: [
                "I've uploaded my content, suggest products",
                "Tell us about yourself instead",
              ],
            };
            // In a real app, you'd handle the actual file upload here.
            // For now, assume a quick action will trigger product suggestions after "upload".
          } else {
            // Manual profile description (vibe and audience combined for simplicity)
            setUserProfile((prev) => ({
              ...prev,
              vibe: userInput,
              audience: userInput,
            })); // Combine for now
            nextStep = "product-suggestions";

            const response = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: userInput,
                context: {
                  step: "product-suggestions",
                  userProfile: { vibe: userInput, audience: userInput }, // Send combined info
                },
              }),
            });

            const data = await response.json();
            assistantMessage = {
              text: data.reply,
              sender: "assistant",
              products: data.products,
              showQuickActions: true,
              quickActions: [
                "Generate New Ideas",
                "I have other products in mind",
              ],
            };
          }
          break;

        case "product-suggestions":
          if (userInput === "Generate New Ideas") {
            // Regenerate product ideas
            const regenResponse = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: "Generate new product ideas",
                context: {
                  step: "product-suggestions",
                  instagramUsername,
                  userProfile,
                  regenerate: true,
                },
              }),
            });

            const regenData = await regenResponse.json();
            assistantMessage = {
              text: regenData.reply,
              sender: "assistant",
              products: regenData.products,
              showQuickActions: true,
              quickActions: [
                "Generate New Ideas",
                "I have other products in mind",
              ],
            };
          } else if (
            userInput === "I've uploaded my content, suggest products"
          ) {
            // This is a quick action after "upload photos"
            nextStep = "product-suggestions";
            const response = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: "User uploaded photos, now suggest products.",
                context: {
                  step: "product-suggestions",
                  userProfile: { uploadedPhotos: ["mock_url_1", "mock_url_2"] }, // Simulate uploaded photos
                  setupType: "upload",
                },
              }),
            });
            const data = await response.json();
            assistantMessage = {
              text: data.reply,
              sender: "assistant",
              products: data.products,
              showQuickActions: true,
              quickActions: [
                "Generate New Ideas",
                "I have other products in mind",
              ],
            };
          } else {
            // Product selected or custom idea
            setSelectedProductCategory(userInput);
            nextStep = "product-selection";

            const selectionResponse = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: userInput,
                context: {
                  step: "product-selection",
                  instagramUsername,
                  userProfile,
                  selectedProduct: userInput,
                },
              }),
            });

            const selectionData = await selectionResponse.json();
            assistantMessage = {
              text: selectionData.reply,
              sender: "assistant",
            };
          }
          break;

        case "product-selection":
          // Confirm selection and move to design
          nextStep = "product-design";

          const designResponse = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: userInput,
              context: {
                step: "product-design",
                instagramUsername,
                userProfile,
                selectedProductCategory,
                confirmation: userInput,
              },
            }),
          });

          const designData = await designResponse.json();
          assistantMessage = {
            text: designData.reply,
            sender: "assistant",
            showUpload: true, // Keep showUpload here for design assets
            showQuickActions: true,
            quickActions: [
              "I'm happy with this design",
              "Let me customize it more",
            ],
          };
          break;

        case "product-design":
          if (userInput === "I'm happy with this design") {
            nextStep = "store-theme";

            const themeResponse = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: "Generate store themes",
                context: {
                  step: "store-theme",
                  instagramUsername,
                  userProfile,
                  selectedProductCategory,
                  productDesign,
                },
              }),
            });

            const themeData = await themeResponse.json();
            assistantMessage = {
              text: themeData.reply,
              sender: "assistant",
              themes: themeData.themes,
            };
          } else {
            // Continue customizing
            setProductDesign((prev) => ({ ...prev, customText: userInput }));

            const customResponse = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: userInput,
                context: {
                  step: "product-design",
                  instagramUsername,
                  userProfile,
                  selectedProductCategory,
                  customization: userInput,
                },
              }),
            });

            const customData = await customResponse.json();
            assistantMessage = {
              text: customData.reply,
              sender: "assistant",
              image: customData.image,
              showQuickActions: true,
              quickActions: [
                "I'm happy with this design",
                "Let me make more changes",
              ],
            };
          }
          break;

        case "store-theme":
          setSelectedTheme(userInput);
          nextStep = "storefront-preview";

          const previewResponse = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: userInput,
              context: {
                step: "storefront-preview",
                instagramUsername,
                userProfile,
                selectedProductCategory,
                productDesign,
                selectedTheme: userInput,
              },
            }),
          });

          const previewData = await previewResponse.json();
          assistantMessage = {
            text: previewData.reply,
            sender: "assistant",
            storePreview: previewData.storePreview,
            showQuickActions: true,
            quickActions: [
              "I love it! Let's proceed",
              "I want to make changes",
            ],
          };
          break;

        case "storefront-preview":
          if (userInput === "I love it! Let's proceed") {
            nextStep = "factory-approval";

            assistantMessage = {
              text: "🏭 Negotiating the best prices for you...",
              sender: "assistant",
            };

            // Simulate factory approval process
            setTimeout(async () => {
              const factoryMessage = {
                text: "Good news! Our partner factory has approved your product. They are already working on creating your sample. 🎉",
                sender: "assistant",
              };
              setMessages((prev) => [...prev, factoryMessage]);
              setCurrentStep("pricing");
            }, 3000);
          } else {
            // Handle changes
            const changeResponse = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: userInput,
                context: {
                  step: "storefront-preview",
                  changes: userInput,
                  instagramUsername,
                  userProfile,
                  selectedProductCategory,
                  productDesign,
                  selectedTheme,
                },
              }),
            });

            const changeData = await changeResponse.json();
            assistantMessage = {
              text: changeData.reply,
              sender: "assistant",
              storePreview: changeData.storePreview,
            };
          }
          break;

        case "factory-approval":
          // This step is handled automatically above
          nextStep = "pricing";
          assistantMessage = {
            text: "Processing factory approval...",
            sender: "assistant",
          };
          break;

        case "pricing":
          if (!userInput.includes("Last step")) {
            // Show pricing options
            const pricingResponse = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: "Show pricing options",
                context: {
                  step: "pricing",
                  instagramUsername,
                  userProfile,
                  selectedProductCategory,
                  productDesign,
                  selectedTheme,
                },
              }),
            });

            const pricingData = await pricingResponse.json();
            assistantMessage = {
              text: pricingData.reply,
              sender: "assistant",
              pricing: pricingData.pricing,
            };
          } else {
            // Final pricing selection
            setSelectedPricing(userInput);
            nextStep = "final-launch";

            const finalResponse = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: userInput,
                context: {
                  step: "final-launch",
                  instagramUsername,
                  userProfile,
                  selectedProductCategory,
                  productDesign,
                  selectedTheme,
                  selectedPricing: userInput,
                },
              }),
            });

            const finalData = await finalResponse.json();
            assistantMessage = {
              text: finalData.reply,
              sender: "assistant",
              showQuickActions: true,
              quickActions: ["View My Store", "Start Selling Now"],
            };
          }
          break;

        default:
          assistantMessage = {
            text: "I'm here to help with your brand journey. What would you like to explore next?",
            sender: "assistant",
          };
      }

      setCurrentStep(nextStep);
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Failed to get AI response:", error);
      setMessages((prev) => [
        ...prev,
        {
          text: "Sorry, I encountered an error. Please try again.",
          sender: "system-error",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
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
    await handleStepProgression(action, getActionType(action));
  };

  const getActionType = (action: string) => {
    if (action.includes("Instagram")) return "instagram";
    if (action.includes("Upload")) return "upload";
    if (action.includes("suggest products"))
      return "suggest-products-after-upload"; // New action type
    return "text";
  };

  const getStepIcon = (step: DesignStep) => {
    switch (step) {
      case "welcome":
        return <Sparkles className="w-4 h-4" />;
      case "product-suggestions":
      case "product-selection":
        return <Package className="w-4 h-4" />;
      case "product-design":
        return <Camera className="w-4 h-4" />;
      case "store-theme":
      case "storefront-preview":
        return <Store className="w-4 h-4" />;
      case "pricing":
        return <DollarSign className="w-4 h-4" />;
      case "factory-approval":
      case "final-launch":
        return <ExternalLink className="w-4 h-4" />;
    }
  };

  const getInputPlaceholder = () => {
    switch (currentStep) {
      case "welcome":
        return "Tell me about your vibe, audience, or share your Instagram handle...";
      case "product-suggestions":
        return "Choose a product category or tell me what you have in mind...";
      case "product-selection":
        return "Let's go with this product or suggest changes...";
      case "product-design":
        return "What text, quotes, or design elements do you want on your product...";
      case "store-theme":
        return "Describe your ideal store vibe, colors, or aesthetic...";
      case "storefront-preview":
        return "What changes would you like to make to your store...";
      case "pricing":
        return "Choose your pricing strategy or suggest your own price...";
      default:
        return "Type your message...";
    }
  };

  const renderQuickActions = (quickActions?: string[]) => {
    if (!quickActions) return null;

    return (
      <div className="flex flex-wrap gap-2 mb-4">
        {quickActions.map((action) => (
          <button
            key={action}
            onClick={() => handleQuickAction(action)}
            className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm transition-colors flex items-center gap-2"
          >
            {action.includes("Instagram") && <Instagram className="w-4 h-4" />}
            {action.includes("Upload") && <Upload className="w-4 h-4" />}
            {action.includes("Generate") && <RefreshCw className="w-4 h-4" />}
            {action}
          </button>
        ))}
      </div>
    );
  };

  const renderMessageContent = (msg: Message) => {
    return (
      <div className="space-y-3">
        {msg.text && <div>{msg.text}</div>}

        {msg.image && (
          <div className="mt-3">
            <img
              src={msg.image}
              alt="Generated product"
              className="rounded-lg w-full max-w-sm"
            />
          </div>
        )}

        {msg.products && (
          <div className="mt-3 grid grid-cols-1 gap-3">
            {msg.products.map((product, idx) => (
              <button
                key={idx}
                onClick={() => handleQuickAction(product.name)}
                className="p-4 bg-white rounded-lg border hover:border-black transition-colors text-left"
              >
                <div className="font-medium text-black">{product.name}</div>
                <div className="text-gray-600 text-sm mt-1">
                  {product.description}
                </div>
                <div className="text-blue-600 font-medium mt-2">
                  {product.category}
                </div>
              </button>
            ))}
          </div>
        )}

        {msg.themes && (
          <div className="mt-3 grid grid-cols-2 gap-3">
            {msg.themes.map((theme, idx) => (
              <button
                key={idx}
                onClick={() => handleQuickAction(theme.name)}
                className="p-4 bg-white rounded-lg border hover:border-black transition-colors text-left"
              >
                <div className="font-medium text-black">{theme.name}</div>
                <div className="text-gray-600 text-sm mt-1">
                  {theme.description}
                </div>
                <div
                  className="w-full h-20 mt-2 rounded"
                  style={{ backgroundColor: theme.primaryColor }}
                ></div>
              </button>
            ))}
          </div>
        )}

        {msg.pricing && (
          <div className="mt-3 grid grid-cols-1 gap-3">
            {msg.pricing.map((option, idx) => (
              <button
                key={idx}
                onClick={() =>
                  handleQuickAction(`${option.name} - $${option.price}`)
                }
                className="p-4 bg-white rounded-lg border hover:border-black transition-colors text-left"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-medium text-black">{option.name}</div>
                    <div className="text-gray-600 text-sm mt-1">
                      {option.description}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-green-600">
                      ${option.price}
                    </div>
                    <div className="text-sm text-gray-500">
                      Profit: ${option.profit}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {msg.storePreview && (
          <div className="mt-3 p-4 bg-gray-50 rounded-lg border">
            <div className="font-medium text-black mb-2">
              Your Store Preview
            </div>
            <div className="aspect-video bg-white rounded border flex items-center justify-center">
              <div className="text-center">
                <Store className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                <div className="text-sm text-gray-600">
                  {msg.storePreview.name}
                </div>
                <div className="text-xs text-gray-500">
                  {msg.storePreview.url}
                </div>
              </div>
            </div>
          </div>
        )}

        {msg.showUpload && (
          <div className="mt-3 p-4 border-2 border-dashed border-gray-300 rounded-lg text-center">
            <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
            <div className="text-sm text-gray-600">
              Upload photos, logos, or inspiration images
            </div>
            <button className="mt-2 px-4 py-2 bg-black text-white rounded-lg text-sm">
              Choose Files
            </button>
          </div>
        )}

        {msg.showQuickActions && renderQuickActions(msg.quickActions)}
      </div>
    );
  };

  const user = useCurrentUser();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="h-[90vh] flex mr-8">
        <div className="bg-white rounded-2xl shadow-xl h-fit p-4 min-w-40">
          {user ? (
            <div className="flex flex-col gap-2">
              <p>{user.email}</p>
              <Button onClick={() => signOut()}>Log out</Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Button asChild>
                <Link href="/auth/login">Log in</Link>
              </Button>
              <Button
                asChild
                variant="secondary"
                className="bg-gradient-to-r from-secondary to-secondary/80"
              >
                <Link href="/auth/signup">Sign up</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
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
                    max-w-[85%] px-4 py-3 rounded-2xl text-sm shadow-sm
                    ${
                      msg.sender === "user"
                        ? "bg-black text-white"
                        : msg.sender === "system-error"
                        ? "bg-red-50 text-red-600 border border-red-200"
                        : "bg-gray-50 text-gray-900"
                    }
                  `}
                >
                  {renderMessageContent(msg)}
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
