import { useState, useRef, useEffect, useCallback } from "react";
import type { Page } from "@/types/builder";
import {
  CheckpointManager,
  createCheckpointFromActions,
  isInitialCheckpoint,
  type Checkpoint,
  getInitialCheckpoint,
} from "@/lib/checkpoint-utils";
import {
  ChatHistoryManager,
  createChatMessage,
} from "@/lib/chat-history-utils";
import type { Message } from "./types";

export const useAISidebarState = (_siteId: string, _currentPage: Page | null) => {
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
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const checkpointManager = useRef<CheckpointManager | null>(null);
  const chatHistoryManager = useRef<ChatHistoryManager | null>(null);

  return {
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
  };
};

export const useScrollToBottom = (
  messagesEndRef: React.RefObject<HTMLDivElement | null>,
  dependencies: unknown[]
) => {
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messagesEndRef]);

  useEffect(() => {
    scrollToBottom();
  }, [scrollToBottom, ...dependencies]);

  return scrollToBottom;
};

export const useCheckpointInitialization = (
  siteId: string,
  currentPage: Page | null,
  checkpoints: Checkpoint[],
  setCheckpoints: React.Dispatch<React.SetStateAction<Checkpoint[]>>,
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>,
  checkpointManager: React.MutableRefObject<CheckpointManager | null>,
  chatHistoryManager: React.MutableRefObject<ChatHistoryManager | null>
) => {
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
  }, [siteId, currentPage, setCheckpoints, setMessages, checkpointManager, chatHistoryManager]);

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
  }, [currentPage, checkpoints, setCheckpoints, checkpointManager]);

  // Save checkpoints to localStorage whenever they change
  useEffect(() => {
    if (checkpointManager.current) {
      checkpointManager.current.saveCheckpoints(checkpoints);
    }
  }, [checkpoints, checkpointManager]);
};

export const useInputHandling = (
  inputValue: string,
  setInputValue: React.Dispatch<React.SetStateAction<string>>,
  setInputRows: React.Dispatch<React.SetStateAction<number>>
) => {
  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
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
    },
    [setInputValue, setInputRows]
  );

  return { handleInputChange };
};

export const useDragAndDrop = (
  uploadedImage: string | null,
  isLoading: boolean,
  isUpdating: boolean,
  currentPage: Page | null,
  setIsDragActive: React.Dispatch<React.SetStateAction<boolean>>,
  setUploadedImage: React.Dispatch<React.SetStateAction<string | null>>
) => {
  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!uploadedImage && !isLoading && !isUpdating && currentPage) {
        setIsDragActive(true);
      }
    },
    [uploadedImage, isLoading, isUpdating, currentPage, setIsDragActive]
  );

  const handleDragLeave = useCallback(
    (e: React.DragEvent<HTMLFormElement>) => {
      e.preventDefault();
      setIsDragActive(false);
    },
    [setIsDragActive]
  );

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
    [uploadedImage, isLoading, isUpdating, currentPage, setIsDragActive, setUploadedImage]
  );

  return { handleDragOver, handleDragLeave, handleDrop };
};

export const useInitialCheckpointForPage = (
  checkpoints: Checkpoint[],
  currentPage: Page | null
) => {
  return currentPage
    ? getInitialCheckpoint(checkpoints, currentPage.id)
    : null;
};
