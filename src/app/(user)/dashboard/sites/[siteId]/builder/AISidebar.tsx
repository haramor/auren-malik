import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Send,
  Bot,
  User,
  // Loader2,
  ChevronDown,
  // Save,
  RotateCcw,
  Clock,
  Image as ImageIcon,
  X as XIcon,
} from "lucide-react";
import type { Page } from "@/types/builder";
import {
  CheckpointManager,
  createCheckpointFromActions,
  formatCheckpointTime,
  isInitialCheckpoint,
  type Checkpoint,
  getInitialCheckpoint,
} from "@/lib/checkpoint-utils";
import {
  ChatHistoryManager,
  createChatMessage,
  type ChatMessage,
} from "@/lib/chat-history-utils";
// import { ImageUpload } from "@/components/ui/image-upload";
import Image from "next/image";
import ReactMarkdown from "react-markdown";

interface Message extends ChatMessage {
  checkpoint?: Checkpoint;
  image?: string;
  thinking?: string;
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
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [inputRows, setInputRows] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isPageDropdownOpen, setIsPageDropdownOpen] = useState(false);
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [showCheckpoints, setShowCheckpoints] = useState(false);
  const [thinkingMessage, setThinkingMessage] = useState<string | null>(null);
  const [showThinking, setShowThinking] = useState(true);
  const [userAnalysis, setUserAnalysis] = useState<string | null>(null);
  const [showUpdatingLabel, setShowUpdatingLabel] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const checkpointManager = useRef<CheckpointManager | null>(null);
  const chatHistoryManager = useRef<ChatHistoryManager | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    scrollToBottom();
  }, [isLoading, thinkingMessage]);

  // Initialize checkpoint manager and load checkpoints
  useEffect(() => {
    checkpointManager.current = new CheckpointManager(siteId);
    chatHistoryManager.current = new ChatHistoryManager(siteId);

    const savedCheckpoints = checkpointManager.current.loadCheckpoints();
    setCheckpoints(savedCheckpoints);
    console.log("🔍 Loaded saved checkpoints:", savedCheckpoints);

    // Load chat history for current page
    if (currentPage && chatHistoryManager.current) {
      const savedMessages = chatHistoryManager.current.loadChatHistory(
        currentPage.id
      );

      if (savedMessages.length > 0) {
        // Convert ChatMessage to Message by adding checkpoint info
        const pageCheckpoints = savedCheckpoints.filter(
          (cp) => cp.pageId === currentPage.id
        );
        const initialCheckpoint = pageCheckpoints.find((cp) =>
          isInitialCheckpoint(cp)
        );

        const messagesWithCheckpoints = savedMessages.map((msg) => {
          let checkpoint = savedCheckpoints.find(
            (cp) => cp.id === msg.checkpointId
          );

          // If this is the first assistant message and no checkpoint is attached,
          // but we have an initial checkpoint, attach it
          if (
            !checkpoint &&
            msg.role === "assistant" &&
            msg.content.includes("Initial checkpoint available") &&
            initialCheckpoint
          ) {
            checkpoint = initialCheckpoint;
            // Update the saved message to include the checkpoint ID
            msg.checkpointId = initialCheckpoint.id;
          }

          return {
            ...msg,
            checkpoint,
          } as Message;
        });

        // Save the updated messages back to localStorage
        if (chatHistoryManager.current) {
          chatHistoryManager.current.saveChatHistory(
            currentPage.id,
            messagesWithCheckpoints
          );
        }

        setMessages(messagesWithCheckpoints);
      } else {
        console.log("🔍 No saved messages, checking for initial checkpoint...");
        // Create initial checkpoint if this is the first time editing this page
        const pageCheckpoints = savedCheckpoints.filter(
          (cp) => cp.pageId === currentPage.id
        );
        console.log("🔍 Page checkpoints:", pageCheckpoints);
        const hasInitialCheckpoint = pageCheckpoints.some((cp) =>
          isInitialCheckpoint(cp)
        );
        console.log("🔍 Has initial checkpoint:", hasInitialCheckpoint);

        if (!hasInitialCheckpoint) {
          // Capture the current page state as the initial state
          const initialState = {
            sections: currentPage.sections,
            title: currentPage.title,
            slug: currentPage.slug,
            isHomePage: currentPage.isHomePage,
          };

          const initialCheckpoint = createCheckpointFromActions(
            [],
            `Initial state of "${currentPage.title}"`,
            currentPage.id,
            currentPage.title,
            initialState
          );
          const updatedCheckpoints =
            checkpointManager.current.addCheckpoint(initialCheckpoint);
          setCheckpoints(updatedCheckpoints);

          // Create initial welcome message with checkpoint
          const welcomeMessage = createChatMessage(
            "assistant",
            `Hi! I'm your AI assistant. I can help you modify your website using natural language. Try saying things like:\n\n• "Change the hero headline to 'Welcome to our store'"\n• "Add an about section"\n• "Change the site colors to blue and white"\n• "Update the hero background image"\n• "Add a product grid with featured products"\n• "Show only products under $50"\n\nI have access to all your products and can help with product-related sections. Use the page selector above to switch between pages.\n\n💾 I've created an initial checkpoint for you - you can always revert to this starting point using the button below!`,
            initialCheckpoint.id
          );

          const messageWithCheckpoint: Message = {
            ...welcomeMessage,
            checkpoint: initialCheckpoint,
          };

          // console.log(
          //   "🔍 Initial checkpoint created (first time):",
          //   initialCheckpoint
          // );
          // console.log(
          //   "🔍 Message with checkpoint (first time):",
          //   messageWithCheckpoint
          // );

          setMessages([messageWithCheckpoint]);
          chatHistoryManager.current.saveChatHistory(currentPage.id, [
            messageWithCheckpoint,
          ]);
        } else {
          // If we have checkpoints but no messages, create welcome message
          // Find the initial checkpoint for this page
          const pageCheckpoints = savedCheckpoints.filter(
            (cp) => cp.pageId === currentPage.id
          );
          const initialCheckpoint = pageCheckpoints.find((cp) =>
            isInitialCheckpoint(cp)
          );

          // If no initial checkpoint exists for this page, create one
          let finalInitialCheckpoint = initialCheckpoint;
          if (!initialCheckpoint) {
            const initialState = {
              sections: currentPage.sections,
              title: currentPage.title,
              slug: currentPage.slug,
              isHomePage: currentPage.isHomePage,
            };
            finalInitialCheckpoint = createCheckpointFromActions(
              [],
              `Initial state of "${currentPage.title}"`,
              currentPage.id,
              currentPage.title,
              initialState
            );
            const updatedCheckpoints = checkpointManager.current.addCheckpoint(
              finalInitialCheckpoint
            );
            setCheckpoints(updatedCheckpoints);
          }

          const welcomeMessage = createChatMessage(
            "assistant",
            `Now editing: ${currentPage.title}\n\nI can help you modify this page. Try saying things like:\n\n• "Change the hero headline"\n• "Add a new section"\n• "Update the page title"\n• "Remove the about section"\n• "Add a product grid"\n• "Show featured products only"\n\n💾 Initial checkpoint available - you can always revert to this starting point!`,
            finalInitialCheckpoint?.id
          );

          const messageWithCheckpoint: Message = {
            ...welcomeMessage,
            checkpoint: finalInitialCheckpoint,
          };

          setMessages([messageWithCheckpoint]);
          chatHistoryManager.current.saveChatHistory(currentPage.id, [
            messageWithCheckpoint,
          ]);
        }
      }
    }
  }, [siteId, currentPage]);

  // Ensure initial checkpoint exists for current page
  useEffect(() => {
    if (!currentPage || !checkpointManager.current) return;

    const pageCheckpoints = checkpoints.filter(
      (cp) => cp.pageId === currentPage.id
    );
    const hasInitialCheckpoint = pageCheckpoints.some((cp) =>
      isInitialCheckpoint(cp)
    );

    if (!hasInitialCheckpoint) {
      console.log(
        "🔍 Creating missing initial checkpoint for page:",
        currentPage.title
      );

      // Capture the current page state as the initial state
      const initialState = {
        sections: currentPage.sections,
        title: currentPage.title,
        slug: currentPage.slug,
        isHomePage: currentPage.isHomePage,
      };

      const initialCheckpoint = createCheckpointFromActions(
        [],
        `Initial state of "${currentPage.title}"`,
        currentPage.id,
        currentPage.title,
        initialState
      );

      const updatedCheckpoints =
        checkpointManager.current.addCheckpoint(initialCheckpoint);
      setCheckpoints(updatedCheckpoints);
      console.log("🔍 Created initial checkpoint:", initialCheckpoint);
    }
  }, [currentPage, checkpoints]);

  // Save checkpoints to localStorage whenever they change
  useEffect(() => {
    if (checkpointManager.current) {
      checkpointManager.current.saveCheckpoints(checkpoints);
    }
  }, [checkpoints]);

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

  useEffect(() => {
    if (isUpdating) {
      setShowUpdatingLabel(true);
    } else {
      // Keep the label for 1s after updating finishes
      const timeout = setTimeout(() => setShowUpdatingLabel(false), 1000);
      return () => clearTimeout(timeout);
    }
  }, [isUpdating]);

  const revertToCheckpoint = async (checkpoint: Checkpoint) => {
    const isInitial = isInitialCheckpoint(checkpoint);
    const confirmMessage = isInitial
      ? `Revert to initial state of "${checkpoint.pageTitle}"? This will reset the page to its original state and remove all changes and messages after this point.`
      : `Revert to checkpoint: "${checkpoint.name}"? This will undo all changes made after this point and remove all subsequent messages.`;

    if (!confirm(confirmMessage)) {
      return;
    }

    setIsUpdating(true);
    try {
      if (isInitial) {
        // For initial checkpoint, send the stored initial state
        const response = await fetch("/api/builder/ai-chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: `Revert to initial state: ${checkpoint.name}`,
            siteId,
            pageId: checkpoint.pageId,
            conversationHistory: [],
            revertAction: {
              type: "update_page",
              description: checkpoint.name,
            },
            initialState: checkpoint.initialState,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to revert to initial state");
        }

        // const data = await response.json();
        // console.log("Initial state revert response:", data);
      } else {
        // For regular checkpoints, apply the changes in reverse order
        for (const change of [...checkpoint.changes].reverse()) {
          await fetch("/api/builder/ai-chat", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              message: `Revert: ${change.description}`,
              siteId,
              pageId: checkpoint.pageId,
              conversationHistory: [],
              revertAction: change,
            }),
          });
        }
      }

      // Refresh the site data
      await onSiteUpdate?.();

      // Clean up checkpoints and messages after this checkpoint
      if (checkpointManager.current) {
        // Remove all checkpoints that came after this one
        const currentCheckpoints = checkpoints;
        const checkpointIndex = currentCheckpoints.findIndex(
          (cp) => cp.id === checkpoint.id
        );

        if (checkpointIndex !== -1) {
          // Keep only checkpoints up to and including the target checkpoint
          const updatedCheckpoints = currentCheckpoints.slice(
            0,
            checkpointIndex + 1
          );
          checkpointManager.current.saveCheckpoints(updatedCheckpoints);
          setCheckpoints(updatedCheckpoints);
        }
      }

      // Remove all messages that came after this checkpoint
      const checkpointMessageIndex = messages.findIndex(
        (msg) => msg.checkpoint && msg.checkpoint.id === checkpoint.id
      );

      if (checkpointMessageIndex !== -1) {
        // Keep only messages up to and including the checkpoint message
        const updatedMessages = messages.slice(0, checkpointMessageIndex + 1);
        setMessages(updatedMessages);

        // Save the truncated chat history
        if (chatHistoryManager.current) {
          chatHistoryManager.current.saveChatHistory(
            checkpoint.pageId,
            updatedMessages
          );
        }
      }
    } catch (error) {
      console.error("Failed to revert checkpoint:", error);
      const errorMessage = createChatMessage(
        "assistant",
        "❌ Failed to revert checkpoint. Please try again."
      );
      const errorMessageWithCheckpoint: Message = {
        ...errorMessage,
      };
      setMessages((prev) => [...prev, errorMessageWithCheckpoint]);

      // Save error message to chat history
      if (chatHistoryManager.current) {
        chatHistoryManager.current.addMessage(checkpoint.pageId, errorMessage);
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const deleteCheckpoint = (checkpointId: string) => {
    if (!checkpointManager.current) return;
    const updatedCheckpoints =
      checkpointManager.current.deleteCheckpoint(checkpointId);
    setCheckpoints(updatedCheckpoints);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputValue.trim() && !uploadedImage) || isLoading || !currentPage)
      return;

    const userMessage = createChatMessage("user", inputValue.trim());
    const messageWithCheckpoint: Message = {
      ...userMessage,
      image: uploadedImage || undefined,
    };

    setMessages((prev) => [...prev, messageWithCheckpoint]);

    // Save user message to chat history
    if (chatHistoryManager.current) {
      chatHistoryManager.current.addMessage(currentPage.id, userMessage);
    }

    setInputValue("");
    setInputRows(1);
    setUploadedImage(null);
    setIsLoading(true);
    // Show immediate thinking placeholder
    setThinkingMessage("Analyzing your request...");
    setUserAnalysis(null); // Clear user analysis when new message is sent
    setShowThinking(true);

    const payload = {
      message: userMessage.content,
      siteId,
      pageId: currentPage.id,
      conversationHistory: messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
        image: msg.image,
      })),
      image: uploadedImage,
    };
    console.log("AI Chatbot payload:", payload);

    try {
      const response = await fetch("/api/builder/ai-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Failed to get AI response");
      }

      const data = await response.json();

      // Show thinking output if available
      if (data.thinking) {
        setThinkingMessage(`## Analysis\n${data.thinking}`);
        setUserAnalysis(data.userAnalysis || null);
        setShowThinking(true);
        // Keep thinking message visible for at least 5 seconds
        await new Promise((resolve) => setTimeout(resolve, 5000));
        // Wait until both isLoading and isUpdating are false
        while (isLoading || isUpdating) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
        setThinkingMessage(null);
        setUserAnalysis(null);
        setShowThinking(true); // Keep it open for next time
      }

      // If actions were performed, create a checkpoint and trigger site update
      let createdCheckpoint: Checkpoint | undefined;
      if (data.actions && data.actions.length > 0) {
        // console.log(
        //   "🔄 Actions executed, creating checkpoint and triggering UI refresh..."
        // );

        // Create checkpoint with the changes
        const checkpointChanges = data.actions.map(
          (action: Checkpoint["changes"][0]) => ({
            type: action.type,
            target: action.target,
            data: action.data,
            description: `Modified ${action.type.replace("_", " ")}`,
          })
        );

        createdCheckpoint = createCheckpointFromActions(
          checkpointChanges,
          userMessage.content,
          currentPage.id,
          currentPage.title
        );

        const updatedCheckpoints =
          checkpointManager.current?.addCheckpoint(createdCheckpoint);
        setCheckpoints(updatedCheckpoints || []);

        setIsUpdating(true);
        setTimeout(async () => {
          await onSiteUpdate?.();
          setIsUpdating(false);
        }, 500);
      }

      const assistantMessage = createChatMessage(
        "assistant",
        data.reply,
        createdCheckpoint?.id
      );
      const assistantMessageWithCheckpoint: Message = {
        ...assistantMessage,
        checkpoint: createdCheckpoint,
        thinking: data.thinking,
      };

      setMessages((prev) => [...prev, assistantMessageWithCheckpoint]);

      // Save assistant message to chat history
      if (chatHistoryManager.current) {
        chatHistoryManager.current.addMessage(currentPage.id, assistantMessage);
      }
    } catch (error) {
      console.error("AI Chat error:", error);
      setThinkingMessage(null); // Clear thinking message on error
      const errorMessage = createChatMessage(
        "assistant",
        "Sorry, I encountered an error while processing your request. Please try again."
      );
      const errorMessageWithCheckpoint: Message = {
        ...errorMessage,
      };
      setMessages((prev) => [...prev, errorMessageWithCheckpoint]);

      // Save error message to chat history
      if (chatHistoryManager.current) {
        chatHistoryManager.current.addMessage(currentPage.id, errorMessage);
      }
    } finally {
      setIsLoading(false);
      setThinkingMessage(null); // Ensure thinking message is cleared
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

    // Check if we have any checkpoints for this page
    const selectedPage = pages.find((p) => p.id === pageId);
    if (selectedPage && checkpointManager.current) {
      const pageCheckpoints = checkpoints.filter((cp) => cp.pageId === pageId);
      const hasInitialCheckpoint = pageCheckpoints.some((cp) =>
        isInitialCheckpoint(cp)
      );

      // Create initial checkpoint if this is the first time editing this page
      if (pageCheckpoints.length === 0 || !hasInitialCheckpoint) {
        // Capture the current page state as the initial state
        const currentPageData = pages.find((p) => p.id === pageId);
        const initialState = currentPageData
          ? {
              sections: currentPageData.sections,
              title: currentPageData.title,
              slug: currentPageData.slug,
              isHomePage: currentPageData.isHomePage,
            }
          : undefined;

        const initialCheckpoint = createCheckpointFromActions(
          [],
          `Initial state of "${selectedPage.title}"`,
          selectedPage.id,
          selectedPage.title,
          initialState
        );
        const updatedCheckpoints =
          checkpointManager.current.addCheckpoint(initialCheckpoint);
        setCheckpoints(updatedCheckpoints);
      }
    }

    // Load chat history for the selected page
    if (chatHistoryManager.current) {
      const savedMessages = chatHistoryManager.current.loadChatHistory(pageId);

      if (savedMessages.length > 0) {
        // Convert ChatMessage to Message by adding checkpoint info
        const pageCheckpoints = checkpoints.filter(
          (cp) => cp.pageId === pageId
        );
        const initialCheckpoint = pageCheckpoints.find((cp) =>
          isInitialCheckpoint(cp)
        );

        const messagesWithCheckpoints = savedMessages.map((msg) => {
          let checkpoint = checkpoints.find((cp) => cp.id === msg.checkpointId);

          // If this is the first assistant message and no checkpoint is attached,
          // but we have an initial checkpoint, attach it
          if (
            !checkpoint &&
            msg.role === "assistant" &&
            msg.content.includes("Initial checkpoint available") &&
            initialCheckpoint
          ) {
            checkpoint = initialCheckpoint;
            // Update the saved message to include the checkpoint ID
            msg.checkpointId = initialCheckpoint.id;
          }

          return {
            ...msg,
            checkpoint,
          } as Message;
        });

        // Save the updated messages back to localStorage
        chatHistoryManager.current.saveChatHistory(
          pageId,
          messagesWithCheckpoints
        );

        setMessages(messagesWithCheckpoints);
      } else {
        // Create welcome message for new page
        const pageCheckpoints = checkpoints.filter(
          (cp) => cp.pageId === pageId
        );
        const initialCheckpoint = pageCheckpoints.find((cp) =>
          isInitialCheckpoint(cp)
        );

        const welcomeMessage = createChatMessage(
          "assistant",
          `Now editing: ${
            selectedPage?.title || "Unknown Page"
          }\n\nI can help you modify this page. Try saying things like:\n\n• "Change the hero headline"\n• "Add a new section"\n• "Update the page title"\n• "Remove the about section"\n• "Add a product grid"\n• "Show featured products only"\n\n💾 Initial checkpoint available - you can always revert to this starting point!`,
          initialCheckpoint?.id
        );

        const messageWithCheckpoint: Message = {
          ...welcomeMessage,
          checkpoint: initialCheckpoint,
        };

        setMessages([messageWithCheckpoint]);
        chatHistoryManager.current.saveChatHistory(pageId, [
          messageWithCheckpoint,
        ]);
      }
    }
  };

  // const isInitialIntroMessage = (message: Message) => {
  //   return message.content.toLowerCase().includes("initial checkpoint");
  // };

  const initialCheckpointForPage = currentPage
    ? getInitialCheckpoint(checkpoints, currentPage.id)
    : null;

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const textareaLineHeight = 24; // Tailwind's leading-tight/normal for text-sm
    const minRows = 1;
    const maxRows = 3;
    const previousRows = e.target.rows;
    e.target.rows = minRows; // reset number of rows in textarea
    const currentRows = Math.floor(e.target.scrollHeight / textareaLineHeight);
    if (currentRows === previousRows) {
      e.target.rows = currentRows;
    }
    if (currentRows >= maxRows) {
      e.target.rows = maxRows;
      e.target.scrollTop = e.target.scrollHeight;
    }
    setInputValue(e.target.value);
    setInputRows(currentRows < maxRows ? currentRows : maxRows);
  };

  // Drag and drop handlers for image upload
  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!uploadedImage && !isLoading && !isUpdating && currentPage) {
        setIsDragActive(true);
      }
    },
    [uploadedImage, isLoading, isUpdating, currentPage]
  );

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsDragActive(false);
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent<HTMLFormElement>) => {
      e.preventDefault();
      setIsDragActive(false);
      if (uploadedImage || isLoading || isUpdating || !currentPage) return;
      const file = e.dataTransfer.files && e.dataTransfer.files[0];
      if (!file || !file.type.startsWith("image/")) return;
      const formData = new FormData();
      formData.append("image", file);
      try {
        const result = await (
          await import("@/actions/upload")
        ).uploadImage(formData);
        if (result.success && result.fileInfo?.url) {
          setUploadedImage(result.fileInfo.url);
        }
      } catch {}
    },
    [uploadedImage, isLoading, isUpdating, currentPage]
  );

  return (
    <div className="flex flex-col flex-1 bg-white text-gray-900 h-full relative">
      {/* Top bar with page selector and checkpoint controls */}
      <div className="flex items-center px-4 py-3 border-b border-gray-200 bg-white">
        <span className="font-semibold text-base flex-1">AI Assistant</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCheckpoints(!showCheckpoints)}
            className="p-1 rounded hover:bg-gray-100 transition-colors"
            title="Checkpoints"
          >
            <Clock className="w-4 h-4 text-blue-500" />
          </button>

          <Bot className="w-4 h-4 text-blue-500" />
          <span className="text-xs text-gray-500">
            {isLoading ? "Thinking..." : isUpdating ? "Updating..." : "Ready"}
          </span>
        </div>
      </div>

      {/* Checkpoints panel */}
      {showCheckpoints && (
        <div className="px-4 py-2 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium">Checkpoints</h3>
            <span className="text-xs text-gray-500">
              {checkpoints.filter((cp) => cp.pageId === currentPage?.id).length}
              /10
            </span>
          </div>
          <div className="max-h-32 overflow-y-auto space-y-1">
            {checkpoints.length === 0 ? (
              <p className="text-xs text-gray-400">
                No checkpoints yet. Changes will be saved automatically.
              </p>
            ) : (
              checkpoints
                .filter((checkpoint) => checkpoint.pageId === currentPage?.id)
                .map((checkpoint) => (
                  <div
                    key={checkpoint.id}
                    className={`flex items-center justify-between p-2 rounded text-xs ${
                      isInitialCheckpoint(checkpoint)
                        ? "bg-green-50 border border-green-400"
                        : "bg-white border border-gray-200"
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium truncate">
                          {checkpoint.name}
                        </p>
                        {isInitialCheckpoint(checkpoint) && (
                          <span className="text-xs bg-green-500 text-white px-1 rounded">
                            Initial
                          </span>
                        )}
                      </div>
                      <p className="text-gray-500 truncate">
                        {checkpoint.pageTitle} •{" "}
                        {formatCheckpointTime(checkpoint.timestamp)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 ml-2">
                      <button
                        onClick={() => revertToCheckpoint(checkpoint)}
                        className="p-1 rounded hover:bg-blue-100 transition-colors"
                        title="Revert to this checkpoint"
                      >
                        <RotateCcw className="w-3 h-3 text-blue-600" />
                      </button>
                      <button
                        onClick={() => deleteCheckpoint(checkpoint.id)}
                        className="p-1 rounded hover:bg-red-100 transition-colors"
                        title="Delete checkpoint"
                      >
                        <span className="text-red-500 hover:text-red-700">
                          ×
                        </span>
                      </button>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      )}

      {/* Page selector */}
      <div className="px-4 py-2 border-b border-gray-200 bg-white">
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsPageDropdownOpen(!isPageDropdownOpen)}
            className="w-full flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2 text-sm hover:bg-gray-100 transition-colors border border-gray-200"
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
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg border border-gray-200 z-10 max-h-48 overflow-y-auto shadow-lg">
              {pages.map((page) => (
                <button
                  key={page.id}
                  onClick={() => handlePageSelect(page.id)}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 transition-colors ${
                    currentPage?.id === page.id
                      ? "bg-blue-50 text-blue-700 font-semibold"
                      : "text-gray-900"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span>{page.title}</span>
                    {page.isHomePage && (
                      <span className="text-xs bg-blue-100 text-blue-700 px-1 rounded">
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
      <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Show thinking as an assistant message bubble while loading */}
          {isLoading && thinkingMessage && (
            <div className="flex justify-start">
              <div className="max-w-[80%] rounded-lg px-3 py-2 border bg-white text-gray-900 border-gray-200">
                <div className="flex items-start gap-2">
                  <Bot className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div className="whitespace-pre-wrap text-sm">
                    <div className="prose prose-sm text-gray-700">
                      <ReactMarkdown>{thinkingMessage}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* Always render chat history */}
          {messages.map((message) => {
            const initialCP = initialCheckpointForPage;
            const targetCheckpoint = message.checkpoint || initialCP;
            return (
              <div
                key={message.id}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-3 py-2 border ${
                    message.role === "user"
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-900 border-gray-200"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {message.role === "assistant" && (
                      <Bot className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                    )}
                    <div className="whitespace-pre-wrap text-sm">
                      {message.content}
                    </div>
                    {message.role === "user" && (
                      <User className="w-4 h-4 text-blue-200 mt-0.5 flex-shrink-0" />
                    )}
                  </div>

                  {/* Checkpoint button for assistant messages */}
                  {message.role === "assistant" && targetCheckpoint && (
                    <div className="mt-2 flex justify-end">
                      <button
                        onClick={() =>
                          revertToCheckpoint(targetCheckpoint! as Checkpoint)
                        }
                        className="flex items-center gap-1 px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs rounded border border-blue-200 transition-colors"
                        title={`Revert to: ${targetCheckpoint!.name}`}
                      >
                        <RotateCcw className="w-3 h-3" />
                        Restore checkpoint
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          {/* Show thinking as an assistant message bubble at the end while loading or updating */}
          {thinkingMessage &&
            (isLoading || isUpdating || showUpdatingLabel) && (
              <div className="flex justify-start">
                <div className="max-w-[80%] rounded-lg px-3 py-2 border bg-white text-gray-900 border-gray-200">
                  <div className="flex items-start gap-2">
                    <Bot className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <button
                        className="flex items-center gap-1 text-xs text-black mb-2 hover:underline"
                        onClick={() => setShowThinking((v) => !v)}
                      >
                        {showUpdatingLabel
                          ? "Updating your website"
                          : "Show thinking"}
                        <ChevronDown
                          className={`w-3 h-3 transition-transform ${
                            showThinking ? "" : "rotate-180"
                          }`}
                        />
                      </button>
                      {showThinking && (
                        <div className="text-xs text-gray-700">
                          <ReactMarkdown>
                            {userAnalysis || thinkingMessage}
                          </ReactMarkdown>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

          {/* Remove isUpdating bubble, only show analysis and final message */}
          {/* {isUpdating && (
            <div className="flex justify-start">
              <div className="bg-blue-50 text-blue-700 border border-blue-200 rounded-lg px-3 py-2">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-blue-500" />
                  <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                  <span className="text-sm">Updating your website...</span>
                </div>
              </div>
            </div>
          )} */}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Chat input */}
      <div className="border-t border-gray-200 bg-white p-4 pb-8 relative">
        {/* Drag overlay covers the entire box */}
        {isDragActive && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-gray-500/60 pointer-events-none"></div>
        )}
        {/* Thumbnail preview above and left-aligned */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col w-full relative"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {uploadedImage && (
            <div className="flex w-full mb-2">
              <div className="relative">
                <Image
                  src={uploadedImage}
                  alt="preview"
                  className="w-8 h-8 rounded object-cover border border-gray-300"
                  width={32}
                  height={32}
                />
                <button
                  type="button"
                  onClick={() => setUploadedImage(null)}
                  className="absolute -top-2 -right-2 bg-white border border-gray-300 rounded-full p-1 hover:bg-gray-100 shadow"
                  tabIndex={-1}
                  aria-label="Remove image"
                >
                  <XIcon className="w-3 h-3 text-gray-500" />
                </button>
              </div>
            </div>
          )}
          <div className="w-full">
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder={
                currentPage
                  ? `Ask me to modify \"${currentPage.title}\"...`
                  : "Select a page first..."
              }
              className="w-full bg-white rounded-lg px-3 py-2 resize-none text-sm leading-tight min-h-[40px] max-h-[96px] overflow-auto scrollbar-hide placeholder-gray-400 shadow-none focus:outline-none"
              disabled={isLoading || isUpdating || !currentPage}
              rows={inputRows}
              style={{ maxHeight: 96, overflow: "auto" }}
            />
          </div>
          {/* Action buttons below chatbox */}
          <div className="flex justify-end gap-2 mt-2">
            <label
              className="cursor-pointer flex items-center"
              tabIndex={-1}
              title={
                uploadedImage
                  ? "Only one image allowed per message"
                  : "Attach image"
              }
            >
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={
                  isLoading ||
                  isUpdating ||
                  !currentPage ||
                  Boolean(uploadedImage)
                }
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const formData = new FormData();
                  formData.append("image", file);
                  try {
                    const result = await (
                      await import("@/actions/upload")
                    ).uploadImage(formData);
                    if (result.success && result.fileInfo?.url) {
                      setUploadedImage(result.fileInfo.url);
                    }
                  } catch {}
                  e.target.value = "";
                }}
              />
              <ImageIcon
                className={`w-5 h-5 transition ${
                  uploadedImage
                    ? "text-gray-300 cursor-not-allowed"
                    : "text-gray-400 hover:text-blue-500"
                }`}
              />
            </label>
            <button
              type="submit"
              disabled={
                (!inputValue.trim() && !uploadedImage) ||
                isLoading ||
                isUpdating ||
                !currentPage
              }
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed rounded-lg p-2 transition-colors text-white flex items-center justify-center"
              style={{ minWidth: 36, minHeight: 36 }}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AISidebar;
