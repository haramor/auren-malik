import BasaltProductCard from "./product-card";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";
import { BasaltProductGridProps } from "../types";

// Editor configuration - includes properties this component actually supports and uses
export const BASALT_PRODUCT_GRID_EDITOR_CONFIG: EditorField[] = [
  // Product selection
  { type: 'productSelector', key: 'selectedProducts', label: 'Select Products to Display' },
  { type: 'select', key: 'maxProducts', label: 'Maximum Products to Show', options: [
    { value: 3, label: '3 Products' },
    { value: 6, label: '6 Products' },
    { value: 9, label: '9 Products' },
    { value: 12, label: '12 Products' }
  ]},
  
  // Layout
  { type: 'select', key: 'gridCols', label: 'Grid Columns', options: [
    { value: 1, label: '1 Column' },
    { value: 2, label: '2 Columns' },
    { value: 3, label: '3 Columns' },
    { value: 4, label: '4 Columns' },
    { value: 5, label: '5 Columns' },
    { value: 6, label: '6 Columns' }
  ]},
  
  // Category filtering
  { type: 'text', key: 'selectedCategory', label: 'Filter by Category', placeholder: 'all' },
  
  // Note: Uses minimal styling - no color customization available
];

const BasaltProductGrid = ({
  products = [],
  selectedCategory,
  gridCols = 3,
  isPreview = false,
  className = "",
  getProductId,
  getProductPrice,
  getProductName,
  getProductImage,
}: BasaltProductGridProps) => {
  const getGridColsClass = (cols: number) => {
    switch (cols) {
      case 1:
        return "grid-cols-1";
      case 2:
        return "grid-cols-1 md:grid-cols-2";
      case 3:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
      case 4:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-4";
      case 5:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-5";
      case 6:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-6";
      default:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
    }
  };

  const filteredProducts =
    selectedCategory && selectedCategory !== "all"
      ? products.filter((product) => {
          const category = "category" in product ? product.category : undefined;
          return category === selectedCategory;
        })
      : products;

  return (
    <div className={`grid ${getGridColsClass(gridCols)} gap-8 ${className}`}>
      {filteredProducts.map((product) => (
        <BasaltProductCard
          key={getProductId(product)}
          id={getProductId(product)}
          name={getProductName(product)}
          price={getProductPrice(product)}
          image={getProductImage(product)}
          isPreview={isPreview}
        />
      ))}
    </div>
  );
};

export default BasaltProductGrid;
