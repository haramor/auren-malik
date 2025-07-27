"use client";

import { useState, useEffect, useCallback, use, useMemo } from "react";
import { BuilderState } from "@/types/builder";
import { Section as SectionComponent } from "@/builder/components/section";
import SiteLayout from "@/components/SiteLayout";
// import { SectionEditor } from "@/builder/components/section-editor";
import {
  createSection,
  getTemplate,
  generateSectionKey,
  getTemplateSections,
  templates,
} from "@/builder/utils";
import { builderAPI } from "@/lib/api";
import { Button } from "@/components/ui/button";
// Using native select for now
import {
  Eye,
  Edit3,
  Plus,
  Save,
  Settings,
  Globe,
  // Smartphone,
  // Monitor,
  ArrowLeft,
  // Trash2,
  // Copy,
  // GripVertical,
  Bot,
  Package,
} from "lucide-react";
import useCurrentUser from "@/hooks/useCurrentUser";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  // DndContext,
  // closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  // SortableContext,
  sortableKeyboardCoordinates,
  // verticalListSortingStrategy,
} from "@dnd-kit/sortable";
// import { useSortable } from "@dnd-kit/sortable";
// import { CSS } from "@dnd-kit/utilities";
import { Page, Section } from "@/types/builder";
import ManualSidebar from "./ManualSidebar";
import AISidebar from "./AISidebar";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";

// Extend Site type to include header and footer properties
type ExtendedSite = {
  id: string;
  userId: string;
  subdomain: string;
  template: string;
  title: string;
  description?: string;
  logo?: { src: string; alt: string };
  primaryColor: string;
  secondaryColor: string;
  pages: Page[];
  pageCount?: number;
  isPublished: boolean;
  customDomain?: string;
  products?: unknown[];
  productPageSettings?: unknown;
  productPageTemplate?: { sections: Section[] };
  createdAt: string;
  updatedAt: string;
  header?: Section;
  footer?: Section;
};

interface BuilderPageProps {
  params: Promise<{
    siteId: string;
  }>;
}

// Sortable Section Item Component
// function SortableSectionItem({
//   section,
//   isSelected,
//   onSelect,
//   onDuplicate,
//   onDelete,
// }: {
//   section: Section;
//   isSelected: boolean;
//   onSelect: (key: string) => void;
//   onDuplicate: (key: string) => void;
//   onDelete: (key: string) => void;
// }) {
//   const {
//     attributes,
//     listeners,
//     setNodeRef,
//     transform,
//     transition,
//     isDragging,
//   } = useSortable({ id: section._key });

//   const style = {
//     transform: CSS.Transform.toString(transform),
//     transition,
//     opacity: isDragging ? 0.5 : 1,
//   };

//   return (
//     <div
//       ref={setNodeRef}
//       style={style}
//       className={`group p-3 rounded-md border ${
//         isSelected
//           ? "border-blue-500 bg-blue-50"
//           : "border-gray-200 hover:border-gray-300"
//       } ${isDragging ? "shadow-lg" : ""}`}
//     >
//       <div className="flex items-center justify-between">
//         <div className="flex items-center gap-2 flex-1">
//           <div
//             {...attributes}
//             {...listeners}
//             className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-gray-200 text-gray-500 hover:text-gray-700"
//             title="Drag to reorder"
//           >
//             <GripVertical className="w-4 h-4" />
//           </div>
//           <div
//             className="flex-1 cursor-pointer"
//             onClick={() => onSelect(section._key)}
//           >
//             <span className="font-medium text-sm capitalize">
//               {section._type}
//             </span>
//           </div>
//         </div>
//         <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
//           <button
//             onClick={(e) => {
//               e.stopPropagation();
//               onSelect(section._key);
//             }}
//             className="p-1 rounded hover:bg-gray-200 text-gray-500 hover:text-gray-700"
//             title="Edit section"
//           >
//             <Settings className="w-3 h-3" />
//           </button>
//           <button
//             onClick={(e) => {
//               e.stopPropagation();
//               onDuplicate(section._key);
//             }}
//             className="p-1 rounded hover:bg-gray-200 text-gray-500 hover:text-gray-700"
//             title="Duplicate section"
//           >
//             <Copy className="w-3 h-3" />
//           </button>
//           <button
//             onClick={(e) => {
//               e.stopPropagation();
//               onDelete(section._key);
//             }}
//             className="p-1 rounded hover:bg-red-100 text-gray-500 hover:text-red-600"
//             title="Delete section"
//           >
//             <Trash2 className="w-3 h-3" />
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

