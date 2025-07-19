import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2, ChevronDown } from "lucide-react";
import type { Page } from "@/types/builder";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface AISidebarProps {
  siteId: string;
  pages: Page[];
  currentPage: Page | null;
  onSiteUpdate?: () => void;
  onPageSelect?: (pageId: string) => void;
}

const AISidebar: React.FC<AISidebarProps> = ({
  siteId,
  pages,
  currentPage,
  onSiteUpdate,
  onPageSelect,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        'Hi! I\'m your AI assistant. I can help you modify your website using natural language. Try saying things like:\n\n• "Change the hero headline to \'Welcome to our store\'"\n• "Add an about section"\n• "Change the site colors to blue and white"\n• "Update the hero background image"\n• "Add a product grid with featured products"\n• "Show only products under $50"\n\nI have access to all your products and can help with product-related sections. Use the page selector above to switch between pages.',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isPageDropdownOpen, setIsPageDropdownOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsPageDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading || !currentPage) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/builder/ai-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage.content,
          siteId,
          pageId: currentPage.id,
          conversationHistory: messages.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get AI response");
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.reply,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // If actions were performed, trigger site update with a small delay
      if (data.actions && data.actions.length > 0) {
        console.log("🔄 Actions executed, triggering UI refresh...");
        setIsUpdating(true);
        setTimeout(async () => {
          await onSiteUpdate?.();
          setIsUpdating(false);
        }, 500); // Small delay to ensure database changes are committed
      }
    } catch (error) {
      console.error("AI Chat error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          "Sorry, I encountered an error while processing your request. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handlePageSelect = (pageId: string) => {
    onPageSelect?.(pageId);
    setIsPageDropdownOpen(false);
    // Clear chat when switching pages
    setMessages([
      {
        id: "1",
        role: "assistant",
        content: `Now editing: ${
          pages.find((p) => p.id === pageId)?.title || "Unknown Page"
        }\n\nI can help you modify this page. Try saying things like:\n\n• "Change the hero headline"\n• "Add a new section"\n• "Update the page title"\n• "Remove the about section"\n• "Add a product grid"\n• "Show featured products only"`,
        timestamp: new Date(),
      },
    ]);
  };

  return (
    <div className="flex flex-col flex-1 bg-[#181818] text-white h-full relative">
      {/* Top bar with page selector */}
      <div className="flex items-center px-4 py-3 border-b border-[#232323]">
        <span className="font-semibold text-base flex-1">AI Assistant</span>
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-blue-400" />
          <span className="text-xs text-gray-400">
            {isLoading ? "Thinking..." : isUpdating ? "Updating..." : "Ready"}
          </span>
        </div>
      </div>

      {/* Page selector */}
      <div className="px-4 py-2 border-b border-[#232323]">
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsPageDropdownOpen(!isPageDropdownOpen)}
            className="w-full flex items-center justify-between bg-[#232323] rounded-lg px-3 py-2 text-sm hover:bg-[#2a2a2a] transition-colors"
          >
            <span className="truncate">
              {currentPage ? currentPage.title : "Select Page"}
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${
                isPageDropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isPageDropdownOpen && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-[#232323] rounded-lg border border-[#333] z-10 max-h-48 overflow-y-auto">
              {pages.map((page) => (
                <button
                  key={page.id}
                  onClick={() => handlePageSelect(page.id)}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-[#2a2a2a] transition-colors ${
                    currentPage?.id === page.id
                      ? "bg-blue-600 text-white"
                      : "text-gray-200"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span>{page.title}</span>
                    {page.isHomePage && (
                      <span className="text-xs bg-blue-500 text-white px-1 rounded">
                        Home
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-3 py-2 ${
                  message.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-[#232323] text-gray-100"
                }`}
              >
                <div className="flex items-start gap-2">
                  {message.role === "assistant" && (
                    <Bot className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                  )}
                  <div className="whitespace-pre-wrap text-sm">
                    {message.content}
                  </div>
                  {message.role === "user" && (
                    <User className="w-4 h-4 text-blue-200 mt-0.5 flex-shrink-0" />
                  )}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-[#232323] text-gray-100 rounded-lg px-3 py-2">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-blue-400" />
                  <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                  <span className="text-sm">Processing...</span>
                </div>
              </div>
            </div>
          )}

          {isUpdating && (
            <div className="flex justify-start">
              <div className="bg-blue-900 text-blue-100 rounded-lg px-3 py-2">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-blue-300" />
                  <Loader2 className="w-4 h-4 animate-spin text-blue-300" />
                  <span className="text-sm">Updating your website...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Chat input */}
      <div className="border-t border-[#232323] p-4">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={
              currentPage
                ? `Ask me to modify "${currentPage.title}"...`
                : "Select a page first..."
            }
            className="flex-1 bg-[#232323] border border-[#333] rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
            disabled={isLoading || isUpdating || !currentPage}
          />
          <button
            type="submit"
            disabled={
              !inputValue.trim() || isLoading || isUpdating || !currentPage
            }
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg p-2 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AISidebar;
