"use client";

import { useState, useEffect, useRef, useMemo, JSX } from "react";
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

/// NEW BLOCK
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

/// END OF NEW BLOCK

// Typing Animation Component
// const TypingText = ({
//   text,
//   speed = 350, // Using the slower speed we set earlier
//   onComplete,
// }: {
//   text: string;
//   speed?: number;
//   onComplete?: () => void;
// }) => {
//   // The list of words to display with the animation
//   const [displayedWords, setDisplayedWords] = useState<string[]>([]);

//   // Memoize the splitting of the text to avoid re-calculating on every render
//   const words = useMemo(() => text.split(" "), [text]);

//   // This effect handles the timing of adding each word
//   useEffect(() => {
//     // If there are still words left to display
//     if (displayedWords.length < words.length) {
//       const timer = setTimeout(() => {
//         // Add the next word to our array of displayed words
//         setDisplayedWords(words.slice(0, displayedWords.length + 1));
//       }, speed);
//       return () => clearTimeout(timer); // Cleanup the timer
//     } else {
//       // If all words are displayed, call the onComplete callback
//       if (onComplete) {
//         onComplete();
//       }
//     }
//   }, [displayedWords, words, speed, onComplete]);

//   // The component now renders a div.
//   // It maps over the words we want to display and gives each one a <span> and the CSS class.
//   return (
//     <div>
//       {displayedWords.map((word, index) => (
//         <span key={index} className="word-fade-in">
//           {word + " "}
//         </span>
//       ))}
//     </div>
//   );
// };

// Build comprehensive image prompt with full context
const buildComprehensiveImagePrompt = (
  productCategory: string,
  userCustomization: string,
  conversationHistory: Array<{ role: string; content: string }>,
  userProfile: UserProfile,
  instagramUsername?: string
) => {
  let prompt = `${productCategory} with ${userCustomization}`;

  // Add user profile context
  if (userProfile) {
    if (userProfile.vibe) {
      prompt += ` in a ${userProfile.vibe} style`;
    }
    if (userProfile.audience) {
      prompt += ` designed for ${userProfile.audience}`;
    }
  }

  // Add Instagram context if available
  if (instagramUsername) {
    prompt += ` for @${instagramUsername}'s brand`;
  }

  // Extract relevant design preferences from conversation history
  const relevantHistory = conversationHistory
    .filter((msg) => msg.role === "user")
    .slice(-5) // Last 5 user messages
    .map((msg) => msg.content)
    .join(" ");

  // Look for color, style, or aesthetic keywords in conversation
  const colorMatches = relevantHistory.match(
    /\b(black|white|red|blue|green|yellow|purple|pink|gold|silver|rose gold|rainbow|neon|pastel|vibrant|muted|dark|light)\b/gi
  );
  const styleMatches = relevantHistory.match(
    /\b(minimalist|bold|elegant|cute|edgy|vintage|modern|trendy|sophisticated|playful|professional|casual|luxury|boho|aesthetic)\b/gi
  );

  if (colorMatches && colorMatches.length > 0) {
    prompt += ` featuring ${colorMatches.slice(0, 3).join(", ")} colors`;
  }

  if (styleMatches && styleMatches.length > 0) {
    prompt += ` with a ${styleMatches.slice(0, 2).join(" and ")} aesthetic`;
  }

  // eslint-disable-next-line no-console
  console.log(`Preprocessed prompt: "${prompt}" -> "${prompt}"`);

  return prompt;
};

