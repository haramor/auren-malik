import { createContext, useContext } from "react";

export interface ProductDesign {
  customText: string;
  logoUrl: string;
  designPreferences: string;
  imageUrl: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  imageJson: any;
}

export interface DesignModification {
  id: string;
  type: "color" | "add_design" | "add_text";
  prompt?: string;
  color?: string;
  imageUrl?: string;
  timestamp: number;
}

interface DesignContextType {
  currentDesign: ProductDesign;
  setCurrentDesign: (design: ProductDesign) => void;
  productImageUrl: string;
  setProductImageUrl: (url: string) => void;
  isGenerating: boolean;
  setIsGenerating: (generating: boolean) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  imageJson: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setImageJson: (json: any) => void;
  modifications: DesignModification[];
  addModification: (mod: Omit<DesignModification, "id" | "timestamp">) => void;
  clearModifications: () => void;
  baseImageUrl: string;
  setBaseImageUrl: (url: string) => void;
}

export const DesignContext = createContext<DesignContextType | undefined>(
  undefined
);

export const useDesignContext = () => {
  const context = useContext(DesignContext);
  if (!context) {
    throw new Error(
      "useDesignContext must be used within DesignContext.Provider"
    );
  }
  return context;
};
