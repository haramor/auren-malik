import { DrinksProductGridSection } from "@/types/builder";
import { UnifiedSectionEditor } from "./UnifiedSectionEditor";
import { productGridSectionConfig } from "./SectionConfigs";

interface UnifiedProductGridSectionEditorProps {
  section: DrinksProductGridSection;
  onUpdate: (section: DrinksProductGridSection) => void;
  siteId?: string;
}

export default function UnifiedProductGridSectionEditor({
  section,
  onUpdate,
  siteId,
}: UnifiedProductGridSectionEditorProps) {
  return (
    <UnifiedSectionEditor
      section={section}
      config={productGridSectionConfig}
      onUpdate={onUpdate}
      siteId={siteId}
    />
  );
}
