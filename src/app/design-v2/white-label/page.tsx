"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import dynamic from "next/dynamic";

const PrintifyCatalog = dynamic(() => import("./_components/PrintifyCatalog"), {
  ssr: false,
});
const SuplifulCatalog = dynamic(() => import("./_components/SuplifulCatalog"), {
  ssr: false,
});

// Product categories based on your existing products
const PRODUCT_CATEGORIES = [
  {
    name: "T-Shirts & Tops",
    products: [
      {
        id: "tshirt-classic",
        name: "Classic T-Shirt",
        baseImage: "/base-products/Tshirt-classic-white.png",
      },
      {
        id: "tshirt-crewneck",
        name: "Crewneck T-Shirt",
        baseImage: "/base-products/Tshirt-crewneck-white.png",
      },
      {
        id: "long-sleeve",
        name: "Long Sleeve Top",
        baseImage: "/base-products/top-longsleeve-white.webp",
      },
      {
        id: "tank-ribbed",
        name: "Ribbed Tank Top",
        baseImage: "/base-products/Tanktop-ribbed classic - white.png",
      },
      {
        id: "tank-square",
        name: "Square Scoop Tank",
        baseImage: "/base-products/Tanktop-ribbed squarescoop - white.png",
      },
      {
        id: "strapless-top",
        name: "Strapless Top",
        baseImage: "/base-products/Strapless-top-white.png",
      },
      {
        id: "tube-top",
        name: "Tube Top",
        baseImage: "/base-products/Top-straplesstube-white.png",
      },
    ],
  },
  {
    name: "Sweatshirts & Hoodies",
    products: [
      {
        id: "hoodie-classic",
        name: "Classic Hoodie",
        baseImage: "/base-products/Hoodie-classic-black.png",
      },
      {
        id: "hoodie-zipper",
        name: "Zipper Hoodie",
        baseImage: "/base-products/Hoodie-zipper-white.png",
      },
      {
        id: "sweatshirt-cropped",
        name: "Cropped Sweatshirt",
        baseImage: "/base-products/Sweatshirt-cropped-heathergray.png",
      },
      {
        id: "cardigan",
        name: "Buttoned Cardigan",
        baseImage: "/base-products/Cardigan-buttoned-grey.png",
      },
    ],
  },
  {
    name: "Bottoms",
    products: [
      {
        id: "sweatpants-classic",
        name: "Classic Sweatpants",
        baseImage: "/base-products/Sweatpants-classic-white.png",
      },
      {
        id: "sweatpants-highwaist",
        name: "High Waist Sweatpants",
        baseImage: "/base-products/Sweatpants-highwaist-grey.png",
      },
      {
        id: "shorts-athletic",
        name: "Athletic Shorts",
        baseImage: "/base-products/Shorts-athletic-black.png",
      },
      {
        id: "shorts-mini",
        name: "Mini Shorts",
        baseImage: "/base-products/Shorts-mini-blue.png",
      },
      {
        id: "leggings-highwaist",
        name: "High Waist Leggings",
        baseImage: "/base-products/Leggings-highwaist-black.png",
      },
      {
        id: "leggings-sport",
        name: "Sport Leggings",
        baseImage: "/base-products/Leggings-sport-blue.png",
      },
      {
        id: "skirt-pleated",
        name: "Pleated Skirt",
        baseImage: "/base-products/Skirt-pleatedshort-black.png",
      },
      {
        id: "skirt-athletic",
        name: "Athletic Skirt",
        baseImage: "/base-products/Skirt-athletic-black-shortsunder.png",
      },
    ],
  },
  {
    name: "Dresses & Swimwear",
    products: [
      {
        id: "dress-sleeveless",
        name: "Sleeveless Dress",
        baseImage: "/base-products/Dress-sleeveless-black.png",
      },
      {
        id: "dress-athletic",
        name: "Athletic Dress",
        baseImage: "/base-products/Sleevelessdress-athletic-black.png",
      },
      {
        id: "swimsuit-onepiece",
        name: "One-Piece Swimsuit",
        baseImage: "/base-products/Swimsuit-onepiece-black.png",
      },
      {
        id: "bikini-top",
        name: "Bikini Top",
        baseImage: "/base-products/Bikinitop-with straps-black.png",
      },
      {
        id: "bikini-bottom",
        name: "Bikini Bottom",
        baseImage: "/base-products/Bikinibottom-stringtie-black.png",
      },
    ],
  },
  {
    name: "Accessories",
    products: [
      {
        id: "cap",
        name: "Baseball Cap",
        baseImage: "/base-products/Baseball-cap-men-white.png",
      },
      {
        id: "tote-bag",
        name: "Canvas Tote Bag",
        baseImage: "/base-products/Tote-canvas-natural.png",
      },
      {
        id: "socks-ribbed",
        name: "Ribbed Socks",
        baseImage: "/base-products/Socks-ribbed-white.png",
      },
      {
        id: "socks-ruffle",
        name: "Ruffle Ankle Socks",
        baseImage: "/base-products/Socks-gray-ruffledankle.png",
      },
      {
        id: "headband-wide",
        name: "Wide Headband",
        baseImage: "/base-products/Headband-black-wide.png",
      },
      {
        id: "hairbow",
        name: "Hair Bow",
        baseImage: "/base-products/Hairbow-white-fabric pleated.png",
      },
      {
        id: "scrunchie",
        name: "Satin Scrunchie",
        baseImage: "/base-products/Scrunchie-satin-blush.png",
      },
    ],
  },
];

