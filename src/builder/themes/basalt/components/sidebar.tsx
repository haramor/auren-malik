interface BasaltSidebarProps {
  categories?: Array<{
    id: string;
    label: string;
  }>;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  title?: string;
  className?: string;
}

const BasaltSidebar = ({
  categories = [
    { id: "all", label: "All" },
    { id: "face", label: "Face" },
    { id: "body", label: "Body" },
  ],
  selectedCategory,
  onCategoryChange,
  title = "Shop",
  className = "",
}: BasaltSidebarProps) => {
  return (
    <aside className={`w-32 flex-shrink-0 ${className}`}>
      <div className="sticky top-8">
        <div className="text-xs font-medium text-muted-foreground mb-6 tracking-wider uppercase">
          {title}
        </div>
        <nav className="space-y-4">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => onCategoryChange(category.id)}
              className={`category-link block text-left ${
                selectedCategory === category.id ? "active" : ""
              }`}
            >
              {category.label}
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default BasaltSidebar;
