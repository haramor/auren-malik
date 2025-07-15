import { useState, useEffect, useCallback } from "react";
import { builderAPI, Product } from "@/lib/api";

// Simplified product shape returned by this hook
export interface SimplifiedProduct {
    id: string;
    _id?: string; // Add legacy _id field
    name: string;
    description: string;
    priceInCents: number;
    images: NonNullable<Product["images"]>;
    category: string;
    hasVariants: boolean;
    variants: Array<{
        id: string;
        option: string;
        priceInCents: number;
    }>;
}

const convertApiProduct = (apiProduct: Product): SimplifiedProduct => {
    // API now returns basePrice in cents, so no conversion needed
    const priceInCents = apiProduct.basePrice || 0;

    return {
        id: apiProduct.id,
        _id: apiProduct.id, // Use id as _id for backward compatibility
        name: apiProduct.title || "Untitled Product",
        description: apiProduct.description || "",
        priceInCents: priceInCents,
        images: apiProduct.images || [],
        category: apiProduct.category || "",
        hasVariants: apiProduct.hasVariants || false,
        variants: (apiProduct.variants || []).map((v) => ({
            id: v.id || v._key || '', // Use id or _key for backward compatibility
            option: v.name,
            priceInCents: v.price || priceInCents, // v.price is already in cents
        })),
    };
};

export const useProducts = (
    siteId?: string,
    selectedProducts?: string[],
    isPreview?: boolean
) => {
    const [products, setProducts] = useState<SimplifiedProduct[]>([]);
    const [loading, setLoading] = useState(false);

    // Memoised loader to maintain stable reference
    const loadProducts = useCallback(async () => {
        setLoading(true);
        try {
            if (selectedProducts?.length) {
                const allApiProducts = await builderAPI.getProducts(siteId!);
                if (Array.isArray(allApiProducts)) {
                    const filteredProducts = allApiProducts.filter((product) =>
                        selectedProducts.includes(product.id)
                    );
                    const orderedProducts = selectedProducts
                        .map((id) => filteredProducts.find((p) => p.id === id))
                        .filter(Boolean) as Product[];
                    const convertedProducts = orderedProducts.map(convertApiProduct);
                    setProducts(convertedProducts);
                } else {
                    setProducts([]);
                }
            } else {
                setProducts([]);
            }
        } catch (error) {
            console.error("Error loading products:", error);
            setProducts([]);
        }
        setLoading(false);
    }, [siteId, selectedProducts]);

    useEffect(() => {
        if (!isPreview && siteId) {
            loadProducts();
        }
    }, [isPreview, siteId, loadProducts]);

    return { products, loading };
}; 