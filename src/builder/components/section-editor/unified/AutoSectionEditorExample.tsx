import React from "react";
import { AutoSectionEditor } from "./AutoSectionEditor";

// Example section types
interface DrinksHeaderSection {
  _type: "drinksHeader";
  _key: string;
  title: string;
  showTitle: boolean;
  description: string;
  showDescription: boolean;
  logo: {
    text: string;
    image: string;
  };
  navigationLinks: Array<{ name: string; href: string }>;
  ctaText: string;
  ctaLink: string;
  showCtaButton: boolean;
  backgroundColor: string;
  textColor: string;
  logoColor: string;
  linkColor: string;
  linkHoverColor: string;
  ctaBackgroundColor: string;
  ctaTextColor: string;
}

interface DrinksFooterSection {
  _type: "drinksFooter";
  _key: string;
  logo: {
    text: string;
    image: string;
  };
  showLogoText: boolean;
  description: string;
  showDescription: boolean;
  socialLinks: Array<{ name: string; href: string; icon: string }>;
  showSocialLinks: boolean;
  legalLinks: Array<{ name: string; href: string }>;
  showLegalLinks: boolean;
  copyright: string;
  showCopyright: boolean;
  backgroundColor: string;
  textColor: string;
  logoColor: string;
  descriptionColor: string;
  headingColor: string;
  linkColor: string;
  linkHoverColor: string;
  socialIconColor: string;
  socialIconHoverColor: string;
  borderColor: string;
}

interface DrinksProductGridSection {
  _type: "drinksProductGrid";
  _key: string;
  title: string;
  showTitle: boolean;
  description: string;
  showDescription: boolean;
  gridCols: number;
  maxProducts: number;
  viewAllText: string;
  viewAllLink: string;
  showViewAllButton: boolean;
  emptyStateMessage: string;
  selectedProducts: string[];
}

// Example 1: Drinks Header Section Editor
export function DrinksHeaderSectionEditor() {
  const [section, setSection] = React.useState<DrinksHeaderSection>({
    _type: "drinksHeader",
    _key: "header-1",
    title: "Premium Drinks",
    showTitle: true,
    description: "Craft beverages for the modern lifestyle",
    showDescription: true,
    logo: {
      text: "DRINKS",
      image: "",
    },
    navigationLinks: [
      { name: "Home", href: "/" },
      { name: "Shop", href: "/shop" },
      { name: "About", href: "/about" },
    ],
    ctaText: "Shop Now",
    ctaLink: "/shop",
    showCtaButton: true,
    backgroundColor: "#1E3A8A",
    textColor: "#FFFFFF",
    logoColor: "#FBBF24",
    linkColor: "#E2E8F0",
    linkHoverColor: "#FBBF24",
    ctaBackgroundColor: "#FBBF24",
    ctaTextColor: "#1E3A8A",
  });

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">
        Drinks Header Section Editor
      </h2>
      <AutoSectionEditor
        section={section}
        onUpdate={setSection}
        excludeFields={["_type", "_key"]} // Exclude internal fields
      />
    </div>
  );
}

// Example 2: Drinks Footer Section Editor
export function DrinksFooterSectionEditor() {
  const [section, setSection] = React.useState<DrinksFooterSection>({
    _type: "drinksFooter",
    _key: "footer-1",
    logo: {
      text: "DRINKS",
      image: "",
    },
    showLogoText: true,
    description:
      "Premium vodka soda crafted for those who live life at full speed.",
    showDescription: true,
    socialLinks: [
      { name: "Instagram", href: "#", icon: "instagram" },
      { name: "Twitter", href: "#", icon: "twitter" },
    ],
    showSocialLinks: true,
    legalLinks: [
      { name: "Privacy Policy", href: "/privacy" },
      { name: "Terms of Service", href: "/terms" },
    ],
    showLegalLinks: true,
    copyright: "© 2024 Drinks Co. All rights reserved.",
    showCopyright: true,
    backgroundColor: "#1E3A8A",
    textColor: "#FFFFFF",
    logoColor: "#FBBF24",
    descriptionColor: "#E2E8F0",
    headingColor: "#FFFFFF",
    linkColor: "#E2E8F0",
    linkHoverColor: "#FBBF24",
    socialIconColor: "#E2E8F0",
    socialIconHoverColor: "#FBBF24",
    borderColor: "#1E40AF",
  });

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">
        Drinks Footer Section Editor
      </h2>
      <AutoSectionEditor
        section={section}
        onUpdate={setSection}
        excludeFields={["_type", "_key"]}
      />
    </div>
  );
}

