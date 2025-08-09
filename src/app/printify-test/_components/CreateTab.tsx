"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  Plus,
  Upload,
  X,
  Eye,
  CheckCircle,
  Package,
  Settings,
  Globe,
  DollarSign,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import ProductInfo from "./ProductInfo";
import VariantCustomizer from "./VariantCustomizer";
import PricingStep from "./PricingStep";
import DesignEditor, { DesignEditorHandle } from "./DesignEditor";
import { DesignChat } from "@/components/design-v2/design-chat";
import { builderAPI } from "@/lib/api";

interface CreateTabProps {
  selectedShop: number | null;
  loading: boolean;
  onCreateTestProduct: () => void;
}

interface Site {
  id: string;
  title: string;
  subdomain: string;
}

interface ProductCreationData {
  title: string;
  description: string;
  blueprintId: number | null;
  printProviderId: number | null;
  variants: Array<{
    id: number;
    title: string;
    price: number;
    is_enabled: boolean;
    manufacturingCost?: number;
  }>;
  images: Array<{
    id: string;
    x: number;
    y: number;
    scale: number;
    angle: number;
    position: string;
  }>;
  uploadedImages: Array<{
    id: string;
    previewUrl: string;
    fileName: string;
  }>;
  designElements?: Array<{
    id: string;
    type: "text" | "image";
    content: string;
    x: number;
    y: number;
    scale: number;
    angle: number;
    opacity: number;
    properties?: Record<string, unknown>;
    printifyId?: string;
  }>;
}

interface Blueprint {
  id: number;
  title: string;
  brand: string;
  model: string;
  images: string[];
}

interface PrintProvider {
  id: number;
  title: string;
  location?: {
    city: string;
    country: string;
  };
  variants?: Array<{
    id: number;
    title: string;
    price: number;
    is_enabled: boolean;
  }>;
}

interface Variant {
  id: number;
  title: string;
  price: number;
  is_enabled: boolean;
  manufacturingCost?: number; // Manufacturing cost in cents
}

interface PrintifyProduct {
  id: string | number;
  title?: string;
  description?: string;
  variants?: PrintifyVariant[];
  [key: string]: unknown;
}

interface DatabaseProduct {
  id: string | number;
  title?: string;
  description?: string;
  variants?: Variant[];
  [key: string]: unknown;
}

interface PrintifyVariant {
  id: number;
  cost?: number;
  base_price?: number;
  price?: number;
  title?: string;
  name?: string;
  is_enabled?: boolean;
  [key: string]: unknown;
}

// Add proper types for print area elements
interface PrintAreaElement {
  id?: string;
  text?: string;
  x: number;
  y: number;
  scale: number;
  angle: number;
  font?: string;
  fontSize?: number;
  fill?: string;
  variant_ids?: number[];
}

interface PrintArea {
  variant_ids: number[];
  placeholders: Array<{
    position: string;
    images: PrintAreaElement[];
  }>;
}

