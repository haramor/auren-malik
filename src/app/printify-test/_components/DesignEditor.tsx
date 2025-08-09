"use client";

import React, {
  useEffect,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";
import Image from "next/image";
import {
  Canvas,
  FabricImage,
  FabricText,
  Object as FabricObject,
} from "fabric";
import { ArrowLeft, Upload, Type, X, Check } from "lucide-react";

interface DesignElement {
  id: string;
  type: "text" | "image";
  content: string;
  x: number;
  y: number;
  scale: number;
  angle: number;
  opacity: number;
  properties?: Record<string, unknown>;
}

interface DesignEditorProps {
  onDesignComplete: (elements: DesignElement[]) => void;
  onBack: () => void;
  onNext?: () => void;
  onImageUploaded?: (image: {
    id: string;
    previewUrl: string;
    fileName: string;
    file?: File;
  }) => void;
  productImage?: string;
  productName?: string;
  uploadedImages?: Array<{
    id: string;
    previewUrl: string;
    fileName: string;
    file?: File;
  }>;
}

export type DesignEditorHandle = {
  addExternalImage: (imageUrl: string) => void;
};

function DesignEditorInternal(
  {
    onDesignComplete,
    onBack,
    onNext: _onNext,
    onImageUploaded,
    productImage = "/base-products/tshirt-classic.png",
    productName = "T-Shirt",
    uploadedImages = [],
  }: DesignEditorProps,
  ref: React.Ref<DesignEditorHandle>
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const [selectedObject, setSelectedObject] = useState<FabricObject | null>(
    null
  );
  const [designElements, setDesignElements] = useState<DesignElement[]>([]);
  const [isAddingImage, setIsAddingImage] = useState(false);

  // Update object properties and trigger re-render
  const updateObjectProperty = (property: string, value: unknown) => {
    if (selectedObject && fabricRef.current) {
      selectedObject.set(property, value);
      selectedObject.dirty = true;
      fabricRef.current.requestRenderAll();
    }
  };

  // Initialize canvas
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = new Canvas(canvasRef.current, {
      width: 600,
      height: 600,
      backgroundColor: "#f5f5f5",
    });

    fabricRef.current = canvas;

    // Load product base image
    FabricImage.fromURL(productImage, {
      crossOrigin: "anonymous",
    })
      .then((img) => {
        if (!img || !img.width || !img.height) {
          console.error("Failed to load image:", productImage);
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
        console.error("Error loading product image:", error, productImage);
      });

    // Set up canvas event listeners
    canvas.on("selection:created", (e) => {
      const selected = e.selected?.[0] || null;
      setSelectedObject(selected);
    });

    canvas.on("selection:updated", (e) => {
      const selected = e.selected?.[0] || null;
      setSelectedObject(selected);
    });

    canvas.on("selection:cleared", () => {
      setSelectedObject(null);
    });

    // Update design elements when objects change
    canvas.on("object:modified", updateDesignElements);
    canvas.on("object:added", updateDesignElements);
    canvas.on("object:removed", updateDesignElements);

    return () => {
      canvas.dispose();
    };
  }, [productImage]);

  // Update design elements from canvas
  const updateDesignElements = () => {
    if (!fabricRef.current) return;

    const elements: DesignElement[] = [];
    const objects = fabricRef.current.getObjects();

    for (const obj of objects) {
      if (
        obj.type === "text" ||
        obj.type === "i-text" ||
        obj.type === "textbox"
      ) {
        const textObj = obj as FabricText;
        elements.push({
          id:
            ((obj as unknown as Record<string, unknown>).name as string) || "",
          type: "text",
          content: textObj.text || "",
          x: obj.left || 0,
          y: obj.top || 0,
          scale: obj.scaleX || 1,
          angle: obj.angle || 0,
          opacity: obj.opacity || 1,
          properties: {
            fontSize: textObj.fontSize,
            fontFamily: textObj.fontFamily,
            fontWeight: textObj.fontWeight,
            fontStyle: textObj.fontStyle,
            underline: textObj.underline,
            fill: obj.fill,
          },
        });
      } else if (obj.type === "image") {
        const imageObj = obj as FabricImage;
        elements.push({
          id:
            ((obj as unknown as Record<string, unknown>).name as string) || "",
          type: "image",
          content:
            ((imageObj as unknown as Record<string, unknown>).src as string) ||
            "",
          x: obj.left || 0,
          y: obj.top || 0,
          scale: obj.scaleX || 1,
          angle: obj.angle || 0,
          opacity: obj.opacity || 1,
        });
      }
    }

    setDesignElements(elements);
  };

  // Add text to canvas
  const handleAddText = () => {
    if (!fabricRef.current) return;

    const textCount = fabricRef.current
      .getObjects()
      .filter(
        (obj) =>
          obj.type === "text" || obj.type === "i-text" || obj.type === "textbox"
      ).length;
    const text = new FabricText("Your Text Here", {
      left: 250,
      top: 250,
      fontSize: 30,
      fill: "#000000",
      fontFamily: "Arial",
      editable: true,
      selectable: true,
      evented: true,
      name: `text-${textCount}`, // Set unique name
    });

    fabricRef.current.add(text);
    fabricRef.current.setActiveObject(text);
    fabricRef.current.renderAll();
  };

  // Add image to canvas
  const handleAddImage = async (imageUrl: string) => {
    if (!fabricRef.current) return;

    console.log("Adding image to canvas:", imageUrl);
    setIsAddingImage(true);

    try {
      const img = await FabricImage.fromURL(imageUrl, {
        crossOrigin: "anonymous",
      });

      if (!img || !img.width || !img.height) {
        console.error("Failed to create fabric image - no dimensions");
        setIsAddingImage(false);
        return;
      }

      console.log("Image loaded successfully:", img.width, "x", img.height);

      const imageCount = fabricRef.current
        .getObjects()
        .filter((obj) => obj.type === "image").length;
      img.set({
        left: 200,
        top: 200,
        scaleX: 0.5,
        scaleY: 0.5,
        selectable: true,
        evented: true,
        name: `image-${imageCount}`, // Set unique name
      });

      fabricRef.current.add(img);
      fabricRef.current.setActiveObject(img);
      fabricRef.current.renderAll();

      console.log("Image added to canvas successfully");

      // Update design elements after adding image
      updateDesignElements();
    } catch (error) {
      console.error("Error adding image to canvas:", error);
      alert("Failed to load image. Please try again.");
    } finally {
      setIsAddingImage(false);
    }
  };

  // Expose imperative API to parent (CreateTab) to add images directly from chat
  useImperativeHandle(ref, () => ({
    addExternalImage: (imageUrl: string) => {
      void handleAddImage(imageUrl);
    },
  }));

  // Handle file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      // Create a local URL for the file
      const localUrl = URL.createObjectURL(file);

      // Add the image to the canvas immediately
      handleAddImage(localUrl);

      // Notify parent component about the new uploaded image
      if (onImageUploaded) {
        onImageUploaded({
          id: `local-${Date.now()}`, // Temporary ID
          previewUrl: localUrl,
          fileName: file.name,
          file: file, // Store the actual file
        });
      }

      // Clear the file input
      e.target.value = "";
    } catch (error) {
      console.error("Error processing file:", error);
      alert(`Failed to process image: ${error}`);
    }
  };

  // Delete selected object
  const handleDeleteSelected = () => {
    if (!fabricRef.current || !selectedObject) return;

    fabricRef.current.remove(selectedObject);
    fabricRef.current.renderAll();
    setSelectedObject(null);
  };

  // Complete design and extract data
  const handleCompleteDesign = async () => {
    if (!fabricRef.current) return;

    // Update design elements one final time
    updateDesignElements();

    try {
      // Upload individual design elements to Printify
      const uploadedElements = [];

      for (const element of designElements) {
        if (element.type === "image") {
          // For image elements, we need to extract the image from the canvas
          // and upload it to Printify
          const formData = new FormData();

          // Get the image object from Fabric.js
          const fabricObject = fabricRef.current
            .getObjects()
            .find(
              (obj) =>
                (obj as unknown as Record<string, unknown>).name === element.id
            );

          if (fabricObject && fabricObject.type === "image") {
            // Export the image object as a data URL
            const imageDataURL = fabricObject.toDataURL({
              format: "png",
              quality: 1,
              multiplier: 2,
            });

            // Convert to blob
            const response = await fetch(imageDataURL);
            const blob = await response.blob();

            // Create file with proper name
            const fileName = `element-${element.id}.png`;
            const file = new File([blob], fileName, { type: "image/png" });

            formData.append("file", file);

            const uploadResponse = await fetch("/api/printify/uploads/upload", {
              method: "POST",
              body: formData,
            });

            if (!uploadResponse.ok) {
              const errorData = await uploadResponse.json();
              throw new Error(
                errorData.error ||
                  `Failed to upload design element ${element.id}`
              );
            }

            const uploadData = await uploadResponse.json();
            console.log(`Uploaded element ${element.id}:`, uploadData);

            // Update element with Printify URL
            uploadedElements.push({
              ...element,
              content: uploadData.preview_url || uploadData.url, // Use Printify URL
              printifyId: uploadData.id, // Store Printify ID
            });
          } else {
            // If we can't find the object, use the original content
            uploadedElements.push(element);
          }
        } else {
          // Text elements don't need uploading
          uploadedElements.push(element);
        }
      }

      console.log("All design elements processed:", uploadedElements);

      // Pass the uploaded design elements to parent (no composite image needed)
      onDesignComplete(uploadedElements);
    } catch (error) {
      console.error("Error completing design:", error);
      alert(`Failed to complete design: ${error}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Design Your {productName}
          </h3>
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        </div>
        <p className="text-sm text-gray-600 mb-6">
          Drag, resize, and position your design elements on the product. You
          can add text and upload images.
        </p>

        {/* Design Canvas */}
        <div className="flex justify-center mb-6">
          <div className="bg-white rounded-lg shadow-lg p-4 border">
            <canvas ref={canvasRef} />
          </div>
        </div>

        {/* Uploaded Images */}
        {uploadedImages.length > 0 && (
          <div className="mb-6">
            <h4 className="font-medium text-gray-900 mb-3">
              Uploaded Images {isAddingImage && "(Adding...)"}
            </h4>
            <div className="grid grid-cols-4 gap-3">
              {uploadedImages.map((image) => (
                <div
                  key={image.id}
                  className={`relative group cursor-pointer border-2 border-gray-200 rounded-lg overflow-hidden hover:border-blue-500 transition-colors ${
                    isAddingImage ? "opacity-50 pointer-events-none" : ""
                  }`}
                  onClick={() => {
                    if (!isAddingImage) {
                      console.log("Clicked on uploaded image:", image.fileName);
                      handleAddImage(image.previewUrl);
                    }
                  }}
                >
                  <div className="w-full h-20 relative">
                    <Image
                      src={image.previewUrl}
                      alt={image.fileName}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="p-2 bg-white">
                    <p className="text-xs text-gray-600 truncate">
                      {image.fileName}
                    </p>
                    <p className="text-xs text-blue-600">
                      {isAddingImage ? "Adding..." : "Click to add to design"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Design Tools */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={handleAddText}
            className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Type className="w-4 h-4" />
            Add Text
          </button>

          <div>
            <input
              type="file"
              id="file-upload"
              className="hidden"
              accept="image/png,image/jpeg"
              onChange={handleFileUpload}
            />
            <label htmlFor="file-upload">
              <button className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors cursor-pointer">
                <Upload className="w-4 h-4" />
                Upload More Images
              </button>
            </label>
          </div>

          {selectedObject && (
            <button
              onClick={handleDeleteSelected}
              className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
            >
              <X className="w-4 h-4" />
              Delete Selected
            </button>
          )}
        </div>

        {/* Selected Object Properties */}
        {selectedObject && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h4 className="font-medium text-gray-900 mb-3">
              Selected Object Properties
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600">X Position</label>
                <input
                  type="number"
                  value={Math.round(selectedObject.left || 0)}
                  onChange={(e) =>
                    updateObjectProperty("left", parseInt(e.target.value) || 0)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">Y Position</label>
                <input
                  type="number"
                  value={Math.round(selectedObject.top || 0)}
                  onChange={(e) =>
                    updateObjectProperty("top", parseInt(e.target.value) || 0)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">Scale</label>
                <input
                  type="number"
                  step="0.1"
                  value={selectedObject.scaleX || 1}
                  onChange={(e) => {
                    const scale = parseFloat(e.target.value) || 1;
                    updateObjectProperty("scaleX", scale);
                    updateObjectProperty("scaleY", scale);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">Rotation</label>
                <input
                  type="number"
                  value={Math.round(selectedObject.angle || 0)}
                  onChange={(e) =>
                    updateObjectProperty("angle", parseInt(e.target.value) || 0)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded mt-1"
                />
              </div>
            </div>

            {/* Text-specific properties */}
            {selectedObject.type === "text" ||
              selectedObject.type === "i-text" ||
              (selectedObject.type === "textbox" && (
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="text-sm text-gray-600">
                      Text Content
                    </label>
                    <input
                      type="text"
                      value={(selectedObject as FabricText).text || ""}
                      onChange={(e) =>
                        updateObjectProperty("text", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded mt-1"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-gray-600">Font Size</label>
                      <input
                        type="number"
                        value={(selectedObject as FabricText).fontSize || 30}
                        min="10"
                        max="200"
                        onChange={(e) =>
                          updateObjectProperty(
                            "fontSize",
                            parseInt(e.target.value) || 30
                          )
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">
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
                  </div>

                  {/* Font family selection */}
                  <div>
                    <label className="text-sm text-gray-600">Font Family</label>
                    <select
                      value={
                        (selectedObject as FabricText).fontFamily || "Arial"
                      }
                      onChange={(e) =>
                        updateObjectProperty("fontFamily", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded mt-1"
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

                  {/* Style toggles */}
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        updateObjectProperty(
                          "fontWeight",
                          ((selectedObject as FabricText)
                            .fontWeight as string) === "bold"
                            ? "normal"
                            : "bold"
                        )
                      }
                      className={`px-3 py-1 border rounded ${
                        ((selectedObject as FabricText)
                          .fontWeight as string) === "bold"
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
                          ((selectedObject as FabricText)
                            .fontStyle as string) === "italic"
                            ? "normal"
                            : "italic"
                        )
                      }
                      className={`px-3 py-1 border rounded ${
                        ((selectedObject as FabricText).fontStyle as string) ===
                        "italic"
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
                          !(selectedObject as FabricText).underline
                        )
                      }
                      className={`px-3 py-1 border rounded ${
                        (selectedObject as FabricText).underline
                          ? "bg-neutral-900 text-white"
                          : "bg-white"
                      }`}
                    >
                      Underline
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* Design Elements Summary */}
        {designElements.length > 0 && (
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <h4 className="font-medium text-gray-900 mb-3">
              Design Elements ({designElements.length})
            </h4>
            <div className="space-y-2">
              {designElements.map((element, index) => (
                <div
                  key={element.id}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="capitalize">
                    {element.type} {index + 1}
                  </span>
                  <span className="text-gray-600">
                    X: {Math.round(element.x)}, Y: {Math.round(element.y)},
                    Scale: {element.scale.toFixed(1)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between">
          <button
            onClick={onBack}
            className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
          >
            Back
          </button>
          <button
            onClick={handleCompleteDesign}
            disabled={designElements.length === 0}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            Complete Design
          </button>
        </div>
      </div>
    </div>
  );
}

const DesignEditor = forwardRef<DesignEditorHandle, DesignEditorProps>(
  DesignEditorInternal
);

export default DesignEditor;
