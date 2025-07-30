import { DrinksFooterSection } from "@/types/builder";
import { UnifiedSectionEditor } from "./UnifiedSectionEditor";
import { footerSectionConfig } from "./SectionConfigs";

interface UnifiedDrinksFooterSectionEditorProps {
  section: DrinksFooterSection;
  onUpdate: (section: DrinksFooterSection) => void;
}

export default function UnifiedDrinksFooterSectionEditor({
  section,
  onUpdate,
}: UnifiedDrinksFooterSectionEditorProps) {
  return (
    <UnifiedSectionEditor
      section={section}
      config={footerSectionConfig}
      onUpdate={onUpdate}
    />
  );
}
