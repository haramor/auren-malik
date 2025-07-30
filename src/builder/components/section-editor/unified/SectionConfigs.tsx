import { SectionConfig, createFieldConfig } from "./UnifiedSectionEditor";

// Footer section configuration
export const footerSectionConfig: SectionConfig = {
  fields: [
    createFieldConfig.logo(),
    createFieldConfig.logoImage(),
    createFieldConfig.description(true, 3),
    createFieldConfig.socialLinks(),
    createFieldConfig.companyLinks(),
    createFieldConfig.supportLinks(),
    createFieldConfig.legalLinks(),
    createFieldConfig.copyright(),
    createFieldConfig.footerColors(),
  ],
  defaultValues: {
    showLogoText: true,
    showDescription: true,
    showSocialLinks: true,
    showLegalLinks: true,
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
  },
};

// Product grid section configuration
export const productGridSectionConfig: SectionConfig = {
  fields: [
    createFieldConfig.title(),
    createFieldConfig.description(),
    createFieldConfig.gridCols(),
    createFieldConfig.maxProducts(),
    createFieldConfig.viewAllButton(),
    createFieldConfig.viewAllLink(),
    {
      type: "text",
      key: "emptyStateMessage",
      label: "Empty State Message",
      placeholder: "No products available",
    },
    createFieldConfig.productSelector(),
  ],
  defaultValues: {
    showTitle: true,
    showDescription: true,
    showViewAllButton: true,
    gridCols: 3,
    maxProducts: 6,
    emptyStateMessage: "No products available yet.",
  },
};

// Header section configuration
export const headerSectionConfig: SectionConfig = {
  fields: [
    createFieldConfig.logo(),
    createFieldConfig.logoImage(),
    {
      type: "linkArray",
      key: "navigationLinks",
      label: "Navigation Links",
    },
    {
      type: "text",
      key: "ctaText",
      label: "CTA Button Text",
      placeholder: "Shop Now",
      showToggle: true,
      toggleKey: "showCtaButton",
    },
    {
      type: "text",
      key: "ctaLink",
      label: "CTA Button Link",
      placeholder: "/shop",
    },
    {
      type: "colorGrid",
      key: "colors",
      label: "Color Customization",
      colors: [
        {
          key: "backgroundColor",
          label: "Background Color",
          defaultValue: "#FFFFFF",
        },
        { key: "textColor", label: "Text Color", defaultValue: "#000000" },
        { key: "logoColor", label: "Logo Color", defaultValue: "#000000" },
        { key: "linkColor", label: "Link Color", defaultValue: "#6B7280" },
        {
          key: "linkHoverColor",
          label: "Link Hover Color",
          defaultValue: "#000000",
        },
        {
          key: "ctaBackgroundColor",
          label: "CTA Background Color",
          defaultValue: "#000000",
        },
        {
          key: "ctaTextColor",
          label: "CTA Text Color",
          defaultValue: "#FFFFFF",
        },
      ],
    },
  ],
  defaultValues: {
    showLogoText: true,
    showCtaButton: true,
    backgroundColor: "#FFFFFF",
    textColor: "#000000",
    logoColor: "#000000",
    linkColor: "#6B7280",
    linkHoverColor: "#000000",
    ctaBackgroundColor: "#000000",
    ctaTextColor: "#FFFFFF",
  },
};

// Hero section configuration
export const heroSectionConfig: SectionConfig = {
  fields: [
    createFieldConfig.title(),
    createFieldConfig.description(),
    {
      type: "image",
      key: "backgroundImage",
      label: "Background Image",
      heightClass: "h-96",
      maxSizeMB: 10,
    },
    {
      type: "text",
      key: "primaryButtonText",
      label: "Primary Button Text",
      placeholder: "Shop Now",
      showToggle: true,
      toggleKey: "showPrimaryButton",
    },
    {
      type: "text",
      key: "primaryButtonLink",
      label: "Primary Button Link",
      placeholder: "/shop",
    },
    {
      type: "text",
      key: "secondaryButtonText",
      label: "Secondary Button Text",
      placeholder: "Learn More",
      showToggle: true,
      toggleKey: "showSecondaryButton",
    },
    {
      type: "text",
      key: "secondaryButtonLink",
      label: "Secondary Button Link",
      placeholder: "/about",
    },
    {
      type: "colorGrid",
      key: "colors",
      label: "Color Customization",
      colors: [
        {
          key: "backgroundColor",
          label: "Background Color",
          defaultValue: "#F8FAFC",
        },
        { key: "textColor", label: "Text Color", defaultValue: "#1E293B" },
        { key: "titleColor", label: "Title Color", defaultValue: "#0F172A" },
        {
          key: "descriptionColor",
          label: "Description Color",
          defaultValue: "#64748B",
        },
        {
          key: "primaryButtonBackgroundColor",
          label: "Primary Button Background",
          defaultValue: "#000000",
        },
        {
          key: "primaryButtonTextColor",
          label: "Primary Button Text",
          defaultValue: "#FFFFFF",
        },
        {
          key: "secondaryButtonBackgroundColor",
          label: "Secondary Button Background",
          defaultValue: "transparent",
        },
        {
          key: "secondaryButtonTextColor",
          label: "Secondary Button Text",
          defaultValue: "#000000",
        },
        {
          key: "secondaryButtonBorderColor",
          label: "Secondary Button Border",
          defaultValue: "#000000",
        },
      ],
    },
  ],
  defaultValues: {
    showTitle: true,
    showDescription: true,
    showPrimaryButton: true,
    showSecondaryButton: false,
    backgroundColor: "#F8FAFC",
    textColor: "#1E293B",
    titleColor: "#0F172A",
    descriptionColor: "#64748B",
    primaryButtonBackgroundColor: "#000000",
    primaryButtonTextColor: "#FFFFFF",
    secondaryButtonBackgroundColor: "transparent",
    secondaryButtonTextColor: "#000000",
    secondaryButtonBorderColor: "#000000",
  },
};

// Category grid section configuration
export const categoryGridSectionConfig: SectionConfig = {
  fields: [
    createFieldConfig.title(),
    createFieldConfig.description(),
    createFieldConfig.gridCols(),
    {
      type: "number",
      key: "maxCategories",
      label: "Maximum Categories",
      min: 1,
      max: 20,
    },
    createFieldConfig.viewAllButton(),
    createFieldConfig.viewAllLink(),
    {
      type: "text",
      key: "emptyStateMessage",
      label: "Empty State Message",
      placeholder: "No categories available",
    },
  ],
  defaultValues: {
    showTitle: true,
    showDescription: true,
    showViewAllButton: true,
    gridCols: 3,
    maxCategories: 6,
    emptyStateMessage: "No categories available yet.",
  },
};

// Configuration map for easy access
export const sectionConfigs: Record<string, SectionConfig> = {
  footer: footerSectionConfig,
  productGrid: productGridSectionConfig,
  header: headerSectionConfig,
  hero: heroSectionConfig,
  categoryGrid: categoryGridSectionConfig,
};

// Helper function to get config by section type
export function getSectionConfig(sectionType: string): SectionConfig | null {
  return sectionConfigs[sectionType] || null;
}

// Helper function to create custom config
export function createCustomSectionConfig(fields: any[]): SectionConfig {
  return {
    fields,
    defaultValues: {},
  };
}
