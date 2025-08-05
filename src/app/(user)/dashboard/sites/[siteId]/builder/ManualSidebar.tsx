import { Button } from "@/components/ui/button";
import {
  Plus,
  Settings,
  Copy,
  Trash2,
  GripVertical,
  FileText,
  ChevronDown,
  //   ChevronRight,
} from "lucide-react";
import { DndContext, closestCenter, DragEndEvent } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { SectionEditor } from "@/builder/components/section-editor";
import { Section, BuilderState } from "@/types/builder";
import React, { useState, useEffect } from "react";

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
  handleDragEnd: (event: DragEndEvent) => void;
  sensors: ReturnType<typeof import("@dnd-kit/core").useSensors>;
  hasUnsavedChanges: boolean;
  onSave: () => void;
  isLoading: boolean;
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
  hasUnsavedChanges: _hasUnsavedChanges,
  onSave: _onSave,
  isLoading: _isLoading,
}) => {
  const [pagesOpen, setPagesOpen] = useState(false);
  const [sectionsOpen, setSectionsOpen] = useState(true);
  const [showAddSectionDropdown, setShowAddSectionDropdown] = useState(false);

  // Auto-collapse sections panel when edit section is open, expand when closed
  useEffect(() => {
    if (builderState.selectedSection) {
      setSectionsOpen(false);
    } else {
      setSectionsOpen(true);
    }
  }, [builderState.selectedSection]);
  const pages = (builderState.site?.pages || [])
    .filter((p) => !!p && !!p.id)
    .filter((p, idx, arr) => arr.findIndex((pg) => pg.id === p.id) === idx);

  // Collapse Page Sections when editing a section
  React.useEffect(() => {
    if (builderState.selectedSection) {
      setSectionsOpen(false);
    }
  }, [builderState.selectedSection]);

  return (
    <div className="flex flex-col h-full">
      {/* Save Indicator */}
      {/* {hasUnsavedChanges && (
        <div className="p-3 bg-yellow-50 border-b border-yellow-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-yellow-800">
              Unsaved changes
            </span>
          </div>
          <Button
            onClick={onSave}
            disabled={isLoading}
            size="sm"
            className="bg-yellow-600 hover:bg-yellow-700 text-white"
          >
            {isLoading ? "Saving..." : "Save"}
          </Button>
        </div>
      )} */}

      {/* Pages Panel */}
      <div className="p-4 border-b border-gray-200 flex-none">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-gray-700" />
            <span className="font-semibold text-gray-900 text-base">
              {builderState.currentPage?.title || "No Page Selected"}
            </span>
          </div>
          <button
            className="p-1 rounded hover:bg-gray-100 transition-colors"
            onClick={() => setPagesOpen((v) => !v)}
            aria-expanded={pagesOpen}
            aria-controls="pages-list"
            title={pagesOpen ? "Collapse pages" : "Expand pages"}
          >
            <ChevronDown
              className={`w-4 h-4 text-gray-600 transition-transform ${
                pagesOpen ? "rotate-180" : "rotate-0"
              }`}
            />
          </button>
        </div>
        {pagesOpen && (
          <ul id="pages-list" className="space-y-1 mt-2">
            {pages.length === 0 && (
              <li className="text-gray-400 text-sm px-2 py-1">No pages yet</li>
            )}
            {pages.map((page) => (
              <li key={page.id}>
                <button
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                    builderState.currentPage?.id === page.id
                      ? "bg-blue-50 text-blue-700 font-semibold"
                      : "hover:bg-gray-100 text-gray-900"
                  }`}
                  onClick={() => handlePageSelect(page.id)}
                >
                  {page.title}
                </button>
              </li>
            ))}
            <li>
              <button
                className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm text-gray-700 hover:bg-gray-100 mt-1 border border-dashed border-gray-300 justify-center"
                onClick={handleCreatePage}
              >
                <Plus className="w-4 h-4" /> Add Page
              </button>
            </li>
          </ul>
        )}
      </div>
      {/* Consolidated Page Sections Panel */}
      <div className="p-4 border-b border-gray-200 overflow-y-auto flex-none">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Page Sections</h2>
          <button
            className="p-1 rounded hover:bg-gray-100 transition-colors"
            onClick={() => setSectionsOpen((v) => !v)}
            aria-expanded={sectionsOpen}
            title={sectionsOpen ? "Collapse sections" : "Expand sections"}
          >
            <ChevronDown
              className={`w-4 h-4 text-gray-600 transition-transform ${
                sectionsOpen ? "rotate-180" : "rotate-0"
              }`}
            />
          </button>
        </div>
        {sectionsOpen && (
          <>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={
                  builderState.currentPage?.sections.map((s) => s._key) || []
                }
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-2 mt-2">
                  {/* Site Header - Always First */}
                  {builderState.site?.header && (
                    <div className="group p-3 rounded-md border border-gray-200 hover:border-gray-300">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 flex-1">
                          <div className="p-1 rounded text-gray-400">
                            <Settings className="w-4 h-4" />
                          </div>
                          <div
                            className="flex-1 cursor-pointer"
                            onClick={() => handleSectionSelect("site-header")}
                          >
                            <span className="font-medium text-sm capitalize">
                              Header (Site)
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSectionSelect("site-header");
                            }}
                            className="p-1 rounded hover:bg-gray-200 text-gray-500 hover:text-gray-700"
                            title="Edit header"
                          >
                            <Settings className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Page Content Sections */}
                  {builderState.currentPage?.sections.map((section, index) => {
                    const keys =
                      builderState.currentPage?.sections.map((s) => s._key) ||
                      [];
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
                        isSelected={
                          builderState.selectedSection === section._key
                        }
                        onSelect={handleSectionSelect}
                        onDuplicate={handleDuplicateSection}
                        onDelete={handleDeleteSection}
                      />
                    );
                  })}

                  {/* Add Section Button - Above Footer */}
                  <div className="mt-3">
                    <button
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm bg-blue-50 hover:bg-blue-100 border border-blue-200 hover:border-blue-300 transition-all duration-150 text-blue-700 hover:text-blue-800 font-medium"
                      onClick={() =>
                        setShowAddSectionDropdown(!showAddSectionDropdown)
                      }
                    >
                      <Plus className="w-4 h-4" />
                      Add Section
                      <ChevronDown
                        className={`w-3 h-3 ml-auto transition-transform ${
                          showAddSectionDropdown ? "rotate-180" : "rotate-0"
                        }`}
                      />
                    </button>
                    {showAddSectionDropdown && (
                      <div className="mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                        <div className="p-2">
                          <div className="text-xs font-medium text-gray-500 mb-2 px-2">
                            Choose Section Type
                          </div>
                          <div className="space-y-1">
                            {availableSections.map((sectionType) => (
                              <button
                                key={sectionType}
                                className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm hover:bg-gray-50 text-gray-700 hover:text-gray-900 transition-colors"
                                onClick={() => {
                                  handleAddSection(
                                    sectionType as Parameters<
                                      typeof import("@/builder/utils").createSection
                                    >[0]
                                  );
                                  setShowAddSectionDropdown(false);
                                }}
                              >
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                <span>
                                  {sectionType
                                    .replace(/([A-Z])/g, " $1")
                                    .replace(/^./, (str) => str.toUpperCase())}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Site Footer - Always Last */}
                  {builderState.site?.footer && (
                    <div className="group p-3 rounded-md border border-gray-200 hover:border-gray-300">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 flex-1">
                          <div className="p-1 rounded text-gray-400">
                            <Settings className="w-4 h-4" />
                          </div>
                          <div
                            className="flex-1 cursor-pointer"
                            onClick={() => handleSectionSelect("site-footer")}
                          >
                            <span className="font-medium text-sm capitalize">
                              Footer (Site)
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSectionSelect("site-footer");
                            }}
                            className="p-1 rounded hover:bg-gray-200 text-gray-500 hover:text-gray-700"
                            title="Edit footer"
                          >
                            <Settings className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </SortableContext>
            </DndContext>
          </>
        )}
      </div>

      {/* Site-Level Header/Footer Editor */}
      {(builderState.selectedSection === "site-header" ||
        builderState.selectedSection === "site-footer") && (
        <div className="p-4 border-b border-gray-200 overflow-y-auto flex-1">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-900">
              Edit{" "}
              {builderState.selectedSection === "site-header"
                ? "Header"
                : "Footer"}
            </h2>
            <div className="flex items-center gap-2">
              {_hasUnsavedChanges && (
                <div className="flex items-center gap-1 text-xs text-yellow-600">
                  <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full animate-pulse"></div>
                  Save edits
                </div>
              )}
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
          </div>
          <SectionEditor
            section={
              builderState.selectedSection === "site-header"
                ? builderState.site?.header
                : builderState.site?.footer
            }
            pages={builderState.site?.pages || []}
            siteId={builderState.site?.id}
            onUpdate={(updatedSection) => {
              if (builderState.site) {
                setBuilderState({
                  ...builderState,
                  site: {
                    ...builderState.site,
                    [builderState.selectedSection === "site-header"
                      ? "header"
                      : "footer"]: updatedSection,
                  },
                });
              }
            }}
            onDelete={() => {
              // Don't allow deletion of site-level header/footer
              console.log("Cannot delete site-level header/footer");
            }}
            onDuplicate={() => {
              // Don't allow duplication of site-level header/footer
              console.log("Cannot duplicate site-level header/footer");
            }}
          />
        </div>
      )}

      {/* Edit Section Panel */}
      {builderState.selectedSection &&
        builderState.selectedSection !== "site-header" &&
        builderState.selectedSection !== "site-footer" && (
          <div className="p-4 border-b border-gray-200 overflow-y-auto flex-1">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-gray-900">Edit Section</h2>
              <div className="flex items-center gap-2">
                {_hasUnsavedChanges && (
                  <div className="flex items-center gap-1 text-xs text-yellow-600">
                    <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full animate-pulse"></div>
                    Save edits
                  </div>
                )}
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
                      s._key === builderState.selectedSection
                        ? updatedSection
                        : s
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
        )}
    </div>
  );
};

export default ManualSidebar;
