"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  Canvas,
  FabricImage,
  FabricText,
  Object as FabricObject,
} from "fabric";
import {
  ArrowLeft,
  Upload,
  Type,
  Download,
  Trash2,
  Save,
  FolderOpen,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DesignChat } from "@/components/design-v2/design-chat";
import { PRODUCT_MAP } from "@/lib/product-constants";

interface SavedOverlay {
  id: string;
  name: string;
  thumbnail: string;
  elements: Record<string, unknown>[]; // Serialized fabric objects
  createdAt: Date;
}

export default function WhiteLabelEditorPage() {
  const searchParams = useSearchParams();
  const productId = searchParams.get("product") || "tshirt-classic";
  const blueprintIdParam = searchParams.get("blueprintId");
  const imgParam = searchParams.get("img");
  const router = useRouter();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const [selectedObject, setSelectedObject] = useState<FabricObject | null>(
    null
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [, forceUpdate] = useState({});
  const [savedOverlays, setSavedOverlays] = useState<SavedOverlay[]>([]);
  const [showPortfolio, setShowPortfolio] = useState(false);
  const [overlayName, setOverlayName] = useState("");
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [priceCents, setPriceCents] = useState<number>(2999);
  const [pendingExportDataUrl, setPendingExportDataUrl] = useState<
    string | null
  >(null);
  const [blueprintId, setBlueprintId] = useState<number | null>(null);
  const [printProviders, setPrintProviders] = useState<
    Array<{ id: number; title: string }>
  >([]);
  const [selectedProviderId, setSelectedProviderId] = useState<number | null>(
    null
  );
  const [variants, setVariants] = useState<
    Array<{ id: number; title?: string }>
  >([]);
  const [selectedVariantIds, setSelectedVariantIds] = useState<number[]>([]);
  const [baseImageUrl, setBaseImageUrl] = useState<string>(
    PRODUCT_MAP[productId]?.baseImage || "/api/placeholder/600/600"
  );
  const [blueprintTitle, setBlueprintTitle] = useState<string | null>(null);

  const product = PRODUCT_MAP[productId] || PRODUCT_MAP["tshirt-classic"];

  // Updates object properties and triggers re-render without changing reference
  const updateObjectProperty = (property: string, value: unknown) => {
    if (selectedObject && fabricRef.current) {
      selectedObject.set(property, value);
      selectedObject.dirty = true;
      fabricRef.current.requestRenderAll();
      forceUpdate({});
    }
  };

  // Load saved overlays from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("designOverlays");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSavedOverlays(
          parsed.map((overlay: Record<string, unknown>) => ({
            ...overlay,
            createdAt: new Date(overlay.createdAt as string),
          }))
        );
      } catch (error) {
        console.error("Error loading saved overlays:", error);
      }
    }
  }, []);

  // Initialize blueprint context if present
  useEffect(() => {
    if (blueprintIdParam) {
      const idNum = Number(blueprintIdParam);
      if (!Number.isNaN(idNum)) {
        setBlueprintId(idNum);
      }
    }
    if (imgParam) {
      // Prefer explicitly provided image URL
      setBaseImageUrl(`/api/proxy-image?url=${encodeURIComponent(imgParam)}`);
    }
  }, [blueprintIdParam]);

  // Fetch providers for blueprint
  useEffect(() => {
    const run = async () => {
      if (!blueprintId) return;
      try {
        const res = await fetch(`/api/printify/catalog/${blueprintId}`);
        if (!res.ok) return;
        const details = await res.json();
        const providers: Array<{ id: number; title: string }> =
          details?.print_providers || [];
        setPrintProviders(providers);
        if (providers.length > 0) {
          setSelectedProviderId(providers[0].id);
        }
        // Use blueprint's first image as the base product image in editor
        if (Array.isArray(details?.images) && details.images.length > 0) {
          const first = details.images[0] as string;
          setBaseImageUrl(`/api/proxy-image?url=${encodeURIComponent(first)}`);
        }
        if (typeof details?.title === "string") {
          setBlueprintTitle(details.title as string);
        }
      } catch {}
    };
    void run();
  }, [blueprintId]);

  // Fetch variants when provider selected
  useEffect(() => {
    const run = async () => {
      if (!blueprintId || !selectedProviderId) return;
      try {
        const res = await fetch(
          `/api/printify/catalog/${blueprintId}/variants?printProviderId=${selectedProviderId}`
        );
        if (!res.ok) return;
        const data = await res.json();
        const list: Array<{ id: number; title?: string }> = Array.isArray(data)
          ? data
          : [];
        setVariants(list);
        setSelectedVariantIds(
          list.slice(0, Math.min(6, list.length)).map((v) => v.id)
        );
      } catch {}
    };
    void run();
  }, [blueprintId, selectedProviderId]);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = new Canvas(canvasRef.current, {
      width: 600,
      height: 600,
      backgroundColor: "#f5f5f5",
    });

    fabricRef.current = canvas;
    if (!baseImageUrl)
      return () => {
        canvas.dispose();
      };

    FabricImage.fromURL(baseImageUrl, {
      crossOrigin: "anonymous",
    })
      .then((img) => {
        if (!img || !img.width || !img.height) {
          console.error("Failed to load image:", baseImageUrl);
          return;
        }

        const scale = Math.min(500 / img.width, 500 / img.height);

        img.scaleX = scale;
        img.scaleY = scale;
        img.set({
          left: (canvas.width - img.width * scale) / 2,
          top: (canvas.height - img.height * scale) / 2,
          selectable: false,
          evented: false,
        });

        canvas.add(img);
        canvas.renderAll();
      })
      .catch((error) => {
        console.error("Error loading product image:", error, baseImageUrl);
      });

    canvas.on("selection:created", (e) => {
      const selected = e.selected?.[0] || null;
      console.log("Selected object type:", selected?.type);
      setSelectedObject(selected);
    });

    canvas.on("selection:updated", (e) => {
      const selected = e.selected?.[0] || null;
      console.log("Updated selected object type:", selected?.type);
      setSelectedObject(selected);
    });

    canvas.on("selection:cleared", () => {
      setSelectedObject(null);
    });

    return () => {
      canvas.dispose();
    };
  }, [baseImageUrl]);

  const handleAddText = () => {
    if (!fabricRef.current) return;

    const text = new FabricText("Your Text Here", {
      left: 250,
      top: 250,
      fontSize: 30,
      fill: "#000000",
      fontFamily: "Arial",
      editable: true,
      selectable: true,
      evented: true,
    });

    console.log("Created text object with type:", text.type);

    fabricRef.current.add(text);
    fabricRef.current.setActiveObject(text);
    fabricRef.current.renderAll();
  };

  const handleAddImage = async (imageUrl: string) => {
    if (!fabricRef.current) return;

    console.log("Adding image to canvas:", imageUrl);

    try {
      const testFetch = await fetch(imageUrl, { mode: "cors" });
      if (!testFetch.ok) {
        console.error(
          "Failed to fetch image:",
          testFetch.status,
          testFetch.statusText
        );

        if (imageUrl.includes("replicate.delivery")) {
          console.log("Detected Replicate URL, using direct approach");
        }
      }

      const img = await FabricImage.fromURL(imageUrl, {
        crossOrigin: "anonymous",
      });

      if (!img || !img.width || !img.height) {
        console.error(
          "Failed to create fabric image or image has no dimensions"
        );
        return;
      }

      console.log("Image loaded successfully:", img.width, "x", img.height);

      img.set({
        left: 200,
        top: 200,
        scaleX: 0.5,
        scaleY: 0.5,
      });

      fabricRef.current.add(img);
      fabricRef.current.setActiveObject(img);
      fabricRef.current.renderAll();
      console.log("Image added to canvas successfully");
    } catch (error) {
      console.error("Error adding image to canvas:", error);

      // Fallback: try loading with native Image element
      const imgElement = new window.Image();
      imgElement.crossOrigin = "anonymous";
      imgElement.onload = () => {
        const fabricImg = new FabricImage(imgElement, {
          left: 200,
          top: 200,
          scaleX: 0.5,
          scaleY: 0.5,
        });

        fabricRef.current!.add(fabricImg);
        fabricRef.current!.setActiveObject(fabricImg);
        fabricRef.current!.renderAll();
        console.log("Image added via alternative method");
      };
      imgElement.onerror = (e) => {
        console.error("Alternative image loading also failed:", e);
      };
      imgElement.src = imageUrl;
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        handleAddImage(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteSelected = () => {
    if (!fabricRef.current || !selectedObject) return;

    fabricRef.current.remove(selectedObject);
    fabricRef.current.renderAll();
    setSelectedObject(null);
  };

  const handleExport = async () => {
    if (!fabricRef.current) return;

    const dataURL = fabricRef.current.toDataURL({
      format: "png",
      quality: 1,
      multiplier: 2,
    });
    // Open price selection modal before creating site/product
    setPendingExportDataUrl(dataURL);
    setShowPriceModal(true);
  };

  const confirmCreateSite = async () => {
    if (!pendingExportDataUrl) return;
    try {
      const response = await fetch("/api/design-v2/export-product-site", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageDataUrl: pendingExportDataUrl,
          productTitle: `${blueprintTitle || product.name} Design`,
          siteTitle: `${blueprintTitle || product.name} Store`,
          template: "ecomm",
          priceCents,
          category: "other",
          blueprintId: blueprintId ?? undefined,
          printProviderId: selectedProviderId ?? undefined,
          selectedVariants: blueprintId
            ? variants.filter((v) => selectedVariantIds.includes(v.id))
            : undefined,
        }),
      });

      if (!response.ok) {
        // Fallback: download image
        const link = document.createElement("a");
        link.download = `${productId}-design.png`;
        link.href = pendingExportDataUrl;
        link.click();
        setShowPriceModal(false);
        return;
      }

      const result = await response.json();
      setShowPriceModal(false);

      // In parallel, if we have blueprint context, also create the Printify product with precise placements
      if (
        blueprintId &&
        selectedProviderId &&
        selectedVariantIds.length > 0 &&
        fabricRef.current
      ) {
        // Build images array from fabric objects (only image layers)
        const canvas = fabricRef.current;
        const fabricObjects = canvas.getObjects();

        // Helper: export a single fabric image object to a Printify upload and return its id
        const uploadFabricObject = async (obj: FabricImage) => {
          const dataUrl = obj.toDataURL({
            format: "png",
            quality: 1,
            multiplier: 2,
          });
          const resp = await fetch(dataUrl);
          const blob = await resp.blob();
          const file = new File([blob], `layer-${Date.now()}.png`, {
            type: "image/png",
          });
          const formData = new FormData();
          formData.append("file", file);
          const uploadRes = await fetch("/api/printify/uploads/upload", {
            method: "POST",
            body: formData,
          });
          if (!uploadRes.ok) throw new Error("Upload failed");
          const uploadJson = await uploadRes.json();
          return uploadJson.id as string;
        };

        const imageLayers = fabricObjects.filter(
          (o) => o.type === "image"
        ) as unknown as FabricImage[];

        // Map each image to Printify placement with normalized x,y,scale and angle
        const placements: Array<{
          id: string;
          x: number;
          y: number;
          scale: number;
          angle: number;
        }> = [];
        for (const obj of imageLayers) {
          try {
            const width = (obj as unknown as { width: number }).width || 0;
            const height = (obj as unknown as { height: number }).height || 0;
            const scaledW = width * (obj.scaleX || 1);
            const scaledH = height * (obj.scaleY || 1);
            const centerX = (obj.left || 0) + scaledW / 2;
            const centerY = (obj.top || 0) + scaledH / 2;
            const xNorm = Math.max(0, Math.min(1, centerX / canvas.getWidth()));
            const yNorm = Math.max(
              0,
              Math.min(1, centerY / canvas.getHeight())
            );
            const scaleNorm = Math.max(0.01, scaledW / canvas.getWidth());
            const angle = Math.round(obj.angle || 0);

            const id = await uploadFabricObject(obj);
            placements.push({
              id,
              x: xNorm,
              y: yNorm,
              scale: scaleNorm,
              angle,
            });
          } catch (e) {
            console.error("Failed to process layer:", e);
          }
        }

        if (placements.length > 0) {
          try {
            // Pick a shop id (first available)
            const shopsRes = await fetch("/api/printify/shops");
            const shops = (await shopsRes.json()) as Array<{ id: number }>;
            const shopId = shops?.[0]?.id;

            if (shopId) {
              const productVariants = selectedVariantIds.map((id) => ({
                id,
                price: priceCents,
                is_enabled: true,
              }));
              const body = {
                shopId,
                productData: {
                  title: `${blueprintTitle || product.name} - Custom Product`,
                  description: `Created via editor`,
                  blueprint_id: blueprintId,
                  print_provider_id: selectedProviderId,
                  variants: productVariants,
                  print_areas: [
                    {
                      variant_ids: selectedVariantIds,
                      placeholders: [
                        {
                          position: "front",
                          images: placements.map((p) => ({
                            id: p.id,
                            x: p.x,
                            y: p.y,
                            scale: p.scale,
                            angle: p.angle,
                          })),
                        },
                      ],
                    },
                  ],
                },
              };

              await fetch("/api/printify/products/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
              });
            }
          } catch (err) {
            console.error("Printify product creation failed:", err);
          }
        }
      }

      if (result?.urls?.builderUrl) {
        router.push(result.urls.builderUrl);
      } else if (result?.urls?.dashboardUrl) {
        router.push(result.urls.dashboardUrl);
      }
    } catch (_err) {
      // Fallback: download image
      if (pendingExportDataUrl) {
        const link = document.createElement("a");
        link.download = `${productId}-design.png`;
        link.href = pendingExportDataUrl;
        link.click();
      }
      setShowPriceModal(false);
    }
  };

  const formatPrice = (cents: number) =>
    `$${(Math.max(0, Math.round(cents)) / 100).toFixed(2)}`;

  const handleBack = () => {
    router.push("/design-v2/white-label");
  };

  const handleGeneratedDesign = (imageUrl: string) => {
    console.log("handleGeneratedDesign called with:", imageUrl);
    if (!imageUrl) {
      console.error("No image URL provided to handleGeneratedDesign");
      return;
    }
    handleAddImage(imageUrl);
  };

  const handleSaveOverlay = () => {
    if (!fabricRef.current || !overlayName.trim()) return;

    const objects = fabricRef.current
      .getObjects()
      .filter((obj) => obj.selectable !== false);

    if (objects.length === 0) {
      alert("No overlay elements to save!");
      return;
    }

    // Serialize overlay elements (excludes base product image)
    const canvasJSON = fabricRef.current.toJSON();
    const overlayElements = canvasJSON.objects.filter(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (obj: any) =>
        obj.selectable !== false ||
        obj.type !== "image" ||
        obj.evented !== false
    );

    console.log("Saving overlay elements:", overlayElements);

    // Create very small thumbnail to save space
    const thumbnail = fabricRef.current.toDataURL({
      format: "jpeg", // JPEG is smaller than PNG
      quality: 0.3, // Lower quality for smaller size
      multiplier: 0.1, // Very small thumbnail (10% of original size)
    });

    const newOverlay: SavedOverlay = {
      id: Date.now().toString(),
      name: overlayName,
      thumbnail,
      elements: overlayElements,
      createdAt: new Date(),
    };

    const updatedOverlays = [...savedOverlays, newOverlay];

    // Try to save to localStorage with error handling
    try {
      const dataToStore = JSON.stringify(updatedOverlays);
      const sizeInMB = (new Blob([dataToStore]).size / 1024 / 1024).toFixed(2);

      console.log(`Storage size: ${sizeInMB}MB`);

      // Check if we're approaching the limit (warn at 4MB)
      if (parseFloat(sizeInMB) > 4) {
        alert(
          `Warning: You're using ${sizeInMB}MB of storage. Consider deleting old overlays to free up space.`
        );
      }

      localStorage.setItem("designOverlays", dataToStore);
      setSavedOverlays(updatedOverlays);
      setOverlayName("");
      alert("Overlay saved successfully!");
    } catch (error) {
      console.error("Storage error:", error);
      if (
        error instanceof DOMException &&
        error.name === "QuotaExceededError"
      ) {
        alert(
          "Storage quota exceeded! Please delete some saved overlays to free up space."
        );
      } else {
        alert("Failed to save overlay. Please try again.");
      }
    }
  };

  const handleApplyOverlay = async (overlay: SavedOverlay) => {
    if (!fabricRef.current) return;

    console.log("Applying overlay:", overlay.name);
    console.log("Elements to apply:", overlay.elements);

    // Clear existing overlay elements (keep base image)
    const objects = fabricRef.current.getObjects();

    // Remove all except base image
    objects.forEach((obj) => {
      if (obj.selectable !== false) {
        fabricRef.current!.remove(obj);
      }
    });

    // Apply each saved element
    for (const element of overlay.elements) {
      try {
        console.log("Processing element:", element);

        // Skip the base product image
        if (element.selectable === false) {
          continue;
        }

        if (
          element.type === "text" ||
          element.type === "i-text" ||
          element.type === "textbox" ||
          element.type === "FabricText"
        ) {
          // Recreate text object
          const text = new FabricText((element.text as string) || "Text", {
            left: (element.left as number) || 200,
            top: (element.top as number) || 200,
            fontSize: (element.fontSize as number) || 30,
            fontFamily: (element.fontFamily as string) || "Arial",
            fontWeight: (element.fontWeight as string) || "normal",
            fontStyle: (element.fontStyle as string) || "normal",
            underline: (element.underline as boolean) || false,
            fill: (element.fill as string) || "#000000",
            angle: (element.angle as number) || 0,
            scaleX: (element.scaleX as number) || 1,
            scaleY: (element.scaleY as number) || 1,
            opacity:
              element.opacity !== undefined ? (element.opacity as number) : 1,
            editable: true,
            selectable: true,
            evented: true,
          });

          fabricRef.current.add(text);
          console.log("Added text:", text.text);
        } else if (element.type === "image" || element.type === "FabricImage") {
          // Handle image
          const imageSrc = element.src as string;
          console.log("Loading image from:", imageSrc);

          if (imageSrc) {
            try {
              // Create new image element
              const imgElement = new window.Image();
              imgElement.crossOrigin = "anonymous";

              await new Promise<void>((resolve, reject) => {
                imgElement.onload = () => resolve();
                imgElement.onerror = () =>
                  reject(new Error("Failed to load image"));
                imgElement.src = imageSrc;
              });

              const fabricImg = new FabricImage(imgElement, {
                left: (element.left as number) || 200,
                top: (element.top as number) || 200,
                angle: (element.angle as number) || 0,
                scaleX: (element.scaleX as number) || 1,
                scaleY: (element.scaleY as number) || 1,
                opacity:
                  element.opacity !== undefined
                    ? (element.opacity as number)
                    : 1,
                selectable: true,
                evented: true,
              });

              fabricRef.current.add(fabricImg);
              console.log("Added image successfully");
            } catch (imgError) {
              console.error("Failed to load image:", imgError);
            }
          }
        }
      } catch (error) {
        console.error("Error applying element:", error);
      }
    }

    fabricRef.current.renderAll();
    setShowPortfolio(false);
    console.log("Overlay application complete");
  };

  const handleDeleteOverlay = (overlayId: string) => {
    const updatedOverlays = savedOverlays.filter((o) => o.id !== overlayId);
    setSavedOverlays(updatedOverlays);
    localStorage.setItem("designOverlays", JSON.stringify(updatedOverlays));
  };

  return (
    <div className="flex h-screen bg-neutral-50">
      {/* Left Panel - Chat */}
      <div className="w-[400px] border-r border-neutral-200 flex flex-col">
        <div className="p-4 border-b border-neutral-200 bg-white">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Products
          </button>
        </div>
        <DesignChat
          onDesignGenerated={handleGeneratedDesign}
          isGenerating={isGenerating}
          setIsGenerating={setIsGenerating}
        />
      </div>

      {/* Center - Canvas */}
      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b border-neutral-200 bg-white flex items-center justify-between">
          <h2 className="text-lg font-semibold">{product.name} Design</h2>
          <Button onClick={handleExport} className="gap-2">
            <Download className="w-4 h-4" />
            Export Design
          </Button>
        </div>

        <div className="flex-1 flex items-center justify-center p-8">
          <div className="bg-white rounded-lg shadow-lg p-4">
            <canvas ref={canvasRef} />
          </div>
        </div>
      </div>

      {/* Right Panel - Tools */}
      <div className="w-[300px] border-l border-neutral-200 bg-white p-6">
        <h3 className="font-semibold mb-6">Design Tools</h3>

        <div className="space-y-4">
          <Button
            onClick={handleAddText}
            variant="outline"
            className="w-full justify-start gap-2"
          >
            <Type className="w-4 h-4" />
            Add Text
          </Button>

          <div>
            <input
              type="file"
              id="file-upload"
              className="hidden"
              accept="image/png,image/jpeg"
              onChange={handleFileUpload}
            />
            <label htmlFor="file-upload">
              <Button
                variant="outline"
                className="w-full justify-start gap-2"
                onClick={() => document.getElementById("file-upload")?.click()}
              >
                <Upload className="w-4 h-4" />
                Upload Image
              </Button>
            </label>
          </div>

          {selectedObject && (
            <Button
              onClick={handleDeleteSelected}
              variant="outline"
              className="w-full justify-start gap-2 text-red-600 hover:text-red-700"
            >
              <Trash2 className="w-4 h-4" />
              Delete Selected
            </Button>
          )}

          <div className="pt-4 border-t border-neutral-200">
            <h4 className="font-medium mb-3">Save Overlay</h4>
            <div className="space-y-2">
              <input
                type="text"
                placeholder="Overlay name..."
                value={overlayName}
                onChange={(e) => setOverlayName(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-200 rounded"
              />
              <Button
                onClick={handleSaveOverlay}
                variant="outline"
                className="w-full justify-start gap-2"
                disabled={!overlayName.trim()}
              >
                <Save className="w-4 h-4" />
                Save Current Overlay
              </Button>
            </div>
          </div>

          <Button
            onClick={() => setShowPortfolio(true)}
            variant="outline"
            className="w-full justify-start gap-2"
          >
            <FolderOpen className="w-4 h-4" />
            View Saved Overlays ({savedOverlays.length})
          </Button>
        </div>

        {selectedObject && (
          <div className="mt-8">
            <h4 className="font-medium mb-4">Selected Object</h4>
            <div className="space-y-3">
              {selectedObject &&
                (selectedObject.type === "text" ||
                  selectedObject.type === "i-text" ||
                  selectedObject.type === "textbox" ||
                  selectedObject.type === "FabricText") && (
                  <>
                    <div>
                      <label className="text-sm text-neutral-600">
                        Text Content
                      </label>
                      <input
                        type="text"
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        value={(selectedObject as any).text || ""}
                        onChange={(e) =>
                          updateObjectProperty("text", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-neutral-200 rounded mt-1"
                      />
                    </div>

                    <div>
                      <label className="text-sm text-neutral-600">
                        Font Size
                      </label>
                      <input
                        type="number"
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        value={(selectedObject as any).fontSize || 30}
                        min="10"
                        max="200"
                        onChange={(e) =>
                          updateObjectProperty(
                            "fontSize",
                            parseInt(e.target.value) || 30
                          )
                        }
                        className="w-full px-3 py-2 border border-neutral-200 rounded mt-1"
                      />
                    </div>

                    <div>
                      <label className="text-sm text-neutral-600">
                        Font Family
                      </label>
                      <select
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        value={(selectedObject as any).fontFamily || "Arial"}
                        onChange={(e) =>
                          updateObjectProperty("fontFamily", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-neutral-200 rounded mt-1"
                      >
                        <option value="Arial">Arial</option>
                        <option value="Helvetica">Helvetica</option>
                        <option value="Times New Roman">Times New Roman</option>
                        <option value="Georgia">Georgia</option>
                        <option value="Verdana">Verdana</option>
                        <option value="Impact">Impact</option>
                        <option value="Comic Sans MS">Comic Sans MS</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm text-neutral-600">
                        Text Color
                      </label>
                      <input
                        type="color"
                        value={(selectedObject.fill as string) || "#000000"}
                        onChange={(e) =>
                          updateObjectProperty("fill", e.target.value)
                        }
                        className="w-full h-10 mt-1"
                      />
                    </div>

                    <div>
                      <label className="text-sm text-neutral-600">
                        Font Style
                      </label>
                      <div className="flex gap-2 mt-1">
                        <button
                          onClick={() =>
                            updateObjectProperty(
                              "fontWeight",
                              // eslint-disable-next-line @typescript-eslint/no-explicit-any
                              (selectedObject as any).fontWeight === "bold"
                                ? "normal"
                                : "bold"
                            )
                          }
                          className={`px-3 py-1 border rounded ${
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            (selectedObject as any).fontWeight === "bold"
                              ? "bg-neutral-900 text-white"
                              : "bg-white"
                          }`}
                        >
                          Bold
                        </button>
                        <button
                          onClick={() =>
                            updateObjectProperty(
                              "fontStyle",
                              // eslint-disable-next-line @typescript-eslint/no-explicit-any
                              (selectedObject as any).fontStyle === "italic"
                                ? "normal"
                                : "italic"
                            )
                          }
                          className={`px-3 py-1 border rounded ${
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            (selectedObject as any).fontStyle === "italic"
                              ? "bg-neutral-900 text-white"
                              : "bg-white"
                          }`}
                        >
                          Italic
                        </button>
                        <button
                          onClick={() =>
                            updateObjectProperty(
                              "underline",
                              // eslint-disable-next-line @typescript-eslint/no-explicit-any
                              !(selectedObject as any).underline
                            )
                          }
                          className={`px-3 py-1 border rounded ${
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            (selectedObject as any).underline
                              ? "bg-neutral-900 text-white"
                              : "bg-white"
                          }`}
                        >
                          Underline
                        </button>
                      </div>
                    </div>
                  </>
                )}

              <div>
                <label className="text-sm text-neutral-600">Opacity</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={(selectedObject.opacity || 1) * 100}
                  onChange={(e) =>
                    updateObjectProperty(
                      "opacity",
                      parseInt(e.target.value) / 100
                    )
                  }
                  className="w-full mt-1"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Portfolio Modal */}
      {showPortfolio && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Saved Overlays</h2>
              <button
                onClick={() => setShowPortfolio(false)}
                className="p-2 hover:bg-neutral-100 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {savedOverlays.length === 0 ? (
              <div className="text-center py-12 text-neutral-500">
                <FolderOpen className="w-12 h-12 mx-auto mb-4" />
                <p>No saved overlays yet</p>
                <p className="text-sm mt-2">
                  Save your current design to reuse it later
                </p>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-4">
                  <p className="text-sm text-neutral-600">
                    {savedOverlays.length} saved overlay
                    {savedOverlays.length !== 1 ? "s" : ""}
                  </p>
                  <Button
                    onClick={() => {
                      if (
                        confirm(
                          "Are you sure you want to delete all saved overlays?"
                        )
                      ) {
                        setSavedOverlays([]);
                        localStorage.removeItem("designOverlays");
                        alert("All overlays cleared!");
                      }
                    }}
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700"
                  >
                    Clear All
                  </Button>
                </div>
                <div className="grid grid-cols-3 gap-4 overflow-y-auto max-h-[60vh]">
                  {savedOverlays.map((overlay) => (
                    <div
                      key={overlay.id}
                      className="border border-neutral-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                    >
                      <div className="relative">
                        <Image
                          src={overlay.thumbnail}
                          alt={overlay.name}
                          width={300}
                          height={160}
                          className="w-full h-40 object-contain bg-neutral-50"
                        />
                        <button
                          onClick={() => handleDeleteOverlay(overlay.id)}
                          className="absolute top-2 right-2 p-1 bg-white rounded shadow hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                      <div className="p-3">
                        <h3 className="font-medium truncate">{overlay.name}</h3>
                        <p className="text-sm text-neutral-500">
                          {new Date(overlay.createdAt).toLocaleDateString()}
                        </p>
                        <Button
                          onClick={() => handleApplyOverlay(overlay)}
                          className="w-full mt-2"
                          size="sm"
                        >
                          Apply Overlay
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Price Modal */}
      {showPriceModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Set Product Price</h3>
            <p className="text-sm text-neutral-600 mb-4">
              Choose your price before creating the product and site.
            </p>
            {blueprintId && (
              <div className="mb-4 space-y-3">
                <h4 className="font-medium">Select Provider and Variants</h4>
                <div>
                  <label className="text-sm text-neutral-700">
                    Print Provider
                  </label>
                  <select
                    className="w-full mt-1 border border-neutral-200 rounded px-3 py-2"
                    value={selectedProviderId ?? ""}
                    onChange={(e) =>
                      setSelectedProviderId(Number(e.target.value) || null)
                    }
                  >
                    {printProviders.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm text-neutral-700">Variants</label>
                  <div className="mt-2 max-h-40 overflow-auto border border-neutral-200 rounded p-2 space-y-1">
                    {variants.length === 0 ? (
                      <div className="text-xs text-neutral-500">
                        No variants available.
                      </div>
                    ) : (
                      variants.map((v) => (
                        <label
                          key={v.id}
                          className="flex items-center gap-2 text-sm"
                        >
                          <input
                            type="checkbox"
                            checked={selectedVariantIds.includes(v.id)}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setSelectedVariantIds((prev) =>
                                checked
                                  ? Array.from(new Set([...prev, v.id]))
                                  : prev.filter((id) => id !== v.id)
                              );
                            }}
                          />
                          <span>{v.title || `Variant ${v.id}`}</span>
                        </label>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-neutral-700">Price</label>
                <span className="font-medium">{formatPrice(priceCents)}</span>
              </div>
              <input
                type="range"
                min={500}
                max={20000}
                step={50}
                value={priceCents}
                onChange={(e) => setPriceCents(parseInt(e.target.value) || 0)}
                className="w-full"
              />
            </div>
            <div className="flex items-center gap-3 mb-2">
              <input
                type="number"
                min={0}
                step={1}
                value={priceCents}
                onChange={(e) =>
                  setPriceCents(Math.max(0, parseInt(e.target.value) || 0))
                }
                className="w-36 px-3 py-2 border border-neutral-200 rounded"
              />
              <span className="text-sm text-neutral-500">Cents</span>
            </div>
            <div className="flex items-center justify-end gap-3 mt-6">
              <Button
                variant="outline"
                onClick={() => setShowPriceModal(false)}
              >
                Cancel
              </Button>
              <Button onClick={confirmCreateSite}>
                Create Site and Product
              </Button>
            </div>
            <div className="mt-4">
              <button
                onClick={() => {
                  if (pendingExportDataUrl) {
                    const link = document.createElement("a");
                    link.download = `${productId}-design.png`;
                    link.href = pendingExportDataUrl;
                    link.click();
                  }
                  setShowPriceModal(false);
                }}
                className="text-xs text-neutral-500 hover:text-neutral-700"
              >
                Or just download the design image
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
