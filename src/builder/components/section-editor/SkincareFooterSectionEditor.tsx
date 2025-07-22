import { useState, useEffect } from "react";
import { SkincareFooterSection } from "@/types/builder";
import { ImageUpload } from "@/components/ui/image-upload";

interface SkincareFooterSectionEditorProps {
  section: SkincareFooterSection;
  onUpdate: (section: SkincareFooterSection) => void;
}

export default function SkincareFooterSectionEditor({
  section,
  onUpdate,
}: SkincareFooterSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Company Name
        </label>
        <input
          type="text"
          value={localSection.companyName || ""}
          onChange={(e) => {
            const updated = { ...localSection, companyName: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Glow Beauty"
        />
      </div>
      <div>
        <ImageUpload
          value={localSection.logo?.src || ""}
          onChange={(url) => {
            const updated = {
              ...localSection,
              logo: {
                ...localSection.logo,
                src: url,
                alt: localSection.logo?.alt || "Logo",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          label="Logo Image (optional)"
          className="h-16"
          heightClass="h-12"
          maxSizeMB={5}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          value={localSection.description || ""}
          onChange={(e) => {
            const updated = { ...localSection, description: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Nurturing your skin with nature's finest ingredients."
        />
      </div>
      
      <div className="space-y-4">
        <h4 className="text-sm font-medium text-gray-700">Social Media Handles</h4>
        
        <div>
          <label className="flex items-center mb-2">
            <input
              type="checkbox"
              checked={(localSection as any).showInstagram !== false}
              onChange={(e) => {
                const updated = { 
                  ...localSection, 
                  showInstagram: e.target.checked 
                } as any;
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Show Instagram</span>
          </label>
          <input
            type="text"
            value={(localSection as any).instagramHandle || ""}
            onChange={(e) => {
              const updated = { 
                ...localSection, 
                instagramHandle: e.target.value 
              } as any;
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="@yourbrand"
          />
        </div>
        
        <div>
          <label className="flex items-center mb-2">
            <input
              type="checkbox"
              checked={(localSection as any).showTwitter !== false}
              onChange={(e) => {
                const updated = { 
                  ...localSection, 
                  showTwitter: e.target.checked 
                } as any;
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Show Twitter</span>
          </label>
          <input
            type="text"
            value={(localSection as any).twitterHandle || ""}
            onChange={(e) => {
              const updated = { 
                ...localSection, 
                twitterHandle: e.target.value 
              } as any;
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="@yourbrand"
          />
        </div>
        
        <div>
          <label className="flex items-center mb-2">
            <input
              type="checkbox"
              checked={(localSection as any).showFacebook !== false}
              onChange={(e) => {
                const updated = { 
                  ...localSection, 
                  showFacebook: e.target.checked 
                } as any;
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Show Facebook</span>
          </label>
          <input
            type="text"
            value={(localSection as any).facebookHandle || ""}
            onChange={(e) => {
              const updated = { 
                ...localSection, 
                facebookHandle: e.target.value 
              } as any;
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="yourbrand"
          />
        </div>
      </div>
      
      <div className="space-y-4">
        <h4 className="text-sm font-medium text-gray-700">Contact Information</h4>
        
        <div>
          <label className="flex items-center mb-2">
            <input
              type="checkbox"
              checked={(localSection as any).showEmail !== false}
              onChange={(e) => {
                const updated = { 
                  ...localSection, 
                  showEmail: e.target.checked 
                } as any;
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Show Email</span>
          </label>
          <input
            type="email"
            value={(localSection as any).email || ""}
            onChange={(e) => {
              const updated = { 
                ...localSection, 
                email: e.target.value 
              } as any;
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="contact@yourbrand.com"
          />
        </div>
        
        <div>
          <label className="flex items-center mb-2">
            <input
              type="checkbox"
              checked={(localSection as any).showPhone !== false}
              onChange={(e) => {
                const updated = { 
                  ...localSection, 
                  showPhone: e.target.checked 
                } as any;
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Show Phone</span>
          </label>
          <input
            type="tel"
            value={(localSection as any).phone || ""}
            onChange={(e) => {
              const updated = { 
                ...localSection, 
                phone: e.target.value 
              } as any;
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="(555) 123-4567"
          />
        </div>
        
        <div>
          <label className="flex items-center mb-2">
            <input
              type="checkbox"
              checked={(localSection as any).showLocation !== false}
              onChange={(e) => {
                const updated = { 
                  ...localSection, 
                  showLocation: e.target.checked 
                } as any;
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Show Location</span>
          </label>
          <input
            type="text"
            value={(localSection as any).location || ""}
            onChange={(e) => {
              const updated = { 
                ...localSection, 
                location: e.target.value 
              } as any;
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="New York, NY"
          />
        </div>
      </div>
      
      <div className="space-y-4">
        <h4 className="text-sm font-medium text-gray-700">Legal Links</h4>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Privacy Policy
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={(localSection as any).privacyText || "Privacy Policy"}
              onChange={(e) => {
                const updated = { 
                  ...localSection, 
                  privacyText: e.target.value 
                } as any;
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="Privacy Policy"
            />
            <input
              type="text"
              value={(localSection as any).privacyLink || "/privacy"}
              onChange={(e) => {
                const updated = { 
                  ...localSection, 
                  privacyLink: e.target.value 
                } as any;
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="/privacy"
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Terms of Service
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={(localSection as any).termsText || "Terms of Service"}
              onChange={(e) => {
                const updated = { 
                  ...localSection, 
                  termsText: e.target.value 
                } as any;
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="Terms of Service"
            />
            <input
              type="text"
              value={(localSection as any).termsLink || "/terms"}
              onChange={(e) => {
                const updated = { 
                  ...localSection, 
                  termsLink: e.target.value 
                } as any;
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="/terms"
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Refund Policy
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={(localSection as any).refundText || "Refund Policy"}
              onChange={(e) => {
                const updated = { 
                  ...localSection, 
                  refundText: e.target.value 
                } as any;
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="Refund Policy"
            />
            <input
              type="text"
              value={(localSection as any).refundLink || "/refund"}
              onChange={(e) => {
                const updated = { 
                  ...localSection, 
                  refundLink: e.target.value 
                } as any;
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="/refund"
            />
          </div>
        </div>
      </div>
    </div>
  );
}