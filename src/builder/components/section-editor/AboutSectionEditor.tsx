import { useState, useEffect } from "react";
import { AboutSection } from "@/types/builder";

interface AboutSectionEditorProps {
  section: AboutSection;
  onUpdate: (section: AboutSection) => void;
}

export default function AboutSectionEditor({
  section,
  onUpdate,
}: AboutSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  useEffect(() => {
    onUpdate(localSection);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localSection]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Title
        </label>
        <input
          type="text"
          value={localSection.title || ""}
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              title: e.target.value,
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Content
        </label>
        <textarea
          value={localSection.content?.[0]?.children?.[0]?.text || ""}
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              content: [
                {
                  _type: "block",
                  children: [{ _type: "span", text: e.target.value }],
                },
              ],
            })
          }
          rows={5}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Layout
        </label>
        <select
          value={localSection.layout}
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              layout: e.target.value as
                | "image-left"
                | "image-right"
                | "image-top",
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="image-left">Image Left</option>
          <option value="image-right">Image Right</option>
          <option value="image-top">Image Top</option>
        </select>
      </div>
      {/* Removed Update Section button for instant apply */}
    </div>
  );
}
