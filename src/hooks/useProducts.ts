import { useState, useEffect } from "react";
import { builderAPI, Product } from "@/lib/api";

const convertApiProduct = (apiProduct: any) => {
    // API now returns basePrice in cents, so no conversion needed
    const priceInCents = apiProduct.basePrice || 0;

    return {
        id: apiProduct._id,
        name: apiProduct.title || "Untitled Product",
        description: apiProduct.description || "",
        priceInCents: priceInCents,
        images: apiProduct.images || [],
        category: apiProduct.category || "",
        hasVariants: apiProduct.hasVariants || false,
        variants: (apiProduct.variants || []).map((v: any) => ({
            id: v._key,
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
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!isPreview && siteId) {
            loadProducts();
        }
    }, [isPreview, siteId, selectedProducts]);

    const loadProducts = async () => {
        setLoading(true);
        try {
            if (selectedProducts?.length) {
                const allApiProducts = await builderAPI.getProducts(siteId!);
                if (Array.isArray(allApiProducts)) {
                    const filteredProducts = allApiProducts.filter((product) =>
                        selectedProducts.includes(product._id)
                    );
                    const orderedProducts = selectedProducts
                        .map((id) => filteredProducts.find((p) => p._id === id))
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
    };

    return { products, loading };
}; 