export default function BrandBuilderFlow() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<DesignStep>("welcome");
  const [showAuthDialog, setShowAuthDialog] = useState(false);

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
  });
  const [selectedTheme, setSelectedTheme] = useState("");
  const [_selectedPricing, setSelectedPricing] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const user = useCurrentUser();

  const allSteps = Object.keys(stepLabels) as DesignStep[];
  const currentStepIndex = allSteps.indexOf(currentStep);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    // Initial welcome messages with typing animation
    const welcomeMessages = [
      {
        text: "Let's launch your new brand. I'll guide you step by step - no design, business, or tech skills needed. Just tell me what you like, and I'll do the heavy lifting 🚀",
        sender: "assistant",
        isTyping: true,
        typingComplete: false,
      },
    ];
    setMessages(welcomeMessages);

    // Add second message after first one completes typing
    setTimeout(() => {
      setMessages((prev) => {
        const updatedMessages = [
          ...prev.map((msg) => ({ ...msg, typingComplete: true })),
          {
            text: "Let's get to know you so we can suggest the perfect product ideas. You can log in with Instagram, upload photos/reels, or just tell us about yourself.",
            sender: "assistant",
            showQuickActions: true,
            quickActions: ["Login with Instagram", "Upload Photos/Reels"],
            isTyping: true,
            typingComplete: false,
          },
        ];
        // Initialize the history after the initial messages are set
        setStepHistory([
          { step: "welcome", messageIndex: updatedMessages.length },
        ]);
        return updatedMessages;
      });
    }, 5000); // Delay for first message typing
  }, []);

  // NEW: useEffect to log the history state whenever it changes
  useEffect(() => {
    if (stepHistory.length > 0) {
      // eslint-disable-next-line no-console
      console.log("Step history updated:", stepHistory);
    }
  }, [stepHistory]);

  const addTypingMessage = (messageData: Partial<Message>) => {
    const typingMessage: Message = {
      text: messageData.text || "",
      sender: "assistant",
      isTyping: true,
      typingComplete: false,
      ...messageData,
    };

    setMessages((prev) => [...prev, typingMessage]);

    // Mark typing as complete after animation
    setTimeout(() => {
      setMessages((prev) =>
        prev.map((msg, index) =>
          index === prev.length - 1 ? { ...msg, typingComplete: true } : msg
        )
      );
    }, (messageData.text?.length || 0) * 30 + 500); // Typing speed + buffer
  };

  const handleStepProgression = async (
    userInput: string,
    actionType?: string,
    uploadedImageBase64?: string // Added for image upload
  ) => {
    const userMessage = { text: userInput, sender: "user" };

    // --- START OF CHANGE ---

    // Create a new array of messages with all previous quick actions hidden
    const updatedOldMessages = messages.map((msg) => ({
      ...msg,
      showQuickActions: false,
    }));

    // This is the state of messages *before* the new assistant message
    const conversationForHistory = [...updatedOldMessages, userMessage];
    setMessages(conversationForHistory);
    setIsLoading(true);

    // --- END OF CHANGE ---

    try {
      let assistantMessage: Message;
      let nextStep: DesignStep = currentStep;

      // Create conversation history for context
      const conversationHistory = messages.map((msg) => ({
        role: msg.sender === "user" ? "user" : "assistant",
        content: msg.text,
      }));

      // Add the current user message to history
      conversationHistory.push({
        role: "user",
        content: userInput,
      });

      switch (currentStep) {
        case "welcome":
          if (
            actionType === "instagram" ||
            userInput.includes("@") ||
            userInput.toLowerCase().includes("instagram")
          ) {
            const username = userInput.replace("@", "").split(" ")[0];
            setInstagramUsername(username);
            nextStep = "product-suggestions";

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
          } else if (
            actionType === "upload" ||
            userInput.toLowerCase().includes("upload") ||
            userInput === "I've uploaded my content"
          ) {
            // User has uploaded content, move directly to product suggestions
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
                  "User uploaded photos, analyze the visual content and suggest products based on their style, aesthetic, and brand vibe.",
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
            // showUpload: true,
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
            // User is providing input for design or uploading an image

            // --- START OF CHANGES ---

            // 1. Combine the previous design text with the new user input.
            const newCustomText = productDesign.customText
              ? `${productDesign.customText}, and ${userInput}`
              : userInput;

            let generatedImageUrl = productDesign.imageUrl; // Keep existing image if no new one is generated

            // If an image was uploaded, prioritize it for image-to-image or context
            if (uploadedImageBase64) {
              // You might send the image to /api/image-gen directly or use it as context
              // For now, let's assume it's part of the prompt context or used for image-to-image
              console.log(
                "Uploaded image will be used for design:",
                uploadedImageBase64.substring(0, 50) + "..."
              );
              // If you want to use the uploaded image as the base for image generation:
              // You'd ideally send uploadedImageBase64 to your /api/image-gen with the prompt
              // For this example, let's just use the prompt
            }

            // Call your image generation API
            const imageGenResponse = await fetch("/api/image-gen", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                prompt: buildComprehensiveImagePrompt(
                  selectedProductCategory,
                  newCustomText, // 2. Use the new combined text for the image prompt
                  conversationHistory,
                  userProfile,
                  instagramUsername
                ),
                image: uploadedImageBase64, // Send uploaded image if available for image-to-image
              }),
            });

            if (imageGenResponse.ok) {
              const imageData = await imageGenResponse.json();
              if (imageData.imageUrl) {
                generatedImageUrl = imageData.imageUrl;
                setProductDesign((prev) => ({
                  ...prev,
                  customText: newCustomText, // 3. Update the state with the new combined text
                  imageUrl: generatedImageUrl,
                }));
              }
            } else {
              console.error(
                "Image generation failed:",
                await imageGenResponse.text()
              );
              // Handle error, perhaps set a default image or show an error message
            }
            console.log("history", conversationHistory);

            // --- END OF CHANGES ---

            // Continue with chat API for text response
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
                  currentDesignImageUrl: generatedImageUrl, // Send the generated image URL as context
                },
              }),
            });

            const customData = await customResponse.json();
            assistantMessage = {
              text: customData.reply,
              sender: "assistant",
              image: generatedImageUrl, // Display the generated image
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
            nextStep = "factory-approval";

            assistantMessage = {
              text: "🏭 Negotiating the best prices for you...",
              sender: "assistant",
            };

            // Add typing message first
            setIsLoading(false);
            addTypingMessage(assistantMessage);
            setCurrentStep(nextStep);

            // Simulate factory approval process with typing animation
            setTimeout(() => {
              const factoryMessage = {
                text: "Good news! Our partner factory has approved your product. They are already working on creating your sample. 🎉",
                sender: "assistant",
              };
              addTypingMessage(factoryMessage);
              setCurrentStep("pricing");
            }, 3000);
            return; // Exit early since we're handling the message addition manually
          } else {
            // Handle changes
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
            // Final pricing selection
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

      if (nextStep !== currentStep) {
        setStepHistory((prev) => {
          // Remove any future history if we've gone back and are now moving forward again
          const newHistory = prev.slice(0, allSteps.indexOf(currentStep) + 1);
          newHistory.push({
            step: nextStep,
            messageIndex: conversationForHistory.length,
            userInput: userInput, // Add the user input here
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

  const sendMessage = async (uploadedImageBase64?: string) => {
    if (!user) {
      setShowAuthDialog(true);
      return;
    }

    if (!input.trim() && !uploadedImageBase64) return; // Allow sending just an image

    const messageText = input;
    setInput("");
    await handleStepProgression(messageText, undefined, uploadedImageBase64); // Pass image data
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

    // Handle direct file upload for "Upload Photos/Reels"
    if (action === "Upload Photos/Reels") {
      // Trigger file input click
      const fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = "image/*";
      fileInput.multiple = true; // Allow multiple files
      fileInput.onchange = (event) => {
        const files = (event.target as HTMLInputElement).files;
        if (files && files.length > 0) {
          // Process the first file for now (you can extend this to handle multiple)
          const file = files[0];
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64String = reader.result as string;
            const strippedBase64 = base64String.split(",")[1];

            // Process the upload and move to product suggestions
            // Don't add a user message here since handleStepProgression will add it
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

    await handleStepProgression(action, getActionType(action));
  };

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
        // `reader.result` contains the Base64 string
        const base64String = reader.result as string;
        // You might want to strip the "data:image/png;base64," prefix if your API expects raw Base64
        const strippedBase64 = base64String.split(",")[1];
        sendMessage(strippedBase64); // Send the Base64 image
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
              // TypingText now handles its own Markdown rendering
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
              // Once typing is complete, ensure full text is rendered with Markdown
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {msg.text}
              </ReactMarkdown>
            )}
          </div>
        )}

        {/* Rest of your msg.image, msg.products, msg.themes, etc. blocks remain unchanged */}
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

  // Authentication Dialog Component
  const AuthDialog = () => (
    <Dialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
      <DialogContent className="sm:max-w-[400px] space-y-2">
        <DialogHeader>
          <div className="flex justify-center items-center pr-1.5">
            <Sparkles
              className="w-12 h-12 text-secondary mb-3 rotate-[-10deg]"
              strokeWidth={1.5}
            />
            <Sparkles
              className="size-8 text-primary"
              strokeWidth={2}
            />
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="h-[90vh] flex mr-8">
        <div className="bg-white rounded-2xl shadow-xl h-fit p-4 min-w-56">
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
          {/* Progress Steps - Now clickable */}
          <div className="mt-4 flex items-center justify-center space-x-2 overflow-x-auto pb-2">
            {allSteps.map((step, index) => {
              const isCompleted = index < currentStepIndex;
              const isCurrent = index === currentStepIndex;

              // Only show completed steps, the current step, and the next one
              if (index > currentStepIndex + 1) return null;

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

              return (
                <div
                  key={step}
                  className="flex items-center flex-shrink-0"
                  onClick={() => isCompleted && handleGoBack(step)}
                >
                  {stepElement}
                  {index < currentStepIndex + 1 &&
                    index < allSteps.length - 1 && (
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
              onClick={() => sendMessage()} // No image for direct text send
              disabled={isLoading || !input.trim()}
              className="bg-black text-white p-3 rounded-xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-800 transition-all duration-200 transform hover:scale-105 active:scale-95"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
      <AuthDialog />
    </div>
  );
}
