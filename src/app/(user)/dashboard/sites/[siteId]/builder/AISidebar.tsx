import React from "react";

const AISidebar: React.FC = () => {
  return (
    <div className="flex flex-col flex-1 bg-[#181818] text-white h-full relative">
      {/* Top bar */}
      <div className="flex items-center px-4 py-3 border-b border-[#232323]">
        <span className="font-semibold text-base flex-1">avenue2-17</span>
        <span className="text-xs text-gray-400 ml-2">
          Loading Live Preview...
        </span>
        <div className="ml-auto flex items-center gap-2">
          <button className="text-gray-400 hover:text-white">
            <svg width="16" height="16" fill="none" viewBox="0 0 16 16">
              <path
                d="M8 2v1m0 10v1m6-6h-1M3 8H2m10.364-4.364l-.707.707M4.343 11.657l-.707.707m8.485 0l-.707-.707M4.343 4.343l-.707-.707"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <button className="text-gray-400 hover:text-white">
            <svg width="16" height="16" fill="none" viewBox="0 0 16 16">
              <rect
                x="3"
                y="3"
                width="10"
                height="10"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </button>
        </div>
      </div>
      {/* Chat area (empty for now) */}
      <div className="flex-1 flex flex-col justify-center items-center">
        {/* Placeholder for chat messages */}
      </div>
      {/* Chat input */}
      <div className="absolute bottom-0 left-0 w-full bg-[#232323] p-4 border-t border-[#232323]">
        <div className="flex items-center rounded-2xl bg-[#232323] px-3 py-2">
          <input
            className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-400 text-base"
            placeholder="Ask Lovable..."
            disabled
          />
          <button className="ml-2 text-gray-400 hover:text-white" disabled>
            <svg width="20" height="20" fill="none" viewBox="0 0 20 20">
              <path
                d="M4.167 10h11.666M10 4.167v11.666"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
          <div className="flex items-center gap-2">
            <button
              className="flex items-center gap-1 px-2 py-1 rounded bg-[#232323] border border-[#232323] text-gray-400"
              disabled
            >
              <svg width="14" height="14" fill="none" viewBox="0 0 14 14">
                <rect
                  x="2"
                  y="2"
                  width="10"
                  height="10"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
              Edit
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="flex items-center gap-1 px-2 py-1 rounded bg-[#232323] border border-[#232323] text-gray-400"
              disabled
            >
              <svg width="14" height="14" fill="none" viewBox="0 0 14 14">
                <path
                  d="M7 2v10M2 7h10"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
              Chat
            </button>
            <button
              className="flex items-center gap-1 px-2 py-1 rounded bg-[#232323] border border-[#232323] text-gray-400"
              disabled
            >
              <svg width="14" height="14" fill="none" viewBox="0 0 14 14">
                <path
                  d="M7 2v10M2 7h10"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
              <span className="rotate-90 inline-block">↑</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AISidebar;
