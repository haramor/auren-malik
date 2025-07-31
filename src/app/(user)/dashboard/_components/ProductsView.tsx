"use client";

import { useState, useEffect, useCallback } from "react";
import { Site, builderAPI, Product } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import ProductFilters from "./ProductFilters";
import ProductGrid from "./ProductGrid";
import CreateProductDialog from "./CreateProductDialog";

interface ProductsViewProps {
  user: {
    name?: string | null;
    id?: string;
  } | null;
  sites: Site[];
}

export default function ProductsView({ user, sites }: ProductsViewProps) {
  // Products state
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [operationLoading, setOperationLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSite, setSelectedSite] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [error, setError] = useState<string | null>(null);

  // Create product modal state
  const [showCreateProductForm, setShowCreateProductForm] = useState(false);

  const loadProducts = useCallback(async () => {
    try {
      setProductsLoading(true);
      setError(null);
      const productsData = await builderAPI.getProducts();
      setProducts(productsData);
    } catch (err: unknown) {
      setError("Failed to load products");
      console.error("Error loading products:", err);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  const handleDeleteProduct = async (
    productId: string,
    productName: string
  ) => {
    if (
      window.confirm(
        `Are you sure you want to delete "${productName}"? This action cannot be undone.`
      )
    ) {
      try {
        setOperationLoading(true);
        await builderAPI.deleteProduct(productId);
        await loadProducts();
      } catch (err: unknown) {
        setError("Failed to delete product");
        console.error("Error deleting product:", err);
      } finally {
        setOperationLoading(false);
      }
    }
  };

  const handleToggleFeatured = async (
    productId: string,
    currentFeatured: boolean
  ) => {
    try {
      setOperationLoading(true);
      await builderAPI.updateProduct(productId, { featured: !currentFeatured });
      await loadProducts();
    } catch (err: unknown) {
      setError("Failed to update product");
      console.error("Error updating product:", err);
    } finally {
      setOperationLoading(false);
    }
  };

  const handleProductCreated = async () => {
    setShowCreateProductForm(false);
    await loadProducts();
  };

  // Load initial data when user changes
  useEffect(() => {
    if (user) {
      loadProducts();
    }
  }, [user, loadProducts]);

  const getFilteredProducts = () => {
    return products.filter((product) => {
      const query = searchQuery.toLowerCase();
      const siteMatch =
        selectedSite === "all" || product.siteId === selectedSite;
      const categoryMatch =
        selectedCategory === "all" || product.category === selectedCategory;
      const searchMatch =
        product.title.toLowerCase().includes(query) ||
        product.description?.toLowerCase().includes(query) ||
        product.sku?.toLowerCase().includes(query) ||
        product.tags?.some((tag) => tag.toLowerCase().includes(query));
      return siteMatch && categoryMatch && searchMatch;
    });
  };

  const getProductStats = () => {
    const filteredProducts = getFilteredProducts();
    const total = filteredProducts.length;
    const available = filteredProducts.filter((p) => p.available).length;
    const featured = filteredProducts.filter((p) => p.featured).length;
    return { total, available, featured };
  };

  return (
    <>
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          {error}
        </div>
      )}

      {operationLoading && !showCreateProductForm && (
        <div className="fixed inset-0 bg-black bg-opacity-20 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-4 shadow-lg flex items-center gap-3">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-900"></div>
            <span className="text-sm font-medium">Updating...</span>
          </div>
        </div>
      )}

      {/* Products Header */}
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">All Products</h2>
            <p className="text-sm text-gray-500">
              Manage products across all your sites
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span>Total: {getProductStats().total}</span>
              <span>Available: {getProductStats().available}</span>
              <span>Featured: {getProductStats().featured}</span>
            </div>
            <Button onClick={() => setShowCreateProductForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </div>
        </div>
      </div>

      {/* Products Filters */}
      <ProductFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedSite={selectedSite}
        setSelectedSite={setSelectedSite}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        sites={sites}
      />

      {/* Products Content */}
      <ProductGrid
        products={getFilteredProducts()}
        sites={sites}
        loading={productsLoading}
        searchQuery={searchQuery}
        selectedSite={selectedSite}
        selectedCategory={selectedCategory}
        onDeleteProduct={handleDeleteProduct}
        onToggleFeatured={handleToggleFeatured}
        onCreateProduct={() => setShowCreateProductForm(true)}
      />

      {/* Create Product Dialog */}
      <CreateProductDialog
        open={showCreateProductForm}
        onOpenChange={setShowCreateProductForm}
        sites={sites}
        onProductCreated={handleProductCreated}
      />
    </>
  );
}