export default function BuilderPage({ params }: BuilderPageProps) {
  const { siteId } = use(params);
  const user = useCurrentUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pageIdFromQuery = searchParams.get("pageId");

  // Memoize router functions to prevent unnecessary re-renders
  const navigate = useMemo(
    () => ({
      toSignIn: () => router.push("/auth/signin"),
      toDashboard: () => router.push("/dashboard"),
    }),
    [router]
  );

  const [builderState, setBuilderState] = useState<
    Omit<BuilderState, "site"> & { site: ExtendedSite | null }
  >({
    site: null,
    currentPage: null,
    selectedSection: null,
    isPreviewMode: false,
    isDragging: false,
  });

  // Track changes for save indicators
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSavedState, setLastSavedState] = useState<string>("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sidebar mode: 'manual' or 'ai'
  const [sidebarMode, setSidebarMode] = useState<"manual" | "ai">("ai");

  const currentTemplateId = builderState.site?.template;
  const currentTemplate = templates.find((t) => t.id === currentTemplateId);
  const availableSections = currentTemplate ? currentTemplate.sections : [];

  // Function to fix duplicate section keys
  const fixDuplicateKeys = (sections: Section[]) => {
    const usedKeys = new Set<string>();
    return sections.map((section) => {
      if (usedKeys.has(section._key)) {
        console.warn(`🔧 Fixing duplicate key: ${section._key}`);
        const newKey = generateSectionKey();
        usedKeys.add(newKey);
        return { ...section, _key: newKey };
      }
      usedKeys.add(section._key);
      return section;
    });
  };

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const loadSiteData = useCallback(async () => {
    if (!siteId) return;

    try {
      setIsLoading(true);
      setError(null);

      const site = (await builderAPI.getSite(siteId)) as ExtendedSite;
      // Deep clone sections of each page to avoid shared references (e.g., selectedProducts arrays)
      // Also fix any duplicate section keys and ensure header/footer consistency
      if (site.pages && Array.isArray(site.pages)) {
        site.pages = site.pages.map((page: Page) => {
          let sections = fixDuplicateKeys(
            (page.sections || []).map((sec: Section) =>
              JSON.parse(JSON.stringify(sec))
            )
          );

          // Ensure page has site's header and footer
          if (site.header || site.footer) {
            // Remove existing headers/footers
            sections = sections.filter(
              (section) =>
                !section._type.includes("header") &&
                !section._type.includes("Header") &&
                !section._type.includes("footer") &&
                !section._type.includes("Footer")
            );

            // Add site's header at the beginning
            if (site.header) {
              sections.unshift(site.header as Section);
            }

            // Add site's footer at the end
            if (site.footer) {
              sections.push(site.footer as Section);
            }
          }

          return {
            ...page,
            sections,
          };
        });
      }
      // console.log("🔍 LOAD: Site fetched:", site.id);
      // console.log("🔍 LOAD: Site pages count:", site.pages?.length);
      // console.log(
      //   "🔍 LOAD: Site pages:",
      //   site.pages?.map((p) => ({
      //     id: p.id,
      //     title: p.title,
      //     isHome: p.isHomePage,
      //   }))
      // );

      // Set current page: prefer pageId from query, then home, then first
      let currentPage =
        (pageIdFromQuery &&
          site.pages?.find((p) => p.id === pageIdFromQuery)) ||
        site.pages?.find((p) => p.isHomePage) ||
        site.pages?.[0];

      // For home page, merge site-level headers/footers with page sections
      if (currentPage?.isHomePage && (site.header || site.footer)) {
        // Helper functions to check section types
        const isHeaderSection = (section: Section) => {
          return (
            section._type === "header" ||
            section._type === "fashionHeader" ||
            section._type === "skincareHeader" ||
            section._type === "fitnessHeader" ||
            section._type === "performanceHeader" ||
            section._type === "taviHeader" ||
            section._type === "minimalistHeader" ||
            section._type === "drinksHeader"
          );
        };

        const isFooterSection = (section: Section) => {
          return (
            section._type === "footer" ||
            section._type === "fashionFooter" ||
            section._type === "skincareFooter" ||
            section._type === "fitnessFooter" ||
            section._type === "performanceFooter" ||
            section._type === "taviFooter" ||
            section._type === "minimalistFooter" ||
            section._type === "drinksFooter"
          );
        };

        // Build sections array with site-level header/footer
        const sections: Section[] = [];

        // Add site-level header if it exists
        if (site.header) {
          sections.push({
            ...site.header,
            _key: "site-header",
          } as Section);
        }

        // Add page sections (excluding any remaining header/footer sections)
        const contentSections = (currentPage.sections || []).filter(
          (section) => !isHeaderSection(section) && !isFooterSection(section)
        );
        sections.push(...contentSections);

        // Add site-level footer if it exists
        if (site.footer) {
          sections.push({
            ...site.footer,
            _key: "site-footer",
          } as Section);
        }

        // Update the current page with merged sections
        currentPage = {
          ...currentPage,
          sections: sections,
        };
      }
      // console.log(
      //   "🔍 LOAD: Current page selected:",
      //   currentPage?.id,
      //   currentPage?.title
      // );
      // console.log(
      //   "🔍 LOAD: Current page sections count:",
      //   currentPage?.sections?.length
      // );

      // If no pages, create a default home page
      if (!currentPage && site.pages?.length === 0) {
        // console.log("🔍 LOAD: No pages found, creating default home page");
        // console.log("🔍 LOAD: Site object pages refs:", site.pages);

        // Double check - don't create if there are already page references in the site
        // This prevents duplicate page creation when the query fails to load existing pages
        if (site.pages && Array.isArray(site.pages) && site.pages.length > 0) {
          // console.log(
          //   "🔍 LOAD: Site has page references but query returned empty - skipping page creation"
          // );
          setError("Unable to load existing pages. Please refresh the page.");
          return;
        }

        const portfolioTemplate = getTemplate(site.template);
        if (portfolioTemplate) {
          const homePageData = {
            title: "Home",
            slug: "home",
            sections: getTemplateSections(site.template),
            isHomePage: true,
            seoTitle: site.title,
            seoDescription: site.description || `Welcome to ${site.title}`,
          };

          currentPage = await builderAPI.createPage(siteId, homePageData);
          // console.log("🔍 LOAD: Created new home page:", currentPage.id);
          site.pages = [currentPage];
        }
      }

      return site; // Return the site object
    } catch (err) {
      setError("Failed to load site data");
      console.error("Error loading site:", err);
      return null; // Return null on error
    } finally {
      setIsLoading(false);
    }
  }, [siteId, pageIdFromQuery]);

  // 1. Save drafts to localStorage on builderState change
  useEffect(() => {
    // Only save if we have a site and currentPage (prevents saving empty state on initial mount)
    if (builderState.site && builderState.currentPage) {
      localStorage.setItem(
        `builderDraft_${builderState.site.id}`,
        JSON.stringify(builderState)
      );
    }
  }, [builderState]);

  // 2. Load drafts from localStorage on mount
  useEffect(() => {
    if (!user) {
      navigate.toSignIn();
      return;
    }
    if (!siteId) {
      navigate.toDashboard();
      return;
    }
    setIsLoading(true);
    loadSiteData().then((siteData) => {
      if (!siteData) {
        setIsLoading(false);
        return;
      }
      const draft = localStorage.getItem(`builderDraft_${siteId}`);
      if (draft) {
        const draftState = JSON.parse(draft);
        // Merge: use siteData for site/pages, but draft for currentPage/sections
        setBuilderState({
          ...draftState,
          site: {
            ...siteData,
            pages: siteData.pages, // always use latest pages array
          },
        });

        // Initialize last saved state with the draft state
        const draftSavedState = JSON.stringify({
          sections: draftState.currentPage?.sections || [],
          title: draftState.currentPage?.title || "",
          slug: draftState.currentPage?.slug || "",
          description: draftState.currentPage?.description || "",
          seoTitle: draftState.currentPage?.seoTitle || "",
          seoDescription: draftState.currentPage?.seoDescription || "",
          isHomePage: draftState.currentPage?.isHomePage || false,
          siteTitle: draftState.site?.title || siteData.title || "",
          primaryColor:
            draftState.site?.primaryColor || siteData.primaryColor || "",
          secondaryColor:
            draftState.site?.secondaryColor || siteData.secondaryColor || "",
          siteHeader: draftState.site?.header || siteData.header,
          siteFooter: draftState.site?.footer || siteData.footer,
        });
        setLastSavedState(draftSavedState);
      } else {
        setBuilderState({
          site: siteData,
          currentPage: siteData.pages?.[0] || null,
          selectedSection: null,
          isPreviewMode: false,
          isDragging: false,
        });
      }

      // Initialize last saved state
      if (siteData) {
        const initialSavedState = JSON.stringify({
          sections: siteData.pages?.[0]?.sections || [],
          title: siteData.pages?.[0]?.title || "",
          slug: siteData.pages?.[0]?.slug || "",
          description: siteData.pages?.[0]?.description || "",
          seoTitle: siteData.pages?.[0]?.seoTitle || "",
          seoDescription: siteData.pages?.[0]?.seoDescription || "",
          isHomePage: siteData.pages?.[0]?.isHomePage || false,
          siteTitle: siteData.title || "",
          primaryColor: siteData.primaryColor || "",
          secondaryColor: siteData.secondaryColor || "",
          siteHeader: siteData.header,
          siteFooter: siteData.footer,
        });
        setLastSavedState(initialSavedState);
      }

      setIsLoading(false);
    });
  }, [user, siteId, loadSiteData, navigate]);

  // Disable all <a> tag navigation in builder mode
  useEffect(() => {
    if (builderState.isPreviewMode) return;
    function handleLinkClick(e: MouseEvent) {
      let el = e.target as HTMLElement | null;
      // Traverse up to find <a> tag in case of nested elements
      while (el && el !== document.body) {
        if (el.tagName === "A") {
          e.preventDefault();
          e.stopPropagation();
          break;
        }
        el = el.parentElement;
      }
    }
    document.addEventListener("click", handleLinkClick, true);
    return () => {
      document.removeEventListener("click", handleLinkClick, true);
    };
  }, [builderState.isPreviewMode]);

  const handleSectionSelect = (sectionId: string) => {
    // Switch to manual mode when a section is clicked
    setSidebarMode("manual");

    setBuilderState({
      ...builderState,
      selectedSection: sectionId,
    });
  };

  const handleAddSection = (
    sectionType: Parameters<typeof createSection>[0]
  ) => {
    if (!builderState.currentPage) return;

    const newSection = createSection(sectionType);
    // console.log("🆕 Creating new section:", sectionType);
    // console.log("🆕 New section data:", newSection);

    const updatedSections = [...builderState.currentPage.sections, newSection];
    // console.log("🆕 Updated sections array:", updatedSections);
    // console.log("🆕 Updated sections count:", updatedSections.length);

    const updatedPage = {
      ...builderState.currentPage,
      sections: updatedSections,
    };

    setBuilderState({
      ...builderState,
      currentPage: updatedPage,
    });
  };

  const handleDeleteSection = (sectionKey: string) => {
    if (!builderState.currentPage) return;

    // Confirm deletion
    // const section = builderState.currentPage.sections.find(s => s._key === sectionKey)
    // const sectionName = section?._type || 'section'

    // if (!confirm(`Are you sure you want to delete this ${sectionName} section? This action cannot be undone.`)) {
    //   return
    // }

    // console.log("🗑️ Deleting section:", sectionKey);

    const updatedSections = builderState.currentPage.sections.filter(
      (s) => s._key !== sectionKey
    );
    // console.log("🗑️ Updated sections after deletion:", updatedSections.length);

    const updatedPage = {
      ...builderState.currentPage,
      sections: updatedSections,
    };

    // Clear selection if deleted section was selected
    const newSelectedSection =
      builderState.selectedSection === sectionKey
        ? null
        : builderState.selectedSection;

    setBuilderState({
      ...builderState,
      currentPage: updatedPage,
      selectedSection: newSelectedSection,
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!builderState.currentPage || !over || active.id === over.id) {
      return;
    }

    const sections = builderState.currentPage.sections;
    const oldIndex = sections.findIndex(
      (section) => section._key === active.id
    );
    const newIndex = sections.findIndex((section) => section._key === over.id);

    if (oldIndex !== -1 && newIndex !== -1) {
      const reorderedSections = arrayMove(sections, oldIndex, newIndex);

      // console.log("🔄 Reordering sections:", {
      //   from: oldIndex,
      //   to: newIndex,
      //   activeId: active.id,
      //   overId: over.id,
      // });

      setBuilderState({
        ...builderState,
        currentPage: {
          ...builderState.currentPage,
          sections: reorderedSections,
        },
      });
    }
  };

  const handleDuplicateSection = (sectionKey: string) => {
    setBuilderState((prevState) => {
      if (!prevState.currentPage || !prevState.currentPage.sections)
        return prevState;

      const sections = prevState.currentPage.sections;
      const sectionIndex = sections.findIndex((s) => s._key === sectionKey);
      if (sectionIndex === -1) return prevState;

      const originalSection = sections[sectionIndex];
      // Deep clone the section to avoid shared references (especially for arrays like selectedProducts)
      const newSection = {
        ...JSON.parse(JSON.stringify(originalSection)),
        // Ensure a new unique key is generated for the duplicated section
        _key: generateSectionKey(),
      };

      const newSections = [
        ...sections.slice(0, sectionIndex + 1),
        newSection,
        ...sections.slice(sectionIndex + 1),
      ];

      return {
        ...prevState,
        currentPage: {
          ...prevState.currentPage,
          sections: newSections,
        },
        // Select the new section for immediate editing
        selectedSection: newSection._key,
      };
    });
  };

  const handlePreviewToggle = () => {
    setBuilderState({
      ...builderState,
      isPreviewMode: !builderState.isPreviewMode,
    });
  };

  // Function to check if there are unsaved changes
  const checkForChanges = useCallback(() => {
    if (!builderState.currentPage || !builderState.site) return false;

    const currentState = JSON.stringify({
      sections: builderState.currentPage.sections,
      title: builderState.currentPage.title,
      slug: builderState.currentPage.slug,
      description: builderState.currentPage.description,
      seoTitle: builderState.currentPage.seoTitle,
      seoDescription: builderState.currentPage.seoDescription,
      isHomePage: builderState.currentPage.isHomePage,
      siteTitle: builderState.site.title,
      primaryColor: builderState.site.primaryColor,
      secondaryColor: builderState.site.secondaryColor,
      siteHeader: builderState.site.header,
      siteFooter: builderState.site.footer,
    });

    const hasChanges = currentState !== lastSavedState;
    setHasUnsavedChanges(hasChanges);
    return hasChanges;
  }, [builderState, lastSavedState]);

  // Check for changes whenever builderState changes
  useEffect(() => {
    checkForChanges();
  }, [checkForChanges]);

  // Helper function to extract header and footer sections
  const extractHeaderFooterSections = (sections: Section[]) => {
    const header = sections.find(
      (section) =>
        section._type.includes("header") || section._type.includes("Header")
    );
    const footer = sections.find(
      (section) =>
        section._type.includes("footer") || section._type.includes("Footer")
    );
    return { header, footer };
  };

  // Helper function to sync header/footer across all pages
  const syncHeaderFooterToAllPages = async (
    siteId: string,
    header?: Section,
    footer?: Section
  ) => {
    if (!builderState.site?.pages) return;

    // Update all pages with the new header/footer
    const updatePromises = builderState.site.pages.map(async (page) => {
      const updatedSections = page.sections.map((section) => {
        // Replace existing header with new header
        if (
          header &&
          (section._type.includes("header") || section._type.includes("Header"))
        ) {
          return { ...header, _key: section._key }; // Keep the original key
        }
        // Replace existing footer with new footer
        if (
          footer &&
          (section._type.includes("footer") || section._type.includes("Footer"))
        ) {
          return { ...footer, _key: section._key }; // Keep the original key
        }
        return section;
      });

      // If no header/footer exists but we have one to add, add it
      const hasHeader = updatedSections.some(
        (s) => s._type.includes("header") || s._type.includes("Header")
      );
      const hasFooter = updatedSections.some(
        (s) => s._type.includes("footer") || s._type.includes("Footer")
      );

      if (header && !hasHeader) {
        updatedSections.unshift(header); // Add header at the beginning
      }
      if (footer && !hasFooter) {
        updatedSections.push(footer); // Add footer at the end
      }

      // Update the page if sections changed
      if (JSON.stringify(updatedSections) !== JSON.stringify(page.sections)) {
        try {
          await builderAPI.updatePage(page.id, {
            sections: updatedSections,
            title: page.title,
            slug: page.slug,
            description: page.description,
            seoTitle: page.seoTitle,
            seoDescription: page.seoDescription,
            isHomePage: page.isHomePage,
          });
        } catch (error) {
          console.error(
            `Failed to sync header/footer to page ${page.id}:`,
            error
          );
        }
      }
    });

    await Promise.all(updatePromises);
  };

  const handleSave = async () => {
    if (!builderState.currentPage || !builderState.site) {
      alert("Nothing to save");
      return;
    }

    setIsLoading(true);
    try {
      setError(null);

      // console.log("=== SAVE DEBUG INFO ===");
      // console.log("Saving page ID:", builderState.currentPage.id);
      // console.log(
      //   "Page sections count:",
      //   builderState.currentPage.sections.length
      // );
      // console.log("Page title:", builderState.currentPage.title);
      // console.log("Page slug:", builderState.currentPage.slug);
      // console.log("🔍 SAVE: Current page object:", {
      //   id: builderState.currentPage.id,
      //   title: builderState.currentPage.title,
      //   isHomePage: builderState.currentPage.isHomePage,
      //   sectionsCount: builderState.currentPage.sections.length,
      // });
      // console.log("📋 All sections being saved:");
      // builderState.currentPage.sections.forEach((section, index) => {
      //   const sectionWithTitle = section as {
      //     title?: string;
      //     headline?: string;
      //     content?: string;
      //     subheadline?: string;
      //   };
      // builderState.currentPage.sections.forEach((section, index) => {
      //   const sectionWithTitle = section as {
      //     title?: string;
      //     headline?: string;
      //     content?: string;
      //     subheadline?: string;
      //   };
      // console.log(`  Section ${index + 1}:`, {
      //   _key: section._key,
      //   _type: section._type,
      //   title:
      //     sectionWithTitle.title || sectionWithTitle.headline || "No title",
      //   hasContent: !!(
      //     sectionWithTitle.content || sectionWithTitle.subheadline
      //   ),
      // });
      // });

      // Helper functions to check section types
      const isHeaderSection = (section: Section) => {
        return (
          section._type === "header" ||
          section._type === "fashionHeader" ||
          section._type === "skincareHeader" ||
          section._type === "fitnessHeader" ||
          section._type === "performanceHeader" ||
          section._type === "taviHeader" ||
          section._type === "minimalistHeader" ||
          section._type === "drinksHeader"
        );
      };

      const isFooterSection = (section: Section) => {
        return (
          section._type === "footer" ||
          section._type === "fashionFooter" ||
          section._type === "skincareFooter" ||
          section._type === "fitnessFooter" ||
          section._type === "performanceFooter" ||
          section._type === "taviFooter" ||
          section._type === "minimalistFooter" ||
          section._type === "drinksFooter"
        );
      };

      // Update the current page
      let updatedPage;
      try {
        // For home page, handle site-level headers/footers
        let pageSections = builderState.currentPage.sections;
        let siteHeader = null;
        let siteFooter = null;

        if (builderState.currentPage.isHomePage) {
          // Extract header and footer sections
          const headerSection =
            builderState.currentPage.sections.find(isHeaderSection);
          const footerSection =
            builderState.currentPage.sections.find(isFooterSection);

          // Update site-level header/footer if they exist
          if (headerSection || footerSection) {
            siteHeader = headerSection || null;
            siteFooter = footerSection || null;
          }

          // Remove header/footer sections from page sections
          pageSections = builderState.currentPage.sections.filter(
            (section) => !isHeaderSection(section) && !isFooterSection(section)
          );
        }

        const pageUpdateData = {
          sections: pageSections,
          title: builderState.currentPage.title,
          slug:
            typeof builderState.currentPage.slug === "string"
              ? builderState.currentPage.slug
              : builderState.currentPage.slug,
          description: builderState.currentPage.description,
          seoTitle: builderState.currentPage.seoTitle,
          seoDescription: builderState.currentPage.seoDescription,
          isHomePage: builderState.currentPage.isHomePage,
        };

        // console.log("Page update data:", pageUpdateData);

        const pageResponse = await builderAPI.updatePage(
          builderState.currentPage.id,
          pageUpdateData
        );
        // console.log("✅ Page update successful:", pageResponse);
        // console.log("📄 Returned page sections:", pageResponse.sections);
        // console.log(
        //   "📄 Returned page sections length:",
        //   pageResponse.sections?.length
        // );
        updatedPage = pageResponse;

        // Update site-level header/footer if needed
        if (builderState.currentPage.isHomePage && (siteHeader || siteFooter)) {
          await builderAPI.updateSite(builderState.site.id, {
            header: siteHeader || undefined,
            footer: siteFooter || undefined,
          });
        }
      } catch (pageError) {
        console.error("❌ Page update failed:", pageError);
        throw new Error(
          `Page update failed: ${
            pageError instanceof Error ? pageError.message : "Unknown error"
          }`
        );
      }

      // Update site settings if they've changed
      let updatedSite;
      try {
        // Extract header and footer from current page sections
        const { header, footer } = extractHeaderFooterSections(
          builderState.currentPage.sections
        );

        const siteUpdateData = {
          title: builderState.site.title,
          primaryColor: builderState.site.primaryColor,
          secondaryColor: builderState.site.secondaryColor,
          header: header || builderState.site.header, // Keep existing if no header found
          footer: footer || builderState.site.footer, // Keep existing if no footer found
        };

        // console.log("Site update data:", siteUpdateData);

        const siteResponse = await builderAPI.updateSite(
          builderState.site.id,
          siteUpdateData
        );
        // console.log("✅ Site update successful:", siteResponse);
        updatedSite = siteResponse;

        // Sync header/footer to all pages if they were updated
        if (header || footer) {
          // console.log("🔄 Syncing header/footer to all pages...");
          await syncHeaderFooterToAllPages(
            builderState.site.id,
            header,
            footer
          );
        }
      } catch (siteError) {
        console.error("❌ Site update failed:", siteError);
        throw new Error(
          `Site update failed: ${
            siteError instanceof Error ? siteError.message : "Unknown error"
          }`
        );
      }

      // Update the local state with the API response data
      // console.log("🔄 Updating state with API responses...");
      // console.log("Updated site from API:", updatedSite);
      // console.log("Updated page from API:", updatedPage);

      setBuilderState((prevState) => {
        // Merge the updated page into the pages array
        let updatedPages = prevState.site?.pages || [];
        if (updatedPage) {
          const pageIndex = updatedPages.findIndex(
            (p) => p.id === updatedPage.id
          );
          if (pageIndex !== -1) {
            updatedPages = [
              ...updatedPages.slice(0, pageIndex),
              updatedPage,
              ...updatedPages.slice(pageIndex + 1),
            ];
          } else {
            updatedPages = [...updatedPages, updatedPage];
          }
        }

        return {
          ...prevState,
          site: updatedSite
            ? { ...updatedSite, pages: updatedPages }
            : prevState.site
            ? { ...prevState.site, pages: updatedPages }
            : prevState.site,
          currentPage: updatedPage || prevState.currentPage,
        };
      });

      // Show success feedback
      toast.success("Site saved successfully!", {
        description: "All changes have been saved to the cloud.",
        duration: 3000,
      });

      // Update last saved state
      const newSavedState = JSON.stringify({
        sections: updatedPage?.sections || builderState.currentPage?.sections,
        title: updatedPage?.title || builderState.currentPage?.title,
        slug: updatedPage?.slug || builderState.currentPage?.slug,
        description:
          updatedPage?.description || builderState.currentPage?.description,
        seoTitle: updatedPage?.seoTitle || builderState.currentPage?.seoTitle,
        seoDescription:
          updatedPage?.seoDescription ||
          builderState.currentPage?.seoDescription,
        isHomePage:
          updatedPage?.isHomePage || builderState.currentPage?.isHomePage,
        siteTitle: updatedSite?.title || builderState.site?.title,
        primaryColor:
          updatedSite?.primaryColor || builderState.site?.primaryColor,
        secondaryColor:
          updatedSite?.secondaryColor || builderState.site?.secondaryColor,
        siteHeader: updatedSite?.header || builderState.site?.header,
        siteFooter: updatedSite?.footer || builderState.site?.footer,
      });
      setLastSavedState(newSavedState);
      setHasUnsavedChanges(false);

      // After successful save
      localStorage.removeItem(`builderDraft_${builderState.site.id}`);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Unknown error occurred";
      setError(`Failed to save site: ${errorMessage}`);
      console.error("Save failed:", err);
      toast.error("Failed to save site", {
        description: errorMessage,
        duration: 5000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageSelect = (pageId: string) => {
    if (!builderState.site) return;
    const page = builderState.site.pages?.find((p) => p.id === pageId);
    if (page) {
      setBuilderState({
        ...builderState,
        currentPage: page,
        selectedSection: null,
      });
      // Update the URL with the new pageId (replace, not push, to avoid history spam)
      const url = new URL(window.location.href);
      url.searchParams.set("pageId", pageId);
      router.replace(url.pathname + url.search);
    }
  };

  const handleCreatePage = async () => {
    if (!builderState.site) return;

    const title = prompt("Enter page title")?.trim();
    if (!title) return;

    // Derive slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    const newPageData = {
      title,
      slug,
      description: "",
      sections: [],
      isHomePage: false,
      seoTitle: title,
      seoDescription: "",
    };

    try {
      setIsLoading(true);
      const newPage = await builderAPI.createPage(
        builderState.site.id,
        newPageData
      );
      // Append to site pages and set as currentPage
      setBuilderState((prev) => ({
        ...prev,
        site: prev.site
          ? { ...prev.site, pages: [...(prev.site.pages || []), newPage] }
          : prev.site,
        currentPage: newPage,
        selectedSection: null,
      }));
    } catch (err) {
      console.error("Create page error:", err);
      toast.error("Failed to create page", {
        description: "Please try again or check your connection.",
        duration: 4000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  if (isLoading && !builderState.site) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your site...</p>
        </div>
      </div>
    );
  }

  if (error && !builderState.site) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Button variant="outline" onClick={() => router.push("/dashboard")}>
            ← Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-1">
        <Tooltip.Provider delayDuration={100}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push(`/dashboard/sites/${siteId}`)}
                className="flex items-center group"
              >
                <ArrowLeft className="w-4 h-4 mr-1 text-gray-500 group-hover:text-gray-700 transition-colors" />
                <span className="text-lg font-bold text-gray-900 group-hover:underline">
                  {builderState.site?.title || "Website Builder"}
                </span>
              </button>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Globe className="w-4 h-4" />
                {builderState.site?.isPublished ? (
                  <a
                    href={`https://${builderState.site?.subdomain}.auren.co`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline text-blue-600"
                  >
                    {builderState.site?.subdomain}.auren.co
                  </a>
                ) : (
                  <span>{builderState.site?.subdomain}.auren.co</span>
                )}
              </div>
            </div>

            {error && <div className="text-red-600 text-sm">{error}</div>}

            <div className="flex items-center space-x-3">
              {/* Manage Products Button */}
              <Tooltip.Root>
                <Tooltip.Trigger asChild>
                  <Button
                    variant="outline"
                    className="flex items-center gap-2 p-2"
                    aria-label="Manage Products"
                    onClick={() =>
                      router.push(`/dashboard/sites/${siteId}/products`)
                    }
                  >
                    <Package className="w-4 h-4" />
                  </Button>
                </Tooltip.Trigger>
                <Tooltip.Content
                  side="bottom"
                  className="z-[9999] bg-white text-black rounded shadow-lg px-3 py-2 text-sm font-medium"
                >
                  Manage Products
                </Tooltip.Content>
              </Tooltip.Root>

              {/* Manual/AI Toggle Button Group - icon only with tooltips */}
              <div className="flex items-center gap-2">
                <Tooltip.Root>
                  <Tooltip.Trigger asChild>
                    <button
                      className={`p-2 rounded-l-md font-medium border transition-colors duration-150 ${
                        sidebarMode === "manual"
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                      }`}
                      onClick={() => setSidebarMode("manual")}
                      aria-label="Manual Edit Mode"
                    >
                      <Settings className="w-4 h-4" />
                    </button>
                  </Tooltip.Trigger>
                  <Tooltip.Content
                    side="bottom"
                    className="z-[9999] bg-white text-black rounded shadow-lg px-3 py-2 text-sm font-medium"
                  >
                    Manual Edit Mode
                  </Tooltip.Content>
                </Tooltip.Root>
                <Tooltip.Root>
                  <Tooltip.Trigger asChild>
                    <button
                      className={`p-2 rounded-r-md font-medium border transition-colors duration-150 ${
                        sidebarMode === "ai"
                          ? "bg-gray-900 text-white border-gray-900"
                          : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                      }`}
                      onClick={() => setSidebarMode("ai")}
                      aria-label="AI Edit Mode"
                    >
                      <Bot className="w-4 h-4" />
                    </button>
                  </Tooltip.Trigger>
                  <Tooltip.Content
                    side="bottom"
                    className="z-[9999] bg-white text-black rounded shadow-lg px-3 py-2 text-sm font-medium"
                  >
                    AI Edit Mode
                  </Tooltip.Content>
                </Tooltip.Root>
              </div>
              {/* Preview Button - icon only with tooltip */}
              <Tooltip.Root>
                <Tooltip.Trigger asChild>
                  <Button
                    variant="outline"
                    onClick={handlePreviewToggle}
                    className="flex items-center gap-2 p-2"
                    aria-label={
                      builderState.isPreviewMode
                        ? "Switch to Edit Mode"
                        : "Preview"
                    }
                  >
                    {builderState.isPreviewMode ? (
                      <Edit3 className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </Button>
                </Tooltip.Trigger>
                <Tooltip.Content
                  side="bottom"
                  className="z-[9999] bg-white text-black rounded shadow-lg px-3 py-2 text-sm font-medium"
                >
                  {builderState.isPreviewMode
                    ? "Switch to Edit Mode"
                    : "Preview"}
                </Tooltip.Content>
              </Tooltip.Root>
              {/* Save Button - icon only with tooltip */}
              <Tooltip.Root>
                <Tooltip.Trigger asChild>
                  <Button
                    onClick={handleSave}
                    disabled={isLoading}
                    className={`flex items-center gap-2 p-2 ${
                      hasUnsavedChanges
                        ? "bg-yellow-600 hover:bg-yellow-700 text-white"
                        : ""
                    }`}
                    aria-label="Save"
                  >
                    <Save className="w-4 h-4" />
                    {hasUnsavedChanges && (
                      <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                    )}
                  </Button>
                </Tooltip.Trigger>
                <Tooltip.Content
                  side="bottom"
                  className="z-[9999] bg-white text-black rounded shadow-lg px-3 py-2 text-sm font-medium"
                >
                  {hasUnsavedChanges ? "Save changes" : "Save"}
                </Tooltip.Content>
              </Tooltip.Root>
            </div>
          </div>
        </Tooltip.Provider>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <PanelGroup direction="horizontal" className="w-full h-full">
          {/* Sidebar Panel */}
          {!builderState.isPreviewMode && (
            <Panel
              defaultSize={26}
              minSize={16}
              maxSize={45}
              className="h-full"
            >
              <aside className="h-full bg-white border-r border-gray-200 flex flex-col overflow-hidden">
                {sidebarMode === "manual" ? (
                  <ManualSidebar
                    builderState={builderState as BuilderState}
                    setBuilderState={
                      setBuilderState as React.Dispatch<
                        React.SetStateAction<BuilderState>
                      >
                    }
                    availableSections={availableSections}
                    handleCreatePage={handleCreatePage}
                    handlePageSelect={handlePageSelect}
                    handleAddSection={handleAddSection}
                    handleSectionSelect={handleSectionSelect}
                    handleDeleteSection={handleDeleteSection}
                    handleDuplicateSection={handleDuplicateSection}
                    handleDragEnd={handleDragEnd}
                    sensors={sensors}
                    hasUnsavedChanges={hasUnsavedChanges}
                    onSave={handleSave}
                    isLoading={isLoading}
                  />
                ) : (
                  <AISidebar
                    siteId={siteId}
                    pages={builderState.site?.pages || []}
                    currentPage={builderState.currentPage}
                    onSiteUpdate={async () => {
                      // console.log(
                      //   "🔄 AI triggered site update - reloading data..."
                      // );
                      const siteData = await loadSiteData();
                      if (siteData) {
                        // console.log(
                        //   "🔄 Site data reloaded, updating builder state..."
                        // );
                        setBuilderState((prev) => ({
                          ...prev,
                          site: siteData,
                          currentPage:
                            siteData.pages?.find(
                              (p) => p.id === prev.currentPage?.id
                            ) ||
                            siteData.pages?.find((p) => p.isHomePage) ||
                            siteData.pages?.[0] ||
                            null,
                        }));
                        // console.log("🔄 Builder state updated!");
                      }
                    }}
                    onPageSelect={handlePageSelect}
                  />
                )}
              </aside>
            </Panel>
          )}
          {/* Resize Handle */}
          {!builderState.isPreviewMode && (
            <PanelResizeHandle className="w-1 bg-gray-200 hover:bg-blue-400 transition-colors cursor-col-resize" />
          )}
          {/* Main Canvas Panel */}
          <Panel minSize={40} defaultSize={78} className="h-full">
            <main className="flex-1 overflow-auto bg-gray-100 h-full">
              <div className="w-full h-full">
                <div className="bg-white min-h-full shadow-lg">
                  {builderState.site && (
                    <SiteLayout site={builderState.site as any}>
                      <div className="w-full">
                        {builderState.currentPage?.sections
                          .filter(
                            (section) =>
                              // Filter out header and footer sections since they're now handled by SiteLayout
                              !section._type.includes("header") &&
                              !section._type.includes("Header") &&
                              !section._type.includes("footer") &&
                              !section._type.includes("Footer")
                          )
                          .map((section, index) => (
                            <SectionComponent
                              key={`${section._key}_${index}`} // Use index as fallback for uniqueness
                              section={section}
                              isPreview={builderState.isPreviewMode}
                              primaryColor={builderState.site?.primaryColor}
                              secondaryColor={builderState.site?.secondaryColor}
                              isSelected={
                                builderState.selectedSection === section._key
                              }
                              onSelect={handleSectionSelect}
                              siteId={builderState.site?.id}
                            />
                          ))}

                        {/* Empty state */}
                        {(!builderState.currentPage?.sections ||
                          builderState.currentPage.sections.length === 0) && (
                          <div className="flex items-center justify-center h-screen">
                            <div className="text-center">
                              <div className="text-6xl mb-4">🎨</div>
                              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                                Start Building Your Site
                              </h2>
                              <p className="text-gray-600 mb-6">
                                Add sections from the sidebar to get started
                              </p>
                              <Button
                                onClick={() => handleAddSection("hero")}
                                className="flex items-center gap-2"
                              >
                                <Plus className="w-4 h-4" />
                                Add Hero Section
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </SiteLayout>
                  )}
                </div>
              </div>
            </main>
          </Panel>
        </PanelGroup>
      </div>
    </div>
  );
}
