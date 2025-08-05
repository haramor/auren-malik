/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  useState,
  useEffect,
  useRef,
  useMemo,
  JSX,
  useCallback,
  memo,
} from "react";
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
  AlertTriangle,
  BarChart3,
  Settings,
  Edit,
} from "lucide-react";
import useCurrentUser from "@/hooks/useCurrentUser";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { signOut } from "next-auth/react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Image from "next/image";

type DesignStep =
  | "welcome"
  | "product-suggestions"
  | "product-selection"
  | "product-design"
  | "store-theme"
  | "storefront-preview"
  | "pricing"
  | "factory-approval"
  | "final-launch";

const stepLabels = {
  welcome: "Welcome & Profile Setup",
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
  products?: Product[];
  themes?: Theme[];
  pricing?: PricingOption[];
  storePreview?: StorePreview;
  showUpload?: boolean;
  showQuickActions?: boolean;
  quickActions?: string[];
  isTyping?: boolean;
  typingComplete?: boolean;
  siteCreated?: boolean;
  site?: {
    _id: string;
    title: string;
    subdomain: string;
    url: string;
    builderUrl: string;
    dashboardUrl: string;
  };
  product?: {
    _id: string;
    title: string;
    basePrice: number;
    url: string;
  };
  siteMessage?: string;
};

interface Product {
  name: string;
  description: string;
  category: string;
  audience: string;
}

interface Theme {
  name: string;
  description: string;
  primaryColor: string;
  accent: string;
  vibe: string;
}

interface PricingOption {
  name: string;
  description: string;
  price: number;
  cost: number;
  profit: number;
  margin: string;
  strategy: string;
}

interface StorePreview {
  name: string;
  url: string;
  theme: string;
  featuredProduct: string;
  description: string;
}

interface UserProfile {
  vibe: string;
  audience: string;
  interests: string;
  uploadedPhotos: string[];
}

const tokenize = (text: string): string[] => {
  // This regex finds markdown delimiters, sequences of spaces, or words.
  const regex = /(\*\*|\*|~~|`)|(\s+)|([^\s*~`]+)/g;
  return text.match(regex) || [];
};

const TypingText = ({
  text,
  speed = 150, // This speed is now per-token
  onComplete,
}: {
  text: string;
  speed?: number;
  onComplete?: () => void;
}) => {
  const [displayedTokens, setDisplayedTokens] = useState<string[]>([]);
  const allTokens = useMemo(() => tokenize(text), [text]);

  useEffect(() => {
    // Reset animation if the text prop changes
    setDisplayedTokens([]);
  }, [text]);

  useEffect(() => {
    if (displayedTokens.length < allTokens.length) {
      const timer = setTimeout(() => {
        setDisplayedTokens(allTokens.slice(0, displayedTokens.length + 1));
      }, speed);
      return () => clearTimeout(timer);
    } else if (onComplete) {
      onComplete();
    }
  }, [displayedTokens, allTokens, speed, onComplete]);

  // We delegate the complex rendering logic to a new component
  return <AnimatedMarkdownRenderer tokens={displayedTokens} />;
};

const AnimatedMarkdownRenderer = ({ tokens }: { tokens: string[] }) => {
  const stack: string[] = [];
  const elements: React.ReactNode[] = [];

  const tagMap: Record<string, string> = {
    "**": "strong",
    "*": "em",
    "~~": "s",
    "`": "code",
  };

  tokens.forEach((token, index) => {
    const mappedTag = tagMap[token];

    if (mappedTag) {
      // If the token is a delimiter, we update the stack
      if (stack.length > 0 && stack[stack.length - 1] === mappedTag) {
        stack.pop(); // It's a closing tag
      } else {
        stack.push(mappedTag); // It's an opening tag
      }
    } else {
      // If it's a word or space, we render it
      let content = <>{token}</>;

      // Wrap the content in the currently active tags from the stack
      for (let i = stack.length - 1; i >= 0; i--) {
        const Tag = stack[i] as keyof JSX.IntrinsicElements;
        content = <Tag>{content}</Tag>;
      }

      // Finally, wrap everything in an animated span
      elements.push(
        <span key={index} className="word-fade-in">
          {content}
        </span>
      );
    }
  });

  return <div>{elements}</div>;
};

