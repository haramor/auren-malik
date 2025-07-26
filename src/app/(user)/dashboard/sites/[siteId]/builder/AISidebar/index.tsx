import React, { useEffect, useCallback } from "react";
import {
  createCheckpointFromActions,
  isInitialCheckpoint,
  type Checkpoint,
} from "@/lib/checkpoint-utils";
import { createChatMessage } from "@/lib/chat-history-utils";
import type { AISidebarProps, Message } from "./types";
import {
  useAISidebarState,
  useScrollToBottom,
  useCheckpointInitialization,
  useInputHandling,
  useDragAndDrop,
  useInitialCheckpointForPage,
} from "./hooks";
import {
  TopBar,
  CheckpointPanel,
  PageSelector,
  ChatMessage,
  ThinkingMessage,
  ChatInput,
} from "./components";

const AISidebar: React.FC<AISidebarProps> = ({
  siteId,
  pages,
  currentPage,
  onSiteUpdate,
  onPageSelect,
}) => {
  const state = useAISidebarState(siteId, currentPage);
  const {
    messages,
    setMessages,
    inputValue,
    setInputValue,
    inputRows,
    setInputRows,
    isLoading,
    setIsLoading,
    isUpdating,
    setIsUpdating,
    isPageDropdownOpen,
    setIsPageDropdownOpen,
    checkpoints,
    setCheckpoints,
    showCheckpoints,
    setShowCheckpoints,
    thinkingMessage,
    setThinkingMessage,
    showThinking,
    setShowThinking,
    userAnalysis,
    setUserAnalysis,
    showUpdatingLabel,
    setShowUpdatingLabel,
    uploadedImage,
    setUploadedImage,
    isDragActive,
    setIsDragActive,
    messagesEndRef,
    inputRef,
    dropdownRef,
    checkpointManager,
    chatHistoryManager,
  } = state;

  useScrollToBottom(messagesEndRef, [messages, isLoading, thinkingMessage]);

  useCheckpointInitialization(
    siteId,
    currentPage,
    checkpoints,
    setCheckpoints,
    setMessages,
    checkpointManager,
    chatHistoryManager
  );

  const { handleInputChange } = useInputHandling(
    inputValue,
    setInputValue,
    setInputRows
  );

  const { handleDragOver, handleDragLeave, handleDrop } = useDragAndDrop(
    uploadedImage,
    isLoading,
    isUpdating,
    currentPage,
    setIsDragActive,
    setUploadedImage
  );

  const initialCheckpointForPage = useInitialCheckpointForPage(
    checkpoints,
    currentPage
  );

  // Handle clicking outside of dropdown to close it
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
  }, [dropdownRef, setIsPageDropdownOpen]);

  useEffect(() => {
    if (isUpdating) {
      setShowUpdatingLabel(true);
    } else {
      // Keep the label for 1s after updating finishes
      const timeout = setTimeout(() => setShowUpdatingLabel(false), 1000);
      return () => clearTimeout(timeout);
    }
  }, [isUpdating, setShowUpdatingLabel]);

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

  const handlePageSelect = useCallback(
    (pageId: string) => {
      onPageSelect?.(pageId);
      setIsPageDropdownOpen(false);

      // Check if we have any checkpoints for this page
      const selectedPage = pages.find((p) => p.id === pageId);
      if (selectedPage && checkpointManager.current) {
        const pageCheckpoints = checkpoints.filter(
          (cp) => cp.pageId === pageId
        );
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
        const savedMessages =
          chatHistoryManager.current.loadChatHistory(pageId);

        if (savedMessages.length > 0) {
          // Convert ChatMessage to Message by adding checkpoint info
          const pageCheckpoints = checkpoints.filter(
            (cp) => cp.pageId === pageId
          );
          const initialCheckpoint = pageCheckpoints.find((cp) =>
            isInitialCheckpoint(cp)
          );

          const messagesWithCheckpoints = savedMessages.map((msg) => {
            let checkpoint = checkpoints.find(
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
    },
    [
      onPageSelect,
      pages,
      checkpoints,
      checkpointManager,
      chatHistoryManager,
      setCheckpoints,
      setMessages,
      setIsPageDropdownOpen,
    ]
  );

  return (
    <div className="flex flex-col flex-1 bg-white text-gray-900 h-full relative">
      <TopBar
        showCheckpoints={showCheckpoints}
        setShowCheckpoints={setShowCheckpoints}
        isLoading={isLoading}
        isUpdating={isUpdating}
      />

      <CheckpointPanel
        showCheckpoints={showCheckpoints}
        setShowCheckpoints={setShowCheckpoints}
        checkpoints={checkpoints}
        currentPage={currentPage}
        revertToCheckpoint={revertToCheckpoint}
        deleteCheckpoint={deleteCheckpoint}
      />

      <PageSelector
        pages={pages}
        currentPage={currentPage}
        isPageDropdownOpen={isPageDropdownOpen}
        setIsPageDropdownOpen={setIsPageDropdownOpen}
        handlePageSelect={handlePageSelect}
        dropdownRef={dropdownRef}
      />

      {/* Chat area */}
      <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Show thinking as an assistant message bubble while loading */}
          {isLoading && thinkingMessage && (
            <ThinkingMessage
              thinkingMessage={thinkingMessage}
              userAnalysis={userAnalysis}
              isLoading={isLoading}
              isUpdating={isUpdating}
              showUpdatingLabel={showUpdatingLabel}
              showThinking={showThinking}
              setShowThinking={setShowThinking}
            />
          )}

          {/* Always render chat history */}
          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              initialCheckpointForPage={initialCheckpointForPage}
              revertToCheckpoint={revertToCheckpoint}
            />
          ))}

          {/* Show thinking as an assistant message bubble at the end while loading or updating */}
          {thinkingMessage &&
            (isLoading || isUpdating || showUpdatingLabel) && (
              <ThinkingMessage
                thinkingMessage={thinkingMessage}
                userAnalysis={userAnalysis}
                isLoading={isLoading}
                isUpdating={isUpdating}
                showUpdatingLabel={showUpdatingLabel}
                showThinking={showThinking}
                setShowThinking={setShowThinking}
              />
            )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      <ChatInput
        inputValue={inputValue}
        inputRows={inputRows}
        isLoading={isLoading}
        isUpdating={isUpdating}
        currentPage={currentPage}
        uploadedImage={uploadedImage}
        isDragActive={isDragActive}
        inputRef={inputRef}
        handleInputChange={handleInputChange}
        handleKeyPress={handleKeyPress}
        handleSubmit={handleSubmit}
        handleDragOver={handleDragOver}
        handleDragLeave={handleDragLeave}
        handleDrop={handleDrop}
        setUploadedImage={setUploadedImage}
      />
    </div>
  );
};

export default AISidebar;
