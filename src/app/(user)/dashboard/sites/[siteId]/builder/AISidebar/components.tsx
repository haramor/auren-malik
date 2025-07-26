import React from "react";
import {
  Send,
  Bot,
  User,
  ChevronDown,
  RotateCcw,
  Clock,
  Image as ImageIcon,
  X as XIcon,
} from "lucide-react";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import type { Page } from "@/types/builder";
import {
  formatCheckpointTime,
  isInitialCheckpoint,
  type Checkpoint,
} from "@/lib/checkpoint-utils";
import type { Message } from "./types";

interface CheckpointPanelProps {
  showCheckpoints: boolean;
  setShowCheckpoints: React.Dispatch<React.SetStateAction<boolean>>;
  checkpoints: Checkpoint[];
  currentPage: Page | null;
  revertToCheckpoint: (checkpoint: Checkpoint) => void;
  deleteCheckpoint: (checkpointId: string) => void;
}

export const CheckpointPanel: React.FC<CheckpointPanelProps> = ({
  showCheckpoints,
  //   setShowCheckpoints,
  checkpoints,
  currentPage,
  revertToCheckpoint,
  deleteCheckpoint,
}) => {
  if (!showCheckpoints) return null;

  return (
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
                    <p className="font-medium truncate">{checkpoint.name}</p>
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
                    <span className="text-red-500 hover:text-red-700">×</span>
                  </button>
                </div>
              </div>
            ))
        )}
      </div>
    </div>
  );
};

interface PageSelectorProps {
  pages: Page[];
  currentPage: Page | null;
  isPageDropdownOpen: boolean;
  setIsPageDropdownOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handlePageSelect: (pageId: string) => void;
  dropdownRef: React.RefObject<HTMLDivElement | null>;
}

export const PageSelector: React.FC<PageSelectorProps> = ({
  pages,
  currentPage,
  isPageDropdownOpen,
  setIsPageDropdownOpen,
  handlePageSelect,
  dropdownRef,
}) => {
  return (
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
  );
};

interface ChatMessageProps {
  message: Message;
  initialCheckpointForPage: Checkpoint | null;
  revertToCheckpoint: (checkpoint: Checkpoint) => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  initialCheckpointForPage,
  revertToCheckpoint,
}) => {
  const targetCheckpoint = message.checkpoint || initialCheckpointForPage;

  return (
    <div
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
          <div className="whitespace-pre-wrap text-sm">{message.content}</div>
          {message.role === "user" && (
            <User className="w-4 h-4 text-blue-200 mt-0.5 flex-shrink-0" />
          )}
        </div>

        {/* Checkpoint button for assistant messages */}
        {message.role === "assistant" && targetCheckpoint && (
          <div className="mt-2 flex justify-end">
            <button
              onClick={() => revertToCheckpoint(targetCheckpoint as Checkpoint)}
              className="flex items-center gap-1 px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs rounded border border-blue-200 transition-colors"
              title={`Revert to: ${targetCheckpoint.name}`}
            >
              <RotateCcw className="w-3 h-3" />
              Restore checkpoint
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface ThinkingMessageProps {
  thinkingMessage: string | null;
  userAnalysis: string | null;
  isLoading: boolean;
  isUpdating: boolean;
  showUpdatingLabel: boolean;
  showThinking: boolean;
  setShowThinking: React.Dispatch<React.SetStateAction<boolean>>;
}

export const ThinkingMessage: React.FC<ThinkingMessageProps> = ({
  thinkingMessage,
  userAnalysis,
  isLoading,
  isUpdating,
  showUpdatingLabel,
  showThinking,
  setShowThinking,
}) => {
  if (!thinkingMessage || (!isLoading && !isUpdating && !showUpdatingLabel)) {
    return null;
  }

  return (
    <div className="flex justify-start">
      <div className="max-w-[80%] rounded-lg px-3 py-2 border bg-white text-gray-900 border-gray-200">
        <div className="flex items-start gap-2">
          <Bot className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <button
              className="flex items-center gap-1 text-xs text-black mb-2 hover:underline"
              onClick={() => setShowThinking((v) => !v)}
            >
              {showUpdatingLabel ? "Updating your website" : "Show thinking"}
              <ChevronDown
                className={`w-3 h-3 transition-transform ${
                  showThinking ? "" : "rotate-180"
                }`}
              />
            </button>
            {showThinking && (
              <div className="text-xs text-gray-700">
                <ReactMarkdown>{userAnalysis || thinkingMessage}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface ChatInputProps {
  inputValue: string;
  inputRows: number;
  isLoading: boolean;
  isUpdating: boolean;
  currentPage: Page | null;
  uploadedImage: string | null;
  isDragActive: boolean;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  handleInputChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  handleKeyPress: (e: React.KeyboardEvent) => void;
  handleSubmit: (e: React.FormEvent) => void;
  handleDragOver: (e: React.DragEvent<HTMLFormElement>) => void;
  handleDragLeave: (e: React.DragEvent<HTMLFormElement>) => void;
  handleDrop: (e: React.DragEvent<HTMLFormElement>) => void;
  setUploadedImage: React.Dispatch<React.SetStateAction<string | null>>;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  inputValue,
  inputRows,
  isLoading,
  isUpdating,
  currentPage,
  uploadedImage,
  isDragActive,
  inputRef,
  handleInputChange,
  handleKeyPress,
  handleSubmit,
  handleDragOver,
  handleDragLeave,
  handleDrop,
  setUploadedImage,
}) => {
  return (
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
                ? `Ask me to modify "${currentPage.title}"...`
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
  );
};

interface TopBarProps {
  showCheckpoints: boolean;
  setShowCheckpoints: React.Dispatch<React.SetStateAction<boolean>>;
  isLoading: boolean;
  isUpdating: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  showCheckpoints,
  setShowCheckpoints,
  isLoading,
  isUpdating,
}) => {
  return (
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
  );
};