// Separate Instagram Modal Component to prevent re-renders
const InstagramModalComponent = memo(
  ({
    isOpen,
    onClose,
    onSubmit,
  }: {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (username: string) => void;
  }) => {
    const [localInput, setLocalInput] = useState("");
    const [isLoading, setIsLoading] = useState(false); // Local loading state for UX

    const handleSubmit = useCallback(() => {
      if (localInput.trim()) {
        setIsLoading(true);
        onSubmit(localInput.trim());
        // No need to set loading to false here, as the modal will close
      }
    }, [localInput, onSubmit]);

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && localInput.trim()) {
          e.preventDefault();
          handleSubmit();
        }
      },
      [localInput, handleSubmit]
    );

    const handleClose = useCallback(
      (open: boolean) => {
        if (!open) {
          setLocalInput("");
          onClose();
        }
      },
      [onClose]
    );

    // Reset local input when modal closes
    useEffect(() => {
      if (!isOpen) {
        setLocalInput("");
        setIsLoading(false);
      }
    }, [isOpen]);

    return (
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[400px] space-y-4">
          <DialogHeader>
            <div className="flex justify-center items-center mb-2">
              <Instagram className="w-8 h-8 text-pink-500" />
            </div>
            <DialogTitle className="text-xl font-bold text-gray-900 text-center">
              Connect Your Instagram
            </DialogTitle>
            <DialogDescription className="text-center text-gray-600">
              Enter your Instagram username or profile link to analyze your
              brand vibe
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Instagram Username or Link
              </label>
              <input
                type="text"
                value={localInput}
                onChange={(e) => setLocalInput(e.target.value)}
                placeholder="@username or instagram.com/username"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                disabled={isLoading}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                autoFocus
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => handleClose(false)}
                className="flex-1"
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
                disabled={!localInput.trim() || isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Analyzing...
                  </div>
                ) : (
                  "Analyze Profile"
                )}
              </Button>
            </div>
          </div>

          <p className="text-xs text-gray-500 text-center">
            We'll analyze your public content to understand your brand vibe
          </p>
        </DialogContent>
      </Dialog>
    );
  }
);

InstagramModalComponent.displayName = "InstagramModalComponent";