// Example 3: Drinks Product Grid Section Editor
export function DrinksProductGridSectionEditor() {
  const [section, setSection] = React.useState<DrinksProductGridSection>({
    _type: "drinksProductGrid",
    _key: "product-grid-1",
    title: "OUR FLAVORS",
    showTitle: true,
    description: "Discover our premium collection of refreshing beverages",
    showDescription: true,
    gridCols: 3,
    maxProducts: 6,
    viewAllText: "VIEW ALL FLAVORS",
    viewAllLink: "/shop",
    showViewAllButton: true,
    emptyStateMessage: "No flavors available yet.",
    selectedProducts: [],
  });

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">
        Drinks Product Grid Section Editor
      </h2>
      <AutoSectionEditor
        section={section}
        onUpdate={setSection}
        excludeFields={["_type", "_key"]}
        siteId="example-site-id" // Required for product selector
      />
    </div>
  );
}

// Example 4: Custom section with custom mappings
interface CustomSection {
  _type: "customSection";
  _key: string;
  title: string;
  showTitle: boolean;
  description: string;
  showDescription: boolean;
  customField: string;
  specialNumber: number;
  backgroundColor: string;
  textColor: string;
}

export function CustomSectionEditor() {
  const [section, setSection] = React.useState<CustomSection>({
    _type: "customSection",
    _key: "custom-1",
    title: "Custom Section",
    showTitle: true,
    description: "This is a custom section",
    showDescription: true,
    customField: "special value",
    specialNumber: 42,
    backgroundColor: "#ffffff",
    textColor: "#000000",
  });

  // Custom mappings for fields that don't follow the standard patterns
  const customMappings = {
    customField: {
      type: "text" as const,
      label: "Special Custom Field",
      placeholder: "Enter special value...",
      className: "border-l-4 border-blue-500 pl-4",
    },
    specialNumber: {
      type: "number" as const,
      label: "Special Number",
      min: 1,
      max: 100,
      step: 1,
    },
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Custom Section Editor</h2>
      <AutoSectionEditor
        section={section}
        onUpdate={setSection}
        excludeFields={["_type", "_key"]}
        customMappings={customMappings}
      />
    </div>
  );
}

// Example 5: Comparison with original approach
export function ComparisonExample() {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-semibold mb-4">
          Original Approach (588 lines)
        </h3>
        <pre className="bg-gray-100 p-4 rounded text-sm overflow-x-auto">
          {`export default function DrinksFooterSectionEditor({ section, onUpdate }) {
  const [localSection, setLocalSection] = useState(section);
  
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">Logo Text</label>
          <label className="flex items-center">
            <input type="checkbox" checked={localSection.showLogoText !== false} onChange={...} />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
        <input type="text" value={localSection.logo?.text || ""} onChange={...} />
      </div>
      {/* ... 500+ more lines of similar code */}
    </div>
  );
}`}
        </pre>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">
          Auto Section Editor (3 lines)
        </h3>
        <pre className="bg-green-100 p-4 rounded text-sm overflow-x-auto">
          {`export default function DrinksFooterSectionEditor({ section, onUpdate }) {
  return (
    <AutoSectionEditor section={section} onUpdate={onUpdate} excludeFields={["_type", "_key"]} />
  );
}`}
        </pre>
      </div>

      <div className="bg-blue-50 p-4 rounded">
        <h4 className="font-semibold mb-2">Benefits of Auto Section Editor:</h4>
        <ul className="list-disc list-inside space-y-1 text-sm">
          <li>
            <strong>99.5% reduction in code</strong> - from 588 lines to 3 lines
          </li>
          <li>
            <strong>Zero configuration needed</strong> for standard fields
          </li>
          <li>
            <strong>Automatic field detection</strong> based on property names
          </li>
          <li>
            <strong>Works with any section type</strong> without modification
          </li>
          <li>
            <strong>Custom mappings</strong> for special cases
          </li>
          <li>
            <strong>Automatic color grouping</strong> into color grids
          </li>
          <li>
            <strong>Nested property support</strong> (e.g., logo.text,
            logo.image)
          </li>
        </ul>
      </div>
    </div>
  );
}
