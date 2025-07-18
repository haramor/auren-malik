import { Button } from "@/components/ui/button";
import { Plus, Settings, Copy, Trash2, GripVertical } from "lucide-react";
import { DndContext, closestCenter } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { SectionEditor } from "@/builder/components/section-editor";
import { Section, BuilderState } from "@/types/builder";
import React from "react";

// Sortable Section Item Component
function SortableSectionItem({
  section,
  isSelected,
  onSelect,
  onDuplicate,
  onDelete,
}: {
  section: Section;
  isSelected: boolean;
  onSelect: (key: string) => void;
  onDuplicate: (key: string) => void;
  onDelete: (key: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section._key });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group p-3 rounded-md border ${
        isSelected
          ? "border-blue-500 bg-blue-50"
          : "border-gray-200 hover:border-gray-300"
      } ${isDragging ? "shadow-lg" : ""}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 flex-1">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-gray-200 text-gray-500 hover:text-gray-700"
            title="Drag to reorder"
          >
            <GripVertical className="w-4 h-4" />
          </div>
          <div
            className="flex-1 cursor-pointer"
            onClick={() => onSelect(section._key)}
          >
            <span className="font-medium text-sm capitalize">
              {section._type}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(section._key);
            }}
            className="p-1 rounded hover:bg-gray-200 text-gray-500 hover:text-gray-700"
            title="Edit section"
          >
            <Settings className="w-3 h-3" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate(section._key);
            }}
            className="p-1 rounded hover:bg-gray-200 text-gray-500 hover:text-gray-700"
            title="Duplicate section"
          >
            <Copy className="w-3 h-3" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(section._key);
            }}
            className="p-1 rounded hover:bg-red-100 text-gray-500 hover:text-red-600"
            title="Delete section"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}

interface ManualSidebarProps {
  builderState: BuilderState;
  setBuilderState: React.Dispatch<React.SetStateAction<BuilderState>>;
  availableSections: string[];
  handleCreatePage: () => void;
  handlePageSelect: (pageId: string) => void;
  handleAddSection: (
    sectionType: Parameters<typeof import("@/builder/utils").createSection>[0]
  ) => void;
  handleSectionSelect: (sectionId: string) => void;
  handleDeleteSection: (sectionKey: string) => void;
  handleDuplicateSection: (sectionKey: string) => void;
  handleDragEnd: (event: any) => void;
  sensors: any;
}

const ManualSidebar: React.FC<ManualSidebarProps> = ({
  builderState,
  setBuilderState,
  availableSections,
  handleCreatePage,
  handlePageSelect,
  handleAddSection,
  handleSectionSelect,
  handleDeleteSection,
  handleDuplicateSection,
  handleDragEnd,
  sensors,
}) => {
  return (
    <>
      {/* Pages Panel */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-900">Pages</h2>
          <Button size="sm" variant="outline" onClick={handleCreatePage}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <select
          value={builderState.currentPage?.id || ""}
          onChange={(e) => handlePageSelect(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="" disabled>
            Select a page
          </option>
          {(builderState.site?.pages || [])
            .filter((p) => !!p && !!p.id)
            .filter(
              (p, idx, arr) => arr.findIndex((pg) => pg.id === p.id) === idx
            )
            .map((page) => (
              <option key={page.id} value={page.id}>
                {page.title}
              </option>
            ))}
          {(!builderState.site?.pages ||
            builderState.site.pages.length === 0) && (
            <option value="" disabled>
              No pages yet
            </option>
          )}
        </select>
      </div>
      {/* Edit Section Panel */}
      {builderState.selectedSection ? (
        <div className="p-4 border-b border-gray-200 overflow-y-auto flex-1">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-900">Edit Section</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setBuilderState({
                  ...builderState,
                  selectedSection: null,
                })
              }
            >
              ✕
            </Button>
          </div>
          <SectionEditor
            section={builderState.currentPage?.sections.find(
              (s) => s._key === builderState.selectedSection
            )}
            pages={builderState.site?.pages || []}
            siteId={builderState.site?.id}
            onUpdate={(updatedSection) => {
              if (builderState.currentPage) {
                const updatedSections = builderState.currentPage.sections.map(
                  (s) =>
                    s._key === builderState.selectedSection ? updatedSection : s
                );
                setBuilderState({
                  ...builderState,
                  currentPage: {
                    ...builderState.currentPage,
                    sections: updatedSections,
                  },
                });
              }
            }}
            onDelete={handleDeleteSection}
            onDuplicate={handleDuplicateSection}
          />
        </div>
      ) : (
        <div className="p-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900 mb-3">Add Sections</h2>
          <div className="space-y-2">
            {availableSections.map((sectionType) => (
              <Button
                key={sectionType}
                variant="outline"
                onClick={() =>
                  handleAddSection(
                    sectionType as Parameters<
                      typeof import("@/builder/utils").createSection
                    >[0]
                  )
                }
                className="w-full justify-start"
              >
                <Plus className="w-4 h-4 mr-2" />
                {sectionType
                  .replace(/([A-Z])/g, " $1")
                  .replace(/^./, (str) => str.toUpperCase())}
              </Button>
            ))}
          </div>
        </div>
      )}
      <div className="flex-1 p-4 overflow-y-auto">
        <h2 className="font-semibold text-gray-900 mb-3">Page Sections</h2>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={builderState.currentPage?.sections.map((s) => s._key) || []}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2">
              {builderState.currentPage?.sections.map((section, index) => {
                const keys =
                  builderState.currentPage?.sections.map((s) => s._key) || [];
                const duplicateKeys = keys.filter(
                  (key, i) => keys.indexOf(key) !== i
                );
                if (duplicateKeys.length > 0) {
                  console.warn(
                    "🚨 Duplicate section keys detected:",
                    duplicateKeys
                  );
                  console.warn("🚨 All section keys:", keys);
                }
                return (
                  <SortableSectionItem
                    key={`${section._key}_${index}`}
                    section={section}
                    isSelected={builderState.selectedSection === section._key}
                    onSelect={handleSectionSelect}
                    onDuplicate={handleDuplicateSection}
                    onDelete={handleDeleteSection}
                  />
                );
              })}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </>
  );
};

export default ManualSidebar;