export default function BrandBuilderFlow() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<DesignStep>("welcome");
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [showInstagramModal, setShowInstagramModal] = useState(false);
  const [showNewConversationModal, setShowNewConversationModal] =
    useState(false);
  const [welcomeInitialized, setWelcomeInitialized] = useState(false);

  // Add a new state to track the history of steps for rewinding
  const [stepHistory, setStepHistory] = useState<
    { step: DesignStep; messageIndex: number; userInput?: string }[]
  >([]);

  // User data state
  const [instagramUsername, setInstagramUsername] = useState("");
  const [userProfile, setUserProfile] = useState<UserProfile>({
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
    imageUrl: "", // To store the generated image URL
    imageJson: null as any, // To store the JSON structure used for image generation
  });
  const [selectedTheme, setSelectedTheme] = useState("");
  const [_selectedPricing, setSelectedPricing] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const user = useCurrentUser();

  const allSteps = Object.keys(stepLabels) as DesignStep[];
  const currentStepIndex = allSteps.indexOf(currentStep);

  // Storage key for persisting conversation
  const STORAGE_KEY = "brand-builder-conversation";

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Save conversation state to localStorage
  const saveConversation = useCallback(() => {
    try {
      const conversationState = {
        messages,
        currentStep,
        stepHistory,
        instagramUsername,
        userProfile,
        selectedProductCategory,
        productDesign,
        selectedTheme,
        _selectedPricing,
        welcomeInitialized,
        timestamp: Date.now(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversationState));
    } catch (error) {
      console.warn("Failed to save conversation:", error);
    }
  }, [
    messages,
    currentStep,
    stepHistory,
    instagramUsername,
    userProfile,
    selectedProductCategory,
    productDesign,
    selectedTheme,
    _selectedPricing,
    welcomeInitialized,
  ]);

  // Load conversation state from localStorage
  const loadConversation = useCallback(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return false;

      const conversationState = JSON.parse(saved);
      const isRecent =
        Date.now() - conversationState.timestamp < 24 * 60 * 60 * 1000; // 24 hours

      if (!isRecent) {
        localStorage.removeItem(STORAGE_KEY);
        return false;
      }

      // Restore state
      setMessages(conversationState.messages || []);
      setCurrentStep(conversationState.currentStep || "welcome");
      setStepHistory(conversationState.stepHistory || []);
      setInstagramUsername(conversationState.instagramUsername || "");
      setUserProfile(
        conversationState.userProfile || {
          vibe: "",
          audience: "",
          interests: "",
          uploadedPhotos: [],
        }
      );
      setSelectedProductCategory(
        conversationState.selectedProductCategory || ""
      );
      setProductDesign(
        conversationState.productDesign || {
          customText: "",
          logoUrl: "",
          designPreferences: "",
          imageUrl: "",
          imageJson: null,
        }
      );
      setSelectedTheme(conversationState.selectedTheme || "");
      setSelectedPricing(conversationState._selectedPricing || "");
      setWelcomeInitialized(conversationState.welcomeInitialized || false);

      return true;
    } catch (error) {
      console.warn("Failed to load conversation:", error);
      localStorage.removeItem(STORAGE_KEY);
      return false;
    }
  }, []);

  // Clear saved conversation
  const clearConversation = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.warn("Failed to clear conversation:", error);
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Load conversation on mount
  useEffect(() => {
    const conversationLoaded = loadConversation();

    if (!conversationLoaded && !welcomeInitialized) {
      setWelcomeInitialized(true);
      const welcomeMessages = [
        {
          text: "Let's launch your new brand. I'll guide you step by step - no design, business, or tech skills needed. Just tell me what you like, and I'll do the heavy lifting 🚀",
          sender: "assistant",
          isTyping: true,
          typingComplete: false,
        },
      ];
      setMessages(welcomeMessages);

      setTimeout(() => {
        setMessages((prev) => {
          const updatedMessages = [
            ...prev.map((msg) => ({ ...msg, typingComplete: true })),
            {
              text: "Let's get to know you so we can suggest the perfect product ideas. You can log in with Instagram, upload photos, or just tell us about yourself.",
              sender: "assistant",
              showQuickActions: true,
              quickActions: ["Login with Instagram", "Upload Photos"],
              isTyping: true,
              typingComplete: false,
            },
          ];
          setStepHistory([
            { step: "welcome", messageIndex: updatedMessages.length },
          ]);
          return updatedMessages;
        });
      }, 5000);
    }
  }, [loadConversation, welcomeInitialized]);

  useEffect(() => {
    if (stepHistory.length > 0) {
      // console.log("Step history updated:", stepHistory);
    }
  }, [stepHistory]);

  // Save conversation whenever important state changes
  useEffect(() => {
    if (welcomeInitialized) {
      saveConversation();
    }
  }, [
    saveConversation,
    messages,
    currentStep,
    stepHistory,
    instagramUsername,
    userProfile,
    selectedProductCategory,
    productDesign,
    selectedTheme,
    _selectedPricing,
    welcomeInitialized,
  ]);

  const addTypingMessage = (messageData: Partial<Message>) => {
    const typingMessage: Message = {
      text: messageData.text || "",
      sender: "assistant",
      isTyping: true,
      typingComplete: false,
      ...messageData,
    };

    setMessages((prev) => [...prev, typingMessage]);

    setTimeout(() => {
      setMessages((prev) =>
        prev.map((msg, index) =>
          index === prev.length - 1 ? { ...msg, typingComplete: true } : msg
        )
      );
    }, (messageData.text?.length || 0) * 30 + 500);
  };

  const handleStepProgression = async (
    userInput: string,
    actionType?: string,
    dataPayload?: string // Generic payload for images or usernames
  ) => {
    const userMessage = { text: userInput, sender: "user" };

    const updatedOldMessages = messages.map((msg) => ({
      ...msg,
      showQuickActions: false,
    }));

    const conversationForHistory = [...updatedOldMessages, userMessage];
    setMessages(conversationForHistory);
    setIsLoading(true);

    try {
      let assistantMessage: Message;
      let nextStep: DesignStep = currentStep;

      const conversationHistory = messages.map((msg) => ({
        role: msg.sender === "user" ? "user" : "assistant",
        content: msg.text,
      }));
      conversationHistory.push({ role: "user", content: userInput });

      switch (currentStep) {
        case "welcome":
          if (actionType === "instagram") {
            const username = dataPayload;
            if (!username) {
              throw new Error("Instagram username not provided.");
            }
            setInstagramUsername(username);
            nextStep = "product-suggestions";

            // First, analyze Instagram profile with Perplexity
            const instagramResponse = await fetch("/api/instagram", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                instagramUsername: username,
              }),
            });

            const instagramData = await instagramResponse.json();
            const vibeSummary = instagramData.vibeSummary || "";

            // Then, generate product suggestions based on Instagram analysis
            const response = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: userInput,
                conversationHistory,
                context: {
                  step: "product-suggestions",
                  instagramUsername: username,
                  setupType: "instagram",
                  vibeSummary: vibeSummary, // Pass the Instagram analysis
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
          } else if (actionType === "upload") {
            const uploadedImageBase64 = dataPayload;
            setUserProfile((prev) => ({
              ...prev,
              uploadedPhotos: ["uploaded_content"],
            }));
            nextStep = "product-suggestions";

            const response = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message:
                  "User uploaded photos, analyze visual content and suggest products.",
                conversationHistory,
                context: {
                  step: "product-suggestions",
                  userProfile: { uploadedPhotos: ["uploaded_content"] },
                  setupType: "upload",
                  currentDesignImageUrl: uploadedImageBase64
                    ? `data:image/jpeg;base64,${uploadedImageBase64}`
                    : undefined,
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
            setUserProfile((prev) => ({
              ...prev,
              vibe: userInput,
              audience: userInput,
            }));
            nextStep = "product-suggestions";

            const response = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: userInput,
                conversationHistory,
                context: {
                  step: "product-suggestions",
                  userProfile: { vibe: userInput, audience: userInput },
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

        // ... other cases remain unchanged ...
        case "product-suggestions":
          if (userInput === "Generate New Ideas") {
            const regenResponse = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: "Generate new product ideas",
                conversationHistory,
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
            nextStep = "product-suggestions";
            const response = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: "User uploaded photos, now suggest products.",
                conversationHistory,
                context: {
                  step: "product-suggestions",
                  userProfile: { uploadedPhotos: ["mock_url_1", "mock_url_2"] },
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
            setSelectedProductCategory(userInput);
            nextStep = "product-selection";

            const selectionResponse = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: userInput,
                conversationHistory,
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
          nextStep = "product-design";

          const designResponse = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: userInput,
              conversationHistory,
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
            showQuickActions: false,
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
                conversationHistory,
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
            const uploadedImageBase64 = dataPayload;
            const newCustomText = productDesign.customText
              ? `${productDesign.customText}, and ${userInput}`
              : userInput;
            let generatedImageUrl = productDesign.imageUrl;

            // Prepare image generation request - use previous JSON if available for modifications
            const imageGenBody: any = {
              image: uploadedImageBase64,
            };

            // If we have previous image JSON, use it for modifications
            if (productDesign.imageJson) {
              imageGenBody.previousImageJson = productDesign.imageJson;
              imageGenBody.prompt = userInput; // User's modification request
            } else {
              // First time generation - use conversation history
              imageGenBody.conversationHistory = conversationHistory;
              imageGenBody.prompt = newCustomText;
            }

            const imageGenResponse = await fetch("/api/image-gen", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(imageGenBody),
            });

            let generatedImageJson = productDesign.imageJson;
            if (imageGenResponse.ok) {
              const imageData = await imageGenResponse.json();
              if (imageData.imageUrl) {
                generatedImageUrl = imageData.imageUrl;
                generatedImageJson = imageData.imageJson; // Store the JSON for future modifications
                setProductDesign((prev) => ({
                  ...prev,
                  customText: newCustomText,
                  imageUrl: generatedImageUrl,
                  imageJson: generatedImageJson,
                }));
              }
            } else {
              console.error(
                "Image generation failed:",
                await imageGenResponse.text()
              );
            }

            const customResponse = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: userInput,
                conversationHistory,
                context: {
                  step: "product-design",
                  instagramUsername,
                  userProfile,
                  selectedProductCategory,
                  customization: userInput,
                  currentDesignImageUrl: generatedImageUrl,
                },
              }),
            });

            const customData = await customResponse.json();
            assistantMessage = {
              text: customData.reply,
              sender: "assistant",
              image: generatedImageUrl,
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
              conversationHistory,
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
            // First, try to create the site
            const storefrontResponse = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: userInput,
                conversationHistory,
                context: {
                  step: "storefront-preview",
                  instagramUsername,
                  userProfile,
                  selectedProductCategory,
                  productDesign,
                  selectedTheme,
                  currentDesignImageUrl: productDesign.imageUrl,
                },
              }),
            });

            const storefrontData = await storefrontResponse.json();

            if (storefrontData.siteCreated) {
              // Site was created successfully
              assistantMessage = {
                text: `🎉 Amazing! Your ${storefrontData.site.title} website is now live! 🚀\n\n${storefrontData.siteMessage}\n\nYour product "${storefrontData.product.title}" is ready for orders. Let's set up pricing and get you selling!`,
                sender: "assistant",
                siteCreated: true,
                site: storefrontData.site,
                product: storefrontData.product,
                siteMessage: storefrontData.siteMessage,
                showQuickActions: true,
                quickActions: [
                  "View My Website",
                  "Continue to Pricing",
                  "Customize Further",
                ],
              };
              nextStep = "factory-approval";
            } else {
              // Site creation failed or didn't happen, proceed normally
              nextStep = "factory-approval";
              assistantMessage = {
                text: "🏭 Negotiating the best prices for you...",
                sender: "assistant",
              };
            }

            if (!storefrontData.siteCreated) {
              setIsLoading(false);
              addTypingMessage(assistantMessage);
              setCurrentStep(nextStep);

              setTimeout(() => {
                const factoryMessage = {
                  text: "Good news! Our partner factory has approved your product. They are already working on creating your sample. 🎉",
                  sender: "assistant",
                };
                addTypingMessage(factoryMessage);
                setCurrentStep("pricing");
              }, 3000);
              return;
            }
          } else {
            const changeResponse = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: userInput,
                conversationHistory,
                context: {
                  step: "storefront-preview",
                  changes: userInput,
                  instagramUsername,
                  userProfile,
                  selectedProductCategory,
                  productDesign,
                  selectedTheme,
                  currentDesignImageUrl: productDesign.imageUrl,
                },
              }),
            });

            const changeData = await changeResponse.json();
            assistantMessage = {
              text: changeData.reply,
              sender: "assistant",
              storePreview: changeData.storePreview,
            };

            // Check if site was created during changes
            if (changeData.siteCreated) {
              assistantMessage.siteCreated = true;
              assistantMessage.site = changeData.site;
              assistantMessage.product = changeData.product;
              assistantMessage.siteMessage = changeData.siteMessage;
            }
          }
          break;

        case "factory-approval":
          nextStep = "pricing";
          assistantMessage = {
            text: "Processing factory approval...",
            sender: "assistant",
          };
          break;

        case "pricing":
          if (!userInput.includes("Last step")) {
            const pricingResponse = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: "Show pricing options",
                conversationHistory,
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
            setSelectedPricing(userInput);
            nextStep = "final-launch";

            const finalResponse = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: userInput,
                conversationHistory,
                context: {
                  step: "final-launch",
                  instagramUsername,
                  userProfile,
                  selectedProductCategory,
                  productDesign,
                  selectedTheme,
                  selectedPricing: userInput,
                  currentDesignImageUrl: productDesign.imageUrl,
                },
              }),
            });

            const finalData = await finalResponse.json();

            if (finalData.siteCreated) {
              assistantMessage = {
                text: `🎉🎊 CONGRATULATIONS! 🎊🎉\n\nYour ${finalData.site.title} business is officially LIVE! 🚀\n\n${finalData.siteMessage}\n\nYour "${finalData.product.title}" is ready for orders and the world is about to discover your amazing brand! Time to start selling! 💰`,
                sender: "assistant",
                siteCreated: true,
                site: finalData.site,
                product: finalData.product,
                siteMessage: finalData.siteMessage,
                showQuickActions: true,
                quickActions: [
                  "View My Live Store",
                  "Start Marketing",
                  "Customize Website",
                ],
              };
            } else {
              assistantMessage = {
                text: finalData.reply,
                sender: "assistant",
                showQuickActions: true,
                quickActions: ["View My Store", "Start Selling Now"],
              };
            }
          }
          break;

        default:
          assistantMessage = {
            text: "I'm here to help with your brand journey. What would you like to explore next?",
            sender: "assistant",
          };
      }

      if (nextStep !== currentStep) {
        setStepHistory((prev) => {
          const newHistory = prev.slice(0, allSteps.indexOf(currentStep) + 1);
          newHistory.push({
            step: nextStep,
            messageIndex: conversationForHistory.length,
            userInput: userInput,
          });
          return newHistory;
        });
      }

      setCurrentStep(nextStep);
      setIsLoading(false);
      addTypingMessage(assistantMessage);
    } catch (error) {
      console.error("Failed to get AI response:", error);
      setIsLoading(false);
      addTypingMessage({
        text: "Sorry, I encountered an error. Please try again.",
        sender: "system-error",
      });
    }
  };

  const sendMessage = async (dataPayload?: string) => {
    if (!user) {
      setShowAuthDialog(true);
      return;
    }
    if (!input.trim() && !dataPayload) return;

    const messageText = input;
    setInput("");
    await handleStepProgression(messageText, undefined, dataPayload);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleQuickAction = async (action: string) => {
    if (!user) {
      setShowAuthDialog(true);
      return;
    }
    if (action === "Login with Instagram" || action.includes("Instagram")) {
      setShowInstagramModal(true);
      return;
    }
    if (action === "Upload Photos") {
      const fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = "image/*";
      fileInput.multiple = true;
      fileInput.onchange = (event) => {
        const files = (event.target as HTMLInputElement).files;
        if (files && files.length > 0) {
          const file = files[0];
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64String = reader.result as string;
            const strippedBase64 = base64String.split(",")[1];
            handleStepProgression(
              "I've uploaded my content",
              "upload",
              strippedBase64
            );
          };
          reader.readAsDataURL(file);
        }
      };
      fileInput.click();
      return;
    }

    // Handle website-related actions
    if (action === "View My Website" || action === "View My Live Store") {
      // These will be handled by the href in the UI, no action needed here
      return;
    }
    if (action === "Continue to Pricing") {
      await handleStepProgression("Last step", "pricing");
      return;
    }
    if (action === "Customize Further" || action === "Customize Website") {
      // Could open builder or show customization options
      return;
    }
    if (action === "Start Marketing") {
      // Could show marketing tips or redirect to marketing tools
      return;
    }

    await handleStepProgression(action, getActionType(action));
  };

  const handleInstagramSubmit = useCallback(async (inputValue: string) => {
    // Extract username from URL or use as-is
    let username = inputValue.trim();
    if (username.includes("instagram.com/")) {
      const match = username.match(/instagram\.com\/([^/?]+)/);
      username = match ? match[1] : username;
    }
    username = username.replace("@", "");

    // Close modal
    setShowInstagramModal(false);

    // Call handleStepProgression directly, aligning with the upload flow.
    // The main `isLoading` state will be set inside `handleStepProgression`.
    await handleStepProgression(
      `Analyzing my Instagram: @${username}`, // User-facing message
      "instagram", // Action type for routing
      username // Payload with the actual username data
    );
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleInstagramModalClose = useCallback(() => {
    setShowInstagramModal(false);
  }, [handleStepProgression]);

  const handleStartNewConversation = useCallback(() => {
    clearConversation();
    window.location.reload();
  }, [clearConversation]);

  // New function to handle going back to a previous step
  const handleGoBack = (targetStep: DesignStep) => {
    // Prevent going back to the current step or a future step
    if (allSteps.indexOf(targetStep) >= currentStepIndex) return;

    const historyForTarget = stepHistory.find((h) => h.step === targetStep);
    if (!historyForTarget) {
      console.error("Could not find step in history:", targetStep);
      return;
    }

    const targetStepIndex = allSteps.indexOf(targetStep);

    // 1. Prune messages and history to the selected point
    setMessages((prev) => prev.slice(0, historyForTarget.messageIndex));
    setStepHistory((prev) => prev.slice(0, targetStepIndex + 1));

    // 2. Reset all state that was defined *after* the target step
    if (targetStepIndex < allSteps.indexOf("final-launch")) {
      setSelectedPricing("");
    }
    if (targetStepIndex < allSteps.indexOf("store-theme")) {
      setSelectedTheme("");
    }
    if (targetStepIndex < allSteps.indexOf("product-design")) {
      setProductDesign({
        customText: "",
        logoUrl: "",
        designPreferences: "",
        imageUrl: "",
        imageJson: null,
      });
    }
    if (targetStepIndex < allSteps.indexOf("product-selection")) {
      setSelectedProductCategory("");
    }
    if (targetStepIndex < allSteps.indexOf("product-suggestions")) {
      setInstagramUsername("");
      setUserProfile({
        vibe: "",
        audience: "",
        interests: "",
        uploadedPhotos: [],
      });
    }

    // 3. Set the current step
    setCurrentStep(targetStep);

    // 4. Add a message to confirm the action
    if (targetStep !== "welcome") {
      if (targetStep === "product-selection") {
        addTypingMessage({
          text: `Okay, we're back at **${stepLabels[targetStep]}**. How would you like to customize your product?`,
        });
      } else {
        addTypingMessage({
          text: `Okay, we're back at **${stepLabels[targetStep]}**. What would you like to change?`,
        });
      }
    }
  };

  const getActionType = (action: string) => {
    if (action.includes("Instagram")) return "instagram";
    if (action.includes("Upload")) return "upload";
    if (action.includes("suggest products"))
      return "suggest-products-after-upload";
    return "text";
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const strippedBase64 = base64String.split(",")[1];
        sendMessage(strippedBase64);
      };
      reader.readAsDataURL(file);
    }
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
      default:
        return <></>; // Should not happen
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
        {msg.text && (
          <div>
            {msg.isTyping && !msg.typingComplete ? (
              <TypingText
                text={msg.text}
                speed={75}
                onComplete={() => {
                  setMessages((prev) =>
                    prev.map((m) =>
                      m === msg ? { ...m, typingComplete: true } : m
                    )
                  );
                }}
              />
            ) : (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {msg.text}
              </ReactMarkdown>
            )}
          </div>
        )}

        {msg.image && msg.typingComplete && (
          <div className="mt-3">
            <Image
              src={msg.image}
              alt="Generated product"
              width={400}
              height={400}
              className="rounded-lg w-full max-w-sm"
            />
          </div>
        )}

        {msg.products && msg.typingComplete && (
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

        {msg.themes && msg.typingComplete && (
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

        {msg.pricing && msg.typingComplete && (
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

        {msg.storePreview && msg.typingComplete && (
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

        {msg.siteCreated && msg.typingComplete && (
          <div className="mt-4 p-6 bg-gradient-to-br from-green-50 to-blue-50 rounded-lg border border-green-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-shrink-0 w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <ExternalLink className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <div className="font-bold text-lg text-gray-900">
                  🎉 Your Website is Live!
                </div>
                <div className="text-sm text-gray-600">{msg.site?.title}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="bg-white p-4 rounded-lg border">
                <div className="flex items-center gap-2 mb-2">
                  <Store className="w-4 h-4 text-blue-600" />
                  <span className="font-medium text-gray-900">Website</span>
                </div>
                <p className="text-sm text-gray-600 mb-3">
                  {msg.site?.subdomain}.auren.co
                </p>
                <a
                  href={msg.site?.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  View Live Site
                </a>
              </div>

              <div className="bg-white p-4 rounded-lg border">
                <div className="flex items-center gap-2 mb-2">
                  <Package className="w-4 h-4 text-green-600" />
                  <span className="font-medium text-gray-900">Product</span>
                </div>
                <p className="text-sm text-gray-600 mb-1">
                  {msg.product?.title}
                </p>
                <p className="text-lg font-bold text-green-600 mb-3">
                  ${((msg.product?.basePrice || 0) / 100).toFixed(2)}
                </p>
                <a
                  href={msg.product?.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition-colors"
                >
                  <Package className="w-4 h-4" />
                  View Product
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={msg.site?.dashboardUrl}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm transition-colors"
              >
                <Settings className="w-4 h-4" />
                Manage Site
              </a>
              <a
                href={msg.site?.builderUrl}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm transition-colors"
              >
                <Edit className="w-4 h-4" />
                Customize Design
              </a>
            </div>
          </div>
        )}

        {msg.showUpload && msg.typingComplete && (
          <div className="mt-3 p-4 border-2 border-dashed border-gray-300 rounded-lg text-center">
            <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
            <div className="text-sm text-gray-600">
              Upload photos, logos, or inspiration images
            </div>
            <label className="mt-2 px-4 py-2 bg-black text-white rounded-lg text-sm cursor-pointer inline-block">
              Choose Files
              <input
                type="file"
                className="hidden"
                onChange={handleFileUpload}
                accept="image/*"
              />
            </label>
          </div>
        )}

        {msg.showQuickActions && renderQuickActions(msg.quickActions)}
      </div>
    );
  };

  const AuthDialog = () => (
    <Dialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
      <DialogContent className="sm:max-w-[400px] space-y-2">
        <DialogHeader>
          <div className="flex justify-center items-center pr-1.5">
            <Sparkles
              className="w-12 h-12 text-secondary mb-3 rotate-[-10deg]"
              strokeWidth={1.5}
            />
            <Sparkles className="size-8 text-primary" strokeWidth={2} />
          </div>
          <DialogTitle className="text-2xl font-bold text-gray-900 text-center">
            Ready to build your brand?
          </DialogTitle>
          <DialogDescription className="text-center text-gray-600">
            Sign up or log in to start your brand journey with our AI-powered
            assistant.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Button asChild className="w-full">
            <Link href="/auth/login">Log in</Link>
          </Button>
          <Button
            asChild
            variant="secondary"
            className="bg-gradient-to-r from-secondary to-secondary/80 w-full"
          >
            <Link href="/auth/signup">Sign up</Link>
          </Button>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Join thousands of creators building their brands with Ave
        </p>
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4 font-inter">
      <div className="h-[90vh] flex mr-8">
        <div className="bg-white rounded-2xl shadow-xl h-fit p-4 min-w-56">
          {user ? (
            <div className="flex flex-col gap-3">
              <div className="text-sm text-gray-600 mb-2">
                <p className="font-medium text-gray-900">{user.email}</p>
              </div>
              <Button
                asChild
                variant="default"
                className="bg-black text-white flex items-center gap-2"
              >
                <Link href="/dashboard">
                  <BarChart3 className="w-4 h-4" />
                  Dashboard
                </Link>
              </Button>
              <Button
                onClick={() => signOut()}
                variant="outline"
                className="hover:bg-gray-50"
              >
                Log out
              </Button>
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
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                {getStepIcon(currentStep)}
                <span>{stepLabels[currentStep]}</span>
              </div>
              <div className="flex items-center space-x-3 text-xs">
                {/* <span className="text-green-600 flex items-center gap-1">
                  💾 Auto-saved
                </span> */}
                <button
                  onClick={() => setShowNewConversationModal(true)}
                  className="text-gray-400 hover:text-gray-600 underline"
                >
                  Start New
                </button>
              </div>
            </div>
          </div>
          {/* Progress Steps */}
          <div className="mt-4 flex items-center justify-center space-x-2 overflow-x-auto pb-2">
            {allSteps.map((step, index) => {
              const isCompleted = index < currentStepIndex;
              const isCurrent = index === currentStepIndex;
              const isPrevious = index === currentStepIndex - 1;
              const isNext = index === currentStepIndex + 1;

              // Only show previous step, current step, and next step
              if (!isPrevious && !isCurrent && !isNext) return null;

              const stepElement = (
                <div
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${
                    isCurrent
                      ? "bg-black text-white"
                      : isCompleted
                      ? "bg-gray-200 text-gray-700 hover:bg-gray-300 cursor-pointer"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  {stepLabels[step]}
                </div>
              );

              // Show arrow after previous step (pointing to current) or after current step (pointing to next, if next exists)
              const showArrow =
                isPrevious ||
                (isCurrent && currentStepIndex < allSteps.length - 1);

              return (
                <div
                  key={step}
                  className="flex items-center flex-shrink-0"
                  onClick={() => isCompleted && handleGoBack(step)}
                >
                  {stepElement}
                  {showArrow && (
                    <ArrowRight className="w-3 h-3 mx-2 text-gray-300" />
                  )}
                </div>
              );
            })}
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
              onClick={() => sendMessage()}
              disabled={isLoading || !input.trim()}
              className="bg-black text-white p-3 rounded-xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-800 transition-all duration-200 transform hover:scale-105 active:scale-95"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
      <AuthDialog />
      <InstagramModalComponent
        isOpen={showInstagramModal}
        onClose={handleInstagramModalClose}
        onSubmit={handleInstagramSubmit}
      />

      {/* New Conversation Confirmation Modal */}
      <Dialog
        open={showNewConversationModal}
        onOpenChange={setShowNewConversationModal}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="flex-shrink-0 w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <DialogTitle className="text-lg font-semibold text-gray-900">
                  Start New Conversation
                </DialogTitle>
              </div>
            </div>
            <DialogDescription className="text-gray-600">
              Are you sure you want to start a new conversation? This will clear
              your current progress and cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="outline"
              onClick={() => setShowNewConversationModal(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                setShowNewConversationModal(false);
                handleStartNewConversation();
              }}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              Start New
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
