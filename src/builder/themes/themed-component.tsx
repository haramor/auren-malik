// "use client";

// import React from "react";
// import { ThemeId, getTheme } from "./types";
// import { ProductGridSection } from "@/types/builder";

// // Import default components
// import DefaultEcommerceHero from "@/builder/components/ecommerce-hero";
// import DefaultProductGrid from "@/builder/components/product-grid";

// // Import skincare theme components
// import SkincareHeader from "@/builder/components/themes/skincare/header";
// import SkincareEcommerceHero from "@/builder/components/themes/skincare/ecommerce-hero";
// import SkincareProductGrid from "@/builder/components/themes/skincare/product-grid";
// import SkincareFooter from "@/builder/components/themes/skincare/footer";

// // Import fashion theme components
// import FashionHeader from "@/builder/components/themes/fashion/header";
// import FashionEcommerceHero from "@/builder/components/themes/fashion/ecommerce-hero";
// import FashionFooter from "@/builder/components/themes/fashion/footer";
// import FashionProductGrid from "@/builder/components/themes/fashion/product-grid";

// interface ThemedComponentProps {
//   themeId?: ThemeId;
//   componentType: "header" | "ecommerce-hero" | "product-grid" | "footer";
//   title?: string;
//   products?: any[];
//   [key: string]: any;
// }

// export function ThemedComponent({
//   themeId = "default",
//   componentType,
//   title = "Welcome",
//   products: allProducts = [],
//   ...props
// }: ThemedComponentProps) {
//   const theme = getTheme(themeId);
//   const section = props.section as ProductGridSection;

//   let finalProducts = allProducts;
//   if (
//     componentType === "product-grid" &&
//     section?.selectedProducts &&
//     section.selectedProducts.length > 0
//   ) {
//     const selectedIds = new Set(section.selectedProducts);
//     finalProducts = allProducts.filter((p: any) => selectedIds.has(p._id));
//   }

//   if (process.env.NODE_ENV === "development") {
//     console.log("🎨 ThemedComponent rendering:", {
//       themeId,
//       componentType,
//       productCount: finalProducts.length,
//     });
//   }

//   switch (themeId) {
//     case "skincare":
//       switch (componentType) {
//         case "header":
//           return <SkincareHeader {...props} />;
//         case "ecommerce-hero":
//           return <SkincareEcommerceHero title={title} {...props} />;
//         case "product-grid":
//           return <SkincareProductGrid products={finalProducts} {...props} />;
//         case "footer":
//           return <SkincareFooter {...props} />;
//         default:
//           return null;
//       }

//     case "fashion":
//       switch (componentType) {
//         case "header":
//           return <FashionHeader {...props} />;
//         case "ecommerce-hero":
//           return <FashionEcommerceHero title={title} {...props} />;
//         case "product-grid":
//           return <FashionProductGrid products={finalProducts} {...props} />;
//         case "footer":
//           return <FashionFooter {...props} />;
//         default:
//           return null;
//       }

//     // The fitness theme has been removed, so it falls back to default.
//     // Add other themes here as needed
//     case "tech":
//     case "artisan":
//     case "wellness":
//     default:
//       switch (componentType) {
//         case "header":
//           // Using Skincare as a default for header/footer for now
//           return <SkincareHeader {...props} />;
//         case "ecommerce-hero":
//           return <DefaultEcommerceHero title={title} {...props} />;
//         case "product-grid":
//           return <DefaultProductGrid products={finalProducts} {...props} />;
//         case "footer":
//           return <SkincareFooter {...props} />;
//         default:
//           return null;
//       }
//   }
// }
