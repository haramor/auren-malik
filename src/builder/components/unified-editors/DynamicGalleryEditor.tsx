import { Label } from "@/components/ui/label";
import { ImageEditor } from "./ImageEditor";

interface GalleryImage {
  id: string;
  src: string;
  alt: string;
}

interface DynamicGalleryEditorProps {
  label?: string;
  value?: GalleryImage[];
  onChange: (images: GalleryImage[]) => void;
  className?: string;
  addButtonText?: string;
}

export function DynamicGalleryEditor({ 
  label = "Gallery Images", 
  value: images = [], 
  onChange, 
  className,
  addButtonText = "+ Add Image"
}: DynamicGalleryEditorProps) {
  const handleImageChange = (index: number, imageUrl: string) => {
    const currentImages = images || [];
    const newImages = [...currentImages];
    newImages[index] = { ...newImages[index], src: imageUrl };
    onChange(newImages);
  };

  const handleAltChange = (index: number, altText: string) => {
    const currentImages = images || [];
    const newImages = [...currentImages];
    newImages[index] = { ...newImages[index], alt: altText };
    onChange(newImages);
  };

  const addImage = () => {
    console.log("Add image clicked", { currentImages: images });
    const newId = Date.now().toString();
    const currentImages = Array.isArray(images) ? images : [];
    const newImages = [...currentImages, { id: newId, src: "", alt: "" }];
    console.log("New images array:", newImages);
    onChange(newImages);
  };

  const removeImage = (index: number) => {
    const currentImages = images || [];
    onChange(currentImages.filter((_, i) => i !== index));
  };

  return (
    <div className={className}>
      <Label className="block text-sm font-medium text-gray-700 mb-4">
        {label}
      </Label>
      <div className="space-y-4">
        {images && images.map((image, index) => (
          <div key={image.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
            <div className="flex items-start justify-between">
              <h4 className="text-sm font-medium text-gray-700">Image {index + 1}</h4>
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-600 hover:text-red-700 rounded text-sm font-medium transition-colors cursor-pointer"
                title="Remove image"
              >
                Remove
              </button>
            </div>
            
            <ImageEditor
              label="Upload Image"
              imageUrl={image.src}
              altText={image.alt}
              onImageChange={(url) => handleImageChange(index, url)}
              onAltChange={(alt) => handleAltChange(index, alt)}
              showAltText={true}
            />
          </div>
        ))}
        
        <div className="pt-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addImage();
            }}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors cursor-pointer"
          >
            {addButtonText}
          </button>
        </div>
      </div>
    </div>
  );
}