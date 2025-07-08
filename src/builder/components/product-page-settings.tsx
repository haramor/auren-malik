"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Palette, Layout, Eye, Settings } from "lucide-react";

interface ProductPageSettingsProps {
  settings: {
    theme: "minimal" | "modern" | "classic" | "bold";
    backgroundColor: string;
    headerStyle: "simple" | "with-logo" | "branded";
    buttonStyle: "rounded" | "square" | "pill";
    showRatings: boolean;
    showReviews: boolean;
    showSpecs: boolean;
    showRelatedProducts: boolean;
    layout: "side-by-side" | "stacked" | "full-width";
  };
  onUpdate: (settings: ProductPageSettingsProps["settings"]) => void;
  onPreview: () => void;
}

type Settings = ProductPageSettingsProps["settings"];

export function ProductPageSettings({
  settings,
  onUpdate,
  onPreview,
}: ProductPageSettingsProps) {
  const [localSettings, setLocalSettings] = useState(settings);

  const updateSetting = (key: keyof Settings, value: string | boolean) => {
    const newSettings: Settings = {
      ...localSettings,
      [key]: value,
    } as Settings;
    setLocalSettings(newSettings);
    onUpdate(newSettings);
  };

  const themes = [
    {
      value: "minimal",
      label: "Minimal",
      description: "Clean and simple design",
    },
    {
      value: "modern",
      label: "Modern",
      description: "Contemporary with bold elements",
    },
    {
      value: "classic",
      label: "Classic",
      description: "Traditional e-commerce layout",
    },
    { value: "bold", label: "Bold", description: "High contrast and vibrant" },
  ];

  const layouts = [
    {
      value: "side-by-side",
      label: "Side by Side",
      description: "Image and details side by side",
    },
    {
      value: "stacked",
      label: "Stacked",
      description: "Image on top, details below",
    },
    {
      value: "full-width",
      label: "Full Width",
      description: "Large image with details overlay",
    },
  ];

  const headerStyles = [
    {
      value: "simple",
      label: "Simple",
      description: "Just site name and cart",
    },
    {
      value: "with-logo",
      label: "With Logo",
      description: "Logo and navigation",
    },
    {
      value: "branded",
      label: "Branded",
      description: "Full brand header with colors",
    },
  ];

  const buttonStyles = [
    { value: "rounded", label: "Rounded", description: "Soft rounded corners" },
    { value: "square", label: "Square", description: "Sharp corners" },
    { value: "pill", label: "Pill", description: "Fully rounded buttons" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Product Page Settings</h2>
        <Button onClick={onPreview} variant="outline">
          <Eye className="w-4 h-4 mr-2" />
          Preview
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Theme Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5" />
              Theme
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="theme">Select Theme</Label>
              <Select
                value={localSettings.theme}
                onValueChange={(value) => updateSetting("theme", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {themes.map((theme) => (
                    <SelectItem key={theme.value} value={theme.value}>
                      <div>
                        <div className="font-medium">{theme.label}</div>
                        <div className="text-sm text-gray-500">
                          {theme.description}
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="backgroundColor">Background Color</Label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="color"
                  value={localSettings.backgroundColor}
                  onChange={(e) =>
                    updateSetting("backgroundColor", e.target.value)
                  }
                  className="w-10 h-10 border rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={localSettings.backgroundColor}
                  onChange={(e) =>
                    updateSetting("backgroundColor", e.target.value)
                  }
                  className="flex-1 px-3 py-2 border rounded-md"
                  placeholder="#ffffff"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Layout Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layout className="w-5 h-5" />
              Layout
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="layout">Page Layout</Label>
              <Select
                value={localSettings.layout}
                onValueChange={(value) => updateSetting("layout", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {layouts.map((layout) => (
                    <SelectItem key={layout.value} value={layout.value}>
                      <div>
                        <div className="font-medium">{layout.label}</div>
                        <div className="text-sm text-gray-500">
                          {layout.description}
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="headerStyle">Header Style</Label>
              <Select
                value={localSettings.headerStyle}
                onValueChange={(value) => updateSetting("headerStyle", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {headerStyles.map((style) => (
                    <SelectItem key={style.value} value={style.value}>
                      <div>
                        <div className="font-medium">{style.label}</div>
                        <div className="text-sm text-gray-500">
                          {style.description}
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="buttonStyle">Button Style</Label>
              <Select
                value={localSettings.buttonStyle}
                onValueChange={(value) => updateSetting("buttonStyle", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {buttonStyles.map((style) => (
                    <SelectItem key={style.value} value={style.value}>
                      <div>
                        <div className="font-medium">{style.label}</div>
                        <div className="text-sm text-gray-500">
                          {style.description}
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Feature Toggles */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Features
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="showRatings" className="font-medium">
                    Ratings
                  </Label>
                  <p className="text-sm text-gray-500">Show star ratings</p>
                </div>
                <input
                  type="checkbox"
                  id="showRatings"
                  checked={localSettings.showRatings}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    updateSetting("showRatings", e.target.checked)
                  }
                  className="w-4 h-4"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="showReviews" className="font-medium">
                    Reviews
                  </Label>
                  <p className="text-sm text-gray-500">Customer reviews</p>
                </div>
                <input
                  type="checkbox"
                  id="showReviews"
                  checked={localSettings.showReviews}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    updateSetting("showReviews", e.target.checked)
                  }
                  className="w-4 h-4"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="showSpecs" className="font-medium">
                    Specifications
                  </Label>
                  <p className="text-sm text-gray-500">Product specs</p>
                </div>
                <input
                  type="checkbox"
                  id="showSpecs"
                  checked={localSettings.showSpecs}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    updateSetting("showSpecs", e.target.checked)
                  }
                  className="w-4 h-4"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="showRelatedProducts" className="font-medium">
                    Related
                  </Label>
                  <p className="text-sm text-gray-500">Related products</p>
                </div>
                <input
                  type="checkbox"
                  id="showRelatedProducts"
                  checked={localSettings.showRelatedProducts}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    updateSetting("showRelatedProducts", e.target.checked)
                  }
                  className="w-4 h-4"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
