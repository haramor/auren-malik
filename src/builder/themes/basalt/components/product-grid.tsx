import BasaltProductCard from "./product-card";
import { BasaltProductGridProps, Product } from "../types";

const BasaltProductGrid = ({
  products = [],
  selectedCategory,
  gridCols = 3,
  isPreview = false,
  className = "",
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
      ? products.filter((product) => product.category === selectedCategory)
      : products;

  return (
    <div className={`grid ${getGridColsClass(gridCols)} gap-8 ${className}`}>
      {filteredProducts.map((product) => (
        <BasaltProductCard
          key={product.id}
          id={product.id}
          name={product.name}
          price={product.price}
          image={product.image}
          isPreview={isPreview}
        />
      ))}
    </div>
  );
};

export default BasaltProductGrid;