export default function CreateTab({
  selectedShop,
  loading,
  onCreateTestProduct,
}: CreateTabProps) {
  const [selectedBlueprint, setSelectedBlueprint] = useState<Blueprint | null>(
    null
  );
  const [selectedPrintProvider, setSelectedPrintProvider] =
    useState<PrintProvider | null>(null);
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const [sites, setSites] = useState<Site[]>([]);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [uploadedImages, setUploadedImages] = useState<
    Array<{
      id: string;
      previewUrl: string;
      fileName: string;
      file?: File;
    }>
  >([]);
  const [uploadProgress, setUploadProgress] = useState<string>("");
  const [dragActive, setDragActive] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [createdProduct, setCreatedProduct] = useState<{
    printifyProduct: PrintifyProduct;
    databaseProduct: DatabaseProduct;
  } | null>(null);
  const designEditorRef = useRef<DesignEditorHandle | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Debug step changes
  useEffect(() => {
    console.log(
      "Step changed to:",
      activeStep,
      "Created product:",
      createdProduct
    );
  }, [activeStep, createdProduct]);
  const [providerDetails, setProviderDetails] = useState<
    Record<
      number,
      {
        variants: Array<{
          id: number;
          title: string;
          price: number;
          is_enabled: boolean;
        }>;
        loading: boolean;
        error?: string;
      }
    >
  >({});
  const [productData, setProductData] = useState<ProductCreationData>({
    title: "",
    description: "",
    blueprintId: null,
    printProviderId: null,
    variants: [],
    images: [],
    uploadedImages: [],
  });

  // Fetch user's sites
  useEffect(() => {
    const fetchSites = async () => {
      try {
        const sitesData = await builderAPI.getSites();
        setSites(sitesData);
      } catch (error) {
        console.error("Error fetching sites:", error);
      }
    };
    fetchSites();
  }, []);

  // Fetch variants for selected blueprint and print provider
  const fetchVariants = async (
    blueprintId: number,
    printProviderId: number
  ) => {
    try {
      // Fetch variants (we'll get real pricing after product creation)
      const variantsResponse = await fetch(
        `/api/printify/catalog/${blueprintId}/variants?printProviderId=${printProviderId}`
      );

      if (!variantsResponse.ok) throw new Error("Failed to fetch variants");

      const variantsData = await variantsResponse.json();

      // Debug logging
      console.log("Variants data:", variantsData);

      if (Array.isArray(variantsData)) {
        const variantsWithPrice = variantsData.map(
          (variant: {
            id: number;
            title?: string;
            name?: string;
            price?: number;
            cost?: number;
            base_price?: number;
            is_enabled?: boolean;
          }): Variant => {
            // Use default pricing for now - real costs will be fetched after product creation
            const defaultPrice = 2500; // $25.00 default price

            const variantWithPrice = {
              id: variant.id,
              title: variant.title || variant.name || "Unknown Variant",
              price: defaultPrice,
              is_enabled: true,
              manufacturingCost: undefined, // Will be set after product creation
            };

            // Log variant information for debugging
            console.log(`Variant ${variantWithPrice.title}:`, {
              variantId: variant.id,
              defaultPrice: defaultPrice,
              priceInDollars: (variantWithPrice.price / 100).toFixed(2),
              note: "Manufacturing cost will be fetched after product creation",
            });

            return variantWithPrice;
          }
        );
        setVariants(variantsWithPrice);
      } else {
        setVariants([]);
      }
    } catch (error) {
      console.error("Error fetching variants:", error);
    }
  };

  // Handle blueprint selection
  const handleBlueprintSelect = (blueprint: Blueprint) => {
    setSelectedBlueprint(blueprint);
    setSelectedPrintProvider(null);
    setVariants([]);
    setProductData((prev) => ({
      ...prev,
      blueprintId: blueprint.id,
      printProviderId: null,
      variants: [],
    }));
  };

  // Handle print provider selection
  const handlePrintProviderSelect = (provider: PrintProvider) => {
    setSelectedPrintProvider(provider);
    setVariants([]);

    if (selectedBlueprint) {
      fetchVariants(selectedBlueprint.id, provider.id);
    }

    setProductData((prev) => ({
      ...prev,
      printProviderId: provider.id,
      variants: [],
    }));
  };

  // Handle file upload
  const handleFileUpload = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files);

    // Process each file locally
    for (const file of fileArray) {
      await processFileLocally(file);
    }
  }, []);

  // Process file locally
  const processFileLocally = async (file: File) => {
    try {
      setUploadProgress(`Processing ${file.name}...`);

      // Create local URL for the file
      const localUrl = URL.createObjectURL(file);
      const localId = `local-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`;

      setUploadedImages((prev) => [
        ...prev,
        {
          id: localId,
          previewUrl: localUrl,
          fileName: file.name,
          file: file, // Store the actual file for later upload
        },
      ]);

      setProductData((prev) => ({
        ...prev,
        uploadedImages: [
          ...prev.uploadedImages,
          {
            id: localId,
            previewUrl: localUrl,
            fileName: file.name,
            file: file, // Store the actual file for later upload
          },
        ],
      }));
    } catch (error) {
      console.error("Processing error:", error);
      alert(`Failed to process ${file.name}: ${error}`);
    } finally {
      setUploadProgress("");
    }
  };

  // Handle drag and drop
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFileUpload(e.dataTransfer.files);
      }
    },
    [handleFileUpload]
  );

  // Handle file input change
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files);
    }
  };

  // Remove uploaded image
  const removeUploadedImage = (imageId: string) => {
    setUploadedImages((prev) => prev.filter((img) => img.id !== imageId));
    setProductData((prev) => ({
      ...prev,
      uploadedImages: prev.uploadedImages.filter((img) => img.id !== imageId),
    }));
  };

  // Update variant price
  const updateVariantPrice = (variantId: number, price: number) => {
    // Apply a simple floor of $20.00 (2000 cents)
    const finalPrice = Math.max(price, 2000);

    setVariants((prev) =>
      prev.map((v) => (v.id === variantId ? { ...v, price: finalPrice } : v))
    );

    setProductData((prev) => ({
      ...prev,
      variants: prev.variants.map((v) =>
        v.id === variantId ? { ...v, price: finalPrice } : v
      ),
    }));
  };

  // Toggle variant enabled/disabled
  const toggleVariant = (variantId: number) => {
    setVariants((prev) =>
      prev.map((v) =>
        v.id === variantId ? { ...v, is_enabled: !v.is_enabled } : v
      )
    );

    setProductData((prev) => ({
      ...prev,
      variants: prev.variants.map((v) =>
        v.id === variantId ? { ...v, is_enabled: !v.is_enabled } : v
      ),
    }));
  };

  // Toggle all variants of a specific color (overrides size selections)
  const toggleColorVariants = (color: string, enabled: boolean) => {
    setVariants((prev) =>
      prev.map((v) => {
        const variantColor = v.title.split(" / ")[0]?.trim() || v.title.trim();
        return variantColor === color ? { ...v, is_enabled: enabled } : v;
      })
    );

    setProductData((prev) => ({
      ...prev,
      variants: prev.variants.map((v) => {
        const variantColor = v.title.split(" / ")[0]?.trim() || v.title.trim();
        return variantColor === color ? { ...v, is_enabled: enabled } : v;
      }),
    }));
  };

  // Toggle all variants of a specific size
  const toggleSizeVariants = (size: string, enabled: boolean) => {
    setVariants((prev) =>
      prev.map((v) => {
        const variantSize = v.title.split(" / ")[1]?.trim() || "";
        if (variantSize === size) {
          return { ...v, is_enabled: enabled };
        }
        return v;
      })
    );

    setProductData((prev) => ({
      ...prev,
      variants: prev.variants.map((v) => {
        const variantSize = v.title.split(" / ")[1]?.trim() || "";
        if (variantSize === size) {
          return { ...v, is_enabled: enabled };
        }
        return v;
      }),
    }));
  };

  // Create product with default pricing
  const createProductWithDefaultPricing = async () => {
    if (
      !selectedShop ||
      !selectedBlueprint ||
      !selectedPrintProvider ||
      !selectedSite
    ) {
      alert("Please select a shop, blueprint, print provider, and site");
      return;
    }

    if (uploadedImages.length === 0) {
      alert("Please upload at least one image");
      return;
    }

    if (productData.title.trim() === "") {
      alert("Please enter a product title");
      return;
    }

    try {
      setUploadProgress("Creating product with design elements...");

      // Prepare variants data with default pricing
      const enabledVariants = variants.filter((v) => v.is_enabled);
      const variantIds = enabledVariants.map((v) => v.id);

      // Prepare print areas data from individual design elements
      let printAreas: PrintArea[] = [];

      console.log("Product data for print areas:", {
        designElements: productData.designElements,
        uploadedImages: uploadedImages,
      });

      if (productData.designElements && productData.designElements.length > 0) {
        const SCALE_MULTIPLIER = 1.4;
        // Group design elements by position (front/back)
        const frontElements: PrintAreaElement[] = [];
        const backElements: PrintAreaElement[] = [];

        for (const element of productData.designElements) {
          console.log("Processing design element:", {
            id: element.id,
            type: element.type,
            printifyId: element.printifyId,
            content: element.content,
            x: element.x,
            y: element.y,
          });

          // Convert canvas coordinates (0-600) to Printify coordinates (0-1)
          const normalizedX = element.x / 600;
          const normalizedY = element.y / 600;

          if (element.type === "image") {
            // For image elements, use the Printify ID and coordinates
            if (!element.printifyId) {
              console.warn(
                `No Printify ID found for image element ${element.id}`
              );
              continue; // Skip this element if no Printify ID
            }

            const printAreaElement: PrintAreaElement = {
              id: element.printifyId, // Use the Printify image ID
              x: normalizedX,
              y: normalizedY,
              scale: Math.min(1, (element.scale || 1) * SCALE_MULTIPLIER),
              angle: element.angle,
            };

            // Determine position (default to front)
            const position =
              (element.properties?.position as string) || "front";

            if (position === "back") {
              backElements.push(printAreaElement);
            } else {
              frontElements.push(printAreaElement);
            }
          } else if (element.type === "text") {
            // For text elements, use the text content and coordinates
            const printAreaElement: PrintAreaElement = {
              text: element.content,
              x: normalizedX,
              y: normalizedY,
              scale: element.scale,
              angle: element.angle,
              // Add text properties if available
              ...(element.properties && {
                font: element.properties.font as string,
                fontSize: element.properties.fontSize as number,
                fill: element.properties.fill as string,
              }),
            };

            // Determine position (default to front)
            const position =
              (element.properties?.position as string) || "front";

            if (position === "back") {
              backElements.push(printAreaElement);
            } else {
              frontElements.push(printAreaElement);
            }
          }
        }

        // Create print areas structure
        const placeholders = [];

        if (frontElements.length > 0) {
          placeholders.push({
            position: "front",
            images: frontElements,
          });
        }

        if (backElements.length > 0) {
          placeholders.push({
            position: "back",
            images: backElements,
          });
        }

        // Create the print area structure
        if (placeholders.length > 0) {
          printAreas.push({
            variant_ids: variantIds,
            placeholders: placeholders,
          });
        }

        console.log("Print areas with individual elements:", printAreas);
      } else {
        // Fallback: use uploaded images with default positioning
        printAreas = [
          {
            variant_ids: variantIds,
            placeholders: [
              {
                position: "front",
                images: uploadedImages.map((image) => ({
                  id: image.previewUrl,
                  x: 0.5,
                  y: 0.5,
                  scale: 1.3,
                  angle: 0,
                })),
              },
            ],
          },
        ];
      }

      const response = await fetch("/api/printify/products/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shopId: selectedShop,
          siteId: selectedSite.id,
          productData: {
            title: productData.title,
            description:
              productData.description ||
              `A custom ${selectedBlueprint.title} product`,
            blueprint_id: selectedBlueprint.id,
            print_provider_id: selectedPrintProvider.id,
            variants: enabledVariants,
            print_areas: printAreas,
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create product");
      }

      const data = await response.json();
      setCreatedProduct(data);

      // Now fetch the actual product details from Printify to get real manufacturing costs
      setUploadProgress("Fetching manufacturing costs...");

      try {
        // Fetch product details from Printify
        const productDetailsResponse = await fetch(
          `/api/printify/products/${data.printifyProduct.id}?shopId=${selectedShop}`
        );

        if (productDetailsResponse.ok) {
          const productDetails = await productDetailsResponse.json();

          // Update variants with manufacturing costs
          const updatedVariants = variants.map((variant) => {
            const printifyVariant = productDetails.variants?.find(
              (pv: PrintifyVariant) => pv.id === variant.id
            );

            if (printifyVariant) {
              const manufacturingCost =
                printifyVariant.cost ||
                printifyVariant.base_price ||
                printifyVariant.price ||
                2000;

              return {
                ...variant,
                manufacturingCost,
                // Keep the default price for now, user will adjust in pricing step
                price: variant.price,
              };
            }

            return variant;
          });

          setVariants(updatedVariants);
          setProductData((prev) => ({
            ...prev,
            variants: updatedVariants,
          }));

          console.log(
            "Manufacturing costs fetched and variants updated:",
            updatedVariants
          );
        } else {
          console.warn(
            "Failed to fetch product details, proceeding without manufacturing costs"
          );
        }
      } catch (error) {
        console.error("Error fetching manufacturing costs:", error);
        console.warn("Proceeding without manufacturing costs");
      }

      // Move to pricing step
      console.log("Moving to pricing step (step 5)");
      setActiveStep(5);
    } catch (error) {
      console.error("Error creating product:", error);
      alert(`Failed to create product: ${error}`);
    } finally {
      setUploadProgress("");
    }
  };

  // Update product with final pricing
  const updateProductPricing = async () => {
    if (!createdProduct) {
      alert("No product to update");
      return;
    }

    try {
      setUploadProgress("Updating product pricing...");

      // Prepare variants with final pricing
      const enabledVariants = variants.filter((v) => v.is_enabled);

      // Update the product in our database with the final pricing
      const updateResponse = await fetch(
        `/api/printify/products/${createdProduct.databaseProduct.id}/update-pricing`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            variants: enabledVariants,
            siteId: selectedSite!.id,
          }),
        }
      );

      if (updateResponse.ok) {
        const updateData = await updateResponse.json();
        console.log("Product pricing updated:", updateData);

        alert(
          `Product created and pricing updated successfully!\n\nPrintify ID: ${createdProduct.printifyProduct.id}\nDatabase ID: ${createdProduct.databaseProduct.id}`
        );

        // Reset form
        setProductData({
          title: "",
          description: "",
          blueprintId: null,
          printProviderId: null,
          variants: [],
          images: [],
          uploadedImages: [],
        });
        setSelectedBlueprint(null);
        setSelectedPrintProvider(null);
        setSelectedSite(null);
        setUploadedImages([]);
        setVariants([]);
        setCreatedProduct(null);
        setActiveStep(1);
      } else {
        throw new Error("Failed to update product pricing");
      }
    } catch (error) {
      console.error("Error updating product pricing:", error);
      alert(`Failed to update product pricing: ${error}`);
    } finally {
      setUploadProgress("");
    }
  };

  // Fetch provider details including variants
  const fetchProviderDetails = async (
    blueprintId: number,
    providerId: number
  ) => {
    // Check if we already have the details
    if (providerDetails[providerId] && !providerDetails[providerId].loading) {
      return;
    }

    // Set loading state
    setProviderDetails((prev) => ({
      ...prev,
      [providerId]: { ...prev[providerId], loading: true, error: undefined },
    }));

    try {
      const response = await fetch(
        `/api/printify/catalog/${blueprintId}/variants?printProviderId=${providerId}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch provider details");
      }

      const data = await response.json();

      if (Array.isArray(data)) {
        // Log the first variant to see the data structure
        if (data.length > 0) {
          console.log("Variant data structure:", data[0]);
        }

        // Process variants to ensure they have the expected structure
        const processedVariants = data.map(
          (variant: {
            id: number;
            title?: string;
            name?: string;
            price?: number;
            cost?: number;
            base_price?: number;
            is_enabled?: boolean;
            [key: string]: unknown;
          }): Variant => ({
            id: variant.id,
            title: variant.title || variant.name || "Unknown Variant",
            price: variant.price || variant.cost || variant.base_price || 2000, // Default to $20.00 if no price
            is_enabled: variant.is_enabled !== false, // Default to true if not specified
          })
        );

        setProviderDetails((prev) => ({
          ...prev,
          [providerId]: {
            variants: processedVariants,
            loading: false,
          },
        }));
      } else {
        setProviderDetails((prev) => ({
          ...prev,
          [providerId]: {
            variants: [],
            loading: false,
            error: "Invalid response format",
          },
        }));
      }
    } catch (error) {
      console.error("Error fetching provider details:", error);
      setProviderDetails((prev) => ({
        ...prev,
        [providerId]: {
          variants: [],
          loading: false,
          error: "Failed to load details",
        },
      }));
    }
  };

  // Handle design completion from DesignEditor
  const handleDesignComplete = async (
    designElements: ProductCreationData["designElements"]
  ) => {
    try {
      setUploadProgress("Processing design...");

      // Store the design elements with individual element data
      setProductData((prev) => ({
        ...prev,
        designElements: designElements,
      }));

      console.log("Design elements with coordinates:", designElements);

      // Show success message
      alert("Design completed successfully! Proceeding to variant selection.");

      // Advance to next step
      setActiveStep(4);
    } catch (error) {
      console.error("Error processing design:", error);
      alert(`Failed to process design: ${error}`);
    } finally {
      setUploadProgress("");
    }
  };

  // Handle new image upload from DesignEditor
  const handleImageUploaded = (image: {
    id: string;
    previewUrl: string;
    fileName: string;
    file?: File;
  }) => {
    setUploadedImages((prev) => [...prev, image]);
    setProductData((prev) => ({
      ...prev,
      uploadedImages: [...prev.uploadedImages, image],
    }));
  };

  // Import latest overlay from the White Label editor (saved in localStorage)
  const importWhiteLabelOverlay = async () => {
    try {
      setUploadProgress("Importing white label overlay...");

      // Read saved overlays
      const raw =
        typeof window !== "undefined"
          ? localStorage.getItem("designOverlays")
          : null;
      if (!raw) {
        alert(
          "No saved overlays found. Open the White Label Designer, save an overlay, then try again."
        );
        return;
      }

      const overlays = JSON.parse(raw) as Array<Record<string, unknown>>;
      if (!Array.isArray(overlays) || overlays.length === 0) {
        alert(
          "No saved overlays found. Save an overlay in the White Label Designer first."
        );
        return;
      }

      // Use the most recently saved overlay
      const latest = overlays[overlays.length - 1] as Record<string, unknown>;
      const elements =
        (latest.elements as Array<Record<string, unknown>>) || [];
      if (elements.length === 0) {
        alert("Saved overlay has no elements.");
        return;
      }

      // Helper to upload an image dataURL/URL to Printify and return {printifyId, url}
      const uploadImageElement = async (src: string, index: number) => {
        try {
          const response = await fetch(src);
          const blob = await response.blob();
          const fileName = `overlay-image-${Date.now()}-${index}.png`;
          const file = new File([blob], fileName, {
            type: blob.type || "image/png",
          });

          const formData = new FormData();
          formData.append("file", file);

          const uploadResp = await fetch("/api/printify/uploads/upload", {
            method: "POST",
            body: formData,
          });

          if (!uploadResp.ok) {
            const errData = await uploadResp.json().catch(() => ({}));
            throw new Error(
              (errData as { error?: string }).error || "Upload failed"
            );
          }

          const uploadData = (await uploadResp.json()) as {
            id: string;
            preview_url?: string;
            url?: string;
          };
          return {
            printifyId: uploadData.id,
            url: uploadData.preview_url || uploadData.url || src,
          };
        } catch (e) {
          console.error("Failed to upload overlay image:", e);
          return { printifyId: undefined as unknown as string, url: src };
        }
      };

      // Convert overlay elements to CreateTab design elements, uploading images to Printify
      const converted: NonNullable<ProductCreationData["designElements"]> = [];

      for (let i = 0; i < elements.length; i++) {
        const el = elements[i] as Record<string, unknown>;
        // Skip base images (non-selectable in WL editor)
        if (el.selectable === false) continue;

        const type = (el.type as string) || "";
        const left = (el.left as number) ?? 0;
        const top = (el.top as number) ?? 0;
        const scaleX = (el.scaleX as number) ?? 1;
        const angle = (el.angle as number) ?? 0;
        const opacity = (el.opacity as number) ?? 1;

        if (type === "image" || type === "FabricImage") {
          const src = (el.src as string) || "";
          if (!src) continue;
          const uploaded = await uploadImageElement(src, i);
          converted.push({
            id: `wl-image-${i}`,
            type: "image",
            content: uploaded.url,
            x: left,
            y: top,
            scale: scaleX,
            angle: angle,
            opacity: opacity,
            properties: { position: "front" },
            printifyId: uploaded.printifyId,
          });
        } else if (
          type === "text" ||
          type === "i-text" ||
          type === "textbox" ||
          type === "FabricText"
        ) {
          converted.push({
            id: `wl-text-${i}`,
            type: "text",
            content: (el as unknown as { text?: string }).text || "",
            x: left,
            y: top,
            scale: scaleX,
            angle: angle,
            opacity: opacity,
            properties: {
              fontSize: (el as { fontSize?: number }).fontSize ?? 30,
              font: (el as { fontFamily?: string }).fontFamily ?? "Arial",
              fill: (el as { fill?: string }).fill ?? "#000000",
              position: "front",
            },
          });
        }
      }

      if (converted.length === 0) {
        alert("No usable elements found in the saved overlay.");
        return;
      }

      // Store in product data and advance to variant selection via existing handler
      await handleDesignComplete(converted);
    } catch (error) {
      console.error("Overlay import error:", error);
      alert(`Failed to import overlay: ${error}`);
    } finally {
      setUploadProgress("");
    }
  };

  const steps = [
    { id: 1, title: "Product Info", icon: Package },
    { id: 2, title: "Upload Images", icon: Upload },
    { id: 3, title: "Design Editor", icon: Sparkles },
    { id: 4, title: "Select Variants", icon: Settings },
    { id: 5, title: "Set Pricing", icon: DollarSign },
    { id: 6, title: "Preview", icon: Eye },
  ];

  if (!selectedShop) {
    return (
      <div className="text-center py-12 text-gray-500">
        <Plus className="w-12 h-12 mx-auto mb-4 text-gray-300" />
        <p>Please select a shop first to create products.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-gray-900">Create Product</h2>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-500">
            Step: {activeStep} | Created: {createdProduct ? "Yes" : "No"}
          </div>
          {uploadProgress && (
            <div className="flex items-center gap-2 text-sm text-blue-600">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              {uploadProgress}
            </div>
          )}
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8">
        {steps.map((step, _index) => {
          const Icon = step.icon;
          const isActive = activeStep === step.id;
          const isCompleted = activeStep > step.id;

          return (
            <div key={step.id} className="flex items-center">
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  isActive
                    ? "border-blue-500 bg-blue-500 text-white"
                    : isCompleted
                    ? "border-green-500 bg-green-500 text-white"
                    : "border-gray-300 bg-gray-50 text-gray-400"
                }`}
              >
                {isCompleted ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  <Icon className="w-5 h-5" />
                )}
              </div>
              <span
                className={`ml-2 text-sm font-medium ${
                  isActive
                    ? "text-blue-600"
                    : isCompleted
                    ? "text-green-600"
                    : "text-gray-500"
                }`}
              >
                {step.title}
              </span>
              {_index < steps.length - 1 && (
                <div
                  className={`w-16 h-0.5 mx-4 ${
                    isCompleted ? "bg-green-500" : "bg-gray-300"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Step 1: Product Info */}
      {activeStep === 1 && (
        <div className="space-y-6">
          {/* Site Selection */}
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Select Site
            </h3>
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700">
                Choose which site to save this product to:
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sites.map((site) => (
                  <div
                    key={site.id}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                      selectedSite?.id === site.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => setSelectedSite(site)}
                  >
                    <div className="flex items-center gap-3">
                      <Globe className="w-5 h-5 text-gray-500" />
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {site.title}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {site.subdomain}.yourdomain.com
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {sites.length === 0 && (
                <p className="text-sm text-gray-500">
                  No sites found. Please create a site first.
                </p>
              )}
            </div>
          </div>

          <ProductInfo
            selectedShop={selectedShop}
            productData={productData}
            onProductDataChange={(data) =>
              setProductData((prev) => ({ ...prev, ...data }))
            }
            onBlueprintSelect={handleBlueprintSelect}
            onPrintProviderSelect={handlePrintProviderSelect}
            onProviderDetailsFetch={fetchProviderDetails}
            providerDetails={providerDetails}
          />

          <div className="flex justify-end">
            <button
              onClick={() => setActiveStep(2)}
              disabled={
                !selectedBlueprint ||
                !selectedPrintProvider ||
                !selectedSite ||
                !productData.title.trim()
              }
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next: Upload Images
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Upload Images */}
      {activeStep === 2 && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Upload Product Images
            </h3>

            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p className="text-lg font-medium text-gray-900 mb-2">
                Drop images here or click to browse
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Supports JPG, PNG, GIF up to 20MB each
              </p>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileInputChange}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors cursor-pointer"
              >
                Choose Files
              </label>
            </div>
          </div>

          {uploadedImages.length > 0 && (
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Uploaded Images
              </h3>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {uploadedImages.map((image) => (
                  <div key={image.id} className="relative group">
                    <div className="w-full h-32 relative">
                      <Image
                        src={image.previewUrl}
                        alt={image.fileName}
                        fill
                        className="object-cover rounded-lg"
                      />
                    </div>
                    <button
                      onClick={() => removeUploadedImage(image.id)}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <p className="text-xs text-gray-600 mt-2 truncate">
                      {image.fileName}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-between">
            <button
              onClick={() => setActiveStep(1)}
              className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Back
            </button>
            <button
              onClick={() => setActiveStep(3)}
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Next: Design Editor
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Design Editor */}
      {activeStep === 3 && (
        <div className="flex gap-4">
          {/* Chat Sidebar */}
          <div className="w-[360px] shrink-0 bg-white rounded-lg border overflow-hidden flex flex-col">
            <DesignChat
              onDesignGenerated={(imageUrl) => {
                designEditorRef.current?.addExternalImage(imageUrl);
                handleImageUploaded({
                  id: `chat-${Date.now()}`,
                  previewUrl: imageUrl,
                  fileName: "chat-generated.png",
                });
              }}
              isGenerating={isGenerating}
              setIsGenerating={setIsGenerating}
            />
          </div>

          {/* Main Column */}
          <div className="flex-1 space-y-6">
            <div className="bg-white rounded-lg border p-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="text-sm text-gray-700">
                  Prefer the White Label designer? Open it, save an overlay,
                  then import it here.
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      window.open("/design-v2/white-label", "_blank")
                    }
                    className="px-4 py-2 rounded-lg border text-gray-700 hover:bg-gray-50"
                  >
                    Open White Label Designer
                  </button>
                  <button
                    onClick={importWhiteLabelOverlay}
                    className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
                  >
                    Import Latest Overlay
                  </button>
                </div>
              </div>
            </div>

            <DesignEditor
              ref={designEditorRef}
              onDesignComplete={handleDesignComplete}
              onBack={() => setActiveStep(2)}
              onNext={() => setActiveStep(4)}
              onImageUploaded={handleImageUploaded}
              productImage={
                selectedBlueprint?.images?.[0] ||
                "/base-products/tshirt-classic.png"
              }
              productName={selectedBlueprint?.title || "Product"}
              uploadedImages={uploadedImages}
            />
          </div>
        </div>
      )}

      {/* Step 4: Customize */}
      {activeStep === 4 && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Customize Variants
            </h3>

            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> Select which variants you want to include
                in your product. Pricing will be set in the next step after the
                product is created.
              </p>
            </div>

            <VariantCustomizer
              variants={variants}
              onVariantToggle={toggleVariant}
              onVariantPriceUpdate={() => {}} // Pricing handled in separate step
              onColorToggle={toggleColorVariants}
              onSizeToggle={toggleSizeVariants}
            />
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setActiveStep(3)}
              className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Back
            </button>
            <button
              onClick={createProductWithDefaultPricing}
              disabled={variants.filter((v) => v.is_enabled).length === 0}
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Create Product
            </button>
          </div>
        </div>
      )}

      {/* Step 5: Pricing */}
      {activeStep === 5 && (
        <div className="space-y-6">
          {createdProduct ? (
            <>
              <PricingStep
                variants={variants}
                onVariantPriceUpdate={updateVariantPrice}
                loading={loading}
              />

              <div className="flex justify-between">
                <button
                  onClick={() => setActiveStep(4)}
                  className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Back to Customization
                </button>
                <div className="flex gap-3">
                  <button
                    onClick={() => setActiveStep(6)}
                    className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    Preview Product
                  </button>
                  <button
                    onClick={updateProductPricing}
                    disabled={loading}
                    className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                  >
                    {loading ? "Updating..." : "Update Pricing"}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Package className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>
                Please complete the previous steps to create a product first.
              </p>
              <button
                onClick={() => setActiveStep(4)}
                className="mt-4 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
              >
                Back to Customization
              </button>
            </div>
          )}
        </div>
      )}

      {/* Step 6: Preview */}
      {activeStep === 6 && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Product Preview
            </h3>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">
                  Product Details
                </h4>
                <div className="space-y-2 text-sm">
                  <p>
                    <strong>Title:</strong> {productData.title}
                  </p>
                  <p>
                    <strong>Description:</strong>{" "}
                    {productData.description || "No description"}
                  </p>
                  <p>
                    <strong>Blueprint:</strong> {selectedBlueprint?.title}
                  </p>
                  <p>
                    <strong>Print Provider:</strong>{" "}
                    {selectedPrintProvider?.title}
                  </p>
                  <p>
                    <strong>Site:</strong> {selectedSite?.title}
                  </p>
                  <p>
                    <strong>Images:</strong> {uploadedImages.length}
                  </p>
                  <p>
                    <strong>Variants:</strong>{" "}
                    {variants.filter((v) => v.is_enabled).length}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">
                  Product Images
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {uploadedImages.map((image) => (
                    <div key={image.id} className="w-full h-20 relative">
                      <Image
                        src={image.previewUrl}
                        alt={image.fileName}
                        fill
                        className="object-cover rounded"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border p-6">
            <h4 className="font-medium text-gray-900 mb-4">
              Selected Variants
            </h4>
            <div className="space-y-2">
              {variants
                .filter((v) => v.is_enabled)
                .map((variant) => (
                  <div
                    key={variant.id}
                    className="flex justify-between items-center p-2 bg-gray-50 rounded"
                  >
                    <div className="flex-1">
                      <span className="text-sm">{variant.title}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-gray-500">
                        Cost: $
                        {variant.manufacturingCost
                          ? (variant.manufacturingCost / 100).toFixed(2)
                          : "N/A"}
                      </span>
                      <span className="font-medium">
                        Price: ${(variant.price / 100).toFixed(2)}
                      </span>
                      <span
                        className={`font-medium ${
                          variant.manufacturingCost &&
                          variant.price > variant.manufacturingCost
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        Profit: $
                        {variant.manufacturingCost
                          ? (
                              (variant.price - variant.manufacturingCost) /
                              100
                            ).toFixed(2)
                          : "N/A"}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setActiveStep(5)}
              className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Back
            </button>
            <button
              onClick={updateProductPricing}
              disabled={loading}
              className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
            >
              {loading ? "Updating..." : "Update Product Pricing"}
            </button>
          </div>
        </div>
      )}

      {/* Quick Create Option */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Quick Create (Legacy)
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Create a simple test product with default settings.
        </p>
        <button
          onClick={onCreateTestProduct}
          disabled={loading}
          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Test Product"}
        </button>
      </div>
    </div>
  );
}
