import { Label } from "@/components/ui/label";

interface NavigationLink {
  name: string;
  href: string;
  external?: boolean;
}

interface NavigationLinksEditorProps {
  label: string;
  links: NavigationLink[];
  onChange: (links: NavigationLink[]) => void;
  className?: string;
  addButtonText?: string;
}

export function NavigationLinksEditor({ 
  label, 
  links, 
  onChange, 
  className,
  addButtonText = "+ Add Navigation Link"
}: NavigationLinksEditorProps) {
  const handleLinkChange = (index: number, field: keyof NavigationLink, value: string | boolean) => {
    const newLinks = [...links];
    newLinks[index] = { ...newLinks[index], [field]: value };
    onChange(newLinks);
  };

  const addLink = () => {
    onChange([...links, { name: "", href: "", external: false }]);
  };

  const removeLink = (index: number) => {
    onChange(links.filter((_, i) => i !== index));
  };

  return (
    <div className={className}>
      <Label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </Label>
      <div className="space-y-2">
        {links.map((link, index) => (
          <div key={index} className="flex gap-2">
            <input
              type="text"
              value={link.name}
              onChange={(e) => handleLinkChange(index, 'name', e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="Link name (e.g., About)"
            />
            <input
              type="text"
              value={link.href}
              onChange={(e) => handleLinkChange(index, 'href', e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="/about or https://..."
            />
            <button
              type="button"
              onClick={() => removeLink(index)}
              className="px-2 py-2 text-red-600 hover:text-red-700"
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addLink}
          className="text-sm text-blue-600 hover:text-blue-700"
        >
          {addButtonText}
        </button>
      </div>
    </div>
  );
}