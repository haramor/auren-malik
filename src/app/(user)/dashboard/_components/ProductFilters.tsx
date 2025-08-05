"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Filter } from "lucide-react";
import { Site } from "@/lib/api";

interface ProductFiltersProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedSite: string;
  setSelectedSite: (site: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  sites: Site[];
}

const categoryOptions = [
  { value: "all", label: "All Categories" },
  { value: "apparel", label: "Apparel" },
  { value: "accessories", label: "Accessories" },
  { value: "electronics", label: "Electronics" },
  { value: "home-garden", label: "Home & Garden" },
  { value: "sports-fitness", label: "Sports & Fitness" },
  { value: "books-media", label: "Books & Media" },
  { value: "art-crafts", label: "Art & Crafts" },
  { value: "beauty-health", label: "Beauty & Health" },
  { value: "toys-games", label: "Toys & Games" },
  { value: "other", label: "Other" },
];

export default function ProductFilters({
  searchQuery,
  setSearchQuery,
  selectedSite,
  setSelectedSite,
  selectedCategory,
  setSelectedCategory,
  sites,
}: ProductFiltersProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg mb-6">
      <div className="p-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Search */}
          <div className="flex-1 min-w-64">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Site Filter */}
          <div className="min-w-48">
            <Select value={selectedSite} onValueChange={setSelectedSite}>
              <SelectTrigger>
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by site" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sites</SelectItem>
                {sites.map((site) => (
                  <SelectItem key={site.id} value={site.id}>
                    {site.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Category Filter */}
          <div className="min-w-48">
            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger>
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}