export default function WhiteLabelSelectionPage() {
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [useCatalog, setUseCatalog] = useState<boolean>(true);
  const [catalogSource, setCatalogSource] = useState<"printify" | "supliful">(
    "printify"
  );
  const [selectedBlueprintId, setSelectedBlueprintId] = useState<number | null>(
    null
  );
  const router = useRouter();

  const handleProductSelect = (productId: string) => {
    setSelectedProduct(productId);
  };

  const handleContinue = () => {
    if (useCatalog && selectedBlueprintId) {
      router.push(
        `/design-v2/white-label/editor?blueprintId=${selectedBlueprintId}`
      );
      return;
    }
    if (!useCatalog && selectedProduct) {
      router.push(`/design-v2/white-label/editor?product=${selectedProduct}`);
    }
  };

  const handleBack = () => {
    router.push("/design-v2");
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div className="flex items-center gap-4">
            <button
              className={`text-sm px-3 py-1 rounded border ${
                useCatalog
                  ? "bg-blue-50 border-blue-200 text-blue-700"
                  : "bg-white border-neutral-200"
              }`}
              onClick={() => setUseCatalog(true)}
            >
              Catalog
            </button>
            <button
              className={`text-sm px-3 py-1 rounded border ${
                !useCatalog
                  ? "bg-blue-50 border-blue-200 text-blue-700"
                  : "bg-white border-neutral-200"
              }`}
              onClick={() => setUseCatalog(false)}
            >
              Base Library
            </button>
            {useCatalog && (
              <div className="ml-4 flex items-center gap-2">
                <button
                  className={`text-xs px-2 py-1 rounded border ${
                    catalogSource === "printify"
                      ? "bg-blue-50 border-blue-200 text-blue-700"
                      : "bg-white border-neutral-200"
                  }`}
                  onClick={() => setCatalogSource("printify")}
                >
                  Printify
                </button>
                <button
                  className={`text-xs px-2 py-1 rounded border ${
                    catalogSource === "supliful"
                      ? "bg-blue-50 border-blue-200 text-blue-700"
                      : "bg-white border-neutral-200"
                  }`}
                  onClick={() => setCatalogSource("supliful")}
                >
                  Supliful
                </button>
              </div>
            )}
          </div>
          <Button
            onClick={handleContinue}
            disabled={
              (useCatalog && !selectedBlueprintId) ||
              (!useCatalog && !selectedProduct)
            }
          >
            Continue
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {useCatalog ? (
          catalogSource === "printify" ? (
            <PrintifyCatalog
              onSelect={(bp) => {
                setSelectedBlueprintId(bp.id);
                const firstImg =
                  Array.isArray(bp.images) && bp.images.length > 0
                    ? bp.images[0]
                    : "";
                const q = firstImg
                  ? `&img=${encodeURIComponent(firstImg)}`
                  : "";
                router.push(
                  `/design-v2/white-label/editor?blueprintId=${bp.id}${q}`
                );
              }}
            />
          ) : (
            <SuplifulCatalog
              onStartEdit={(item) => {
                // Open Canva in a new tab with instruction
                if (item.canvaUrl) window.open(item.canvaUrl, "_blank", "noopener");
                const msg =
                  "1) In Canva, export the label as PDF (Print)\n2) Return here and upload the PDF to map it to this SKU.";
                alert(msg);
                // Prompt for PDF upload via file input
                const input = document.createElement("input");
                input.type = "file";
                input.accept = "application/pdf";
                input.onchange = async () => {
                  const file = input.files?.[0];
                  if (!file) return;
                  try {
                    // Convert PDF first page to an image using browser canvas via pdf.js is heavy.
                    // For now, upload the PDF to our uploads endpoint which returns a CDN URL/
                    const form = new FormData();
                    form.append("file", file);
                    const res = await fetch("/api/printify/uploads/upload", {
                      method: "POST",
                      body: form,
                    });
                    if (!res.ok) {
                      const e = await res.json().catch(() => ({}));
                      throw new Error(e.error || "Upload failed");
                    }
                    const data = await res.json();
                    // Store PDF URL mapping
                    try {
                      localStorage.setItem(`suplifulPdf:${item.sku}`, data?.cdnUrl || data?.preview_url || "");
                    } catch {}
                    alert("PDF uploaded. We will now create a product using this artwork.");
                    // Create a basic site+product using existing flow with this image URL (cdn/preview)
                    const imageUrl = data?.cdnUrl || data?.preview_url;
                    if (imageUrl) {
                      await fetch("/api/design-v2/export-product-site", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          imageUrl,
                          productTitle: `${item.name} Label`,
                          siteTitle: `${item.name} Store`,
                          template: "ecomm",
                          priceCents: 2999,
                          category: "other",
                        }),
                      });
                    }
                  } catch (err) {
                    console.error(err);
                    alert(`Failed to upload/create: ${err}`);
                  }
                };
                input.click();
              }}
            />
          )
        ) : (
          <div>
            {PRODUCT_CATEGORIES.map((category) => (
              <div key={category.name} className="mb-12">
                <h2 className="text-xl font-semibold mb-6">{category.name}</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {category.products.map((product) => (
                    <button
                      key={product.id}
                      onClick={() => handleProductSelect(product.id)}
                      className={`
                        bg-white rounded-lg p-4 border-2 transition-all
                        ${
                          selectedProduct === product.id
                            ? "border-blue-500 shadow-md"
                            : "border-neutral-200 hover:border-neutral-300"
                        }
                      `}
                    >
                      <div className="aspect-square mb-3 bg-neutral-50 rounded flex items-center justify-center">
                        <Image
                          src={product.baseImage}
                          alt={product.name}
                          width={200}
                          height={200}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "/api/placeholder/200/200";
                          }}
                        />
                      </div>
                      <p className="font-medium text-sm">{product.name}</p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
