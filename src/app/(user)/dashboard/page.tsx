"use client";

import { useState, useEffect } from "react";
import { Site, builderAPI } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, Eye, Globe, AlertTriangle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useCurrentUser from "@/hooks/useCurrentUser";

export default function DashboardPage() {
  const user = useCurrentUser();
  const _router = useRouter();
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [siteToDelete, setSiteToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Create site form state
  const [newSite, setNewSite] = useState({
    title: "",
    subdomain: "",
    template: "ecomm" as
      | "ecomm"
      | "fashion"
      | "skincare"
      | "fitness"
      | "performance"
      | "tavi"
      | "minimalist"
      | "drinks"
      | "portfolio"
      | "business"
      | "blog",
    description: "",
    primaryColor: "#000000",
    secondaryColor: "#ffffff",
  });

  // Subdomain validation state
  const [subdomainValidation, setSubdomainValidation] = useState({
    checking: false,
    available: null as boolean | null,
    error: null as string | null,
  });

  useEffect(() => {
    if (user) {
      loadSites();
    }
  }, [user]);

  // Debounced subdomain checking
  useEffect(() => {
    if (!newSite.subdomain || newSite.subdomain.length < 2) {
      setSubdomainValidation({ checking: false, available: null, error: null });
      return;
    }

    const timeoutId = setTimeout(async () => {
      setSubdomainValidation({ checking: true, available: null, error: null });

      try {
        const result = await builderAPI.checkSubdomainAvailability(
          newSite.subdomain
        );
        setSubdomainValidation({
          checking: false,
          available: result.available,
          error: result.error || null,
        });
      } catch (_error) {
        setSubdomainValidation({
          checking: false,
          available: false,
          error: "Failed to check availability",
        });
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timeoutId);
  }, [newSite.subdomain]);

  const loadSites = async () => {
    try {
      setLoading(true);
      setError(null);
      const sitesData = await builderAPI.getSites();
      setSites(sitesData);
    } catch (err) {
      setError("Failed to load sites");
      console.error("Error loading sites:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSite = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check subdomain availability before submitting
    if (subdomainValidation.available === false) {
      setError("Please choose an available subdomain");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await builderAPI.createSite(newSite);
      setShowCreateForm(false);
      setNewSite({
        title: "",
        subdomain: "",
        template: "ecomm" as
          | "ecomm"
          | "fashion"
          | "skincare"
          | "fitness"
          | "performance"
          | "tavi"
          | "minimalist"
          | "drinks"
          | "portfolio"
          | "business"
          | "blog",
        description: "",
        primaryColor: "#000000",
        secondaryColor: "#ffffff",
      });
      setSubdomainValidation({ checking: false, available: null, error: null });
      await loadSites();
    } catch (err: unknown) {
      // Handle specific subdomain conflict error
      if (
        err instanceof Error &&
        (err.message.includes("Subdomain already exists") ||
          err.message.includes("400"))
      ) {
        setError(
          "This subdomain is already taken. Please choose a different one."
        );
        setSubdomainValidation({
          checking: false,
          available: false,
          error: "Subdomain already taken",
        });
      } else {
        setError("Failed to create site");
      }
      console.error("Error creating site:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSite = (siteId: string, siteName: string) => {
    setSiteToDelete({ id: siteId, name: siteName });
    setShowDeleteModal(true);
  };

  const confirmDeleteSite = async () => {
    if (!siteToDelete) return;

    try {
      setLoading(true);
      await builderAPI.deleteSite(siteToDelete.id);
      await loadSites();
      setShowDeleteModal(false);
      setSiteToDelete(null);
    } catch (err) {
      setError("Failed to delete site");
      console.error("Error deleting site:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePublishSite = async (siteId: string, currentStatus: boolean) => {
    try {
      setLoading(true);
      await builderAPI.updateSite(siteId, { isPublished: !currentStatus });
      await loadSites();
    } catch (err) {
      setError("Failed to update site");
      console.error("Error updating site:", err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-4">
            Please sign in to access the dashboard
          </h2>
          <Link href="/auth/login" className="text-blue-600 hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      {/* <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-2xl font-semibold text-gray-800">
                Dashboard
              </h1>
              <p className="text-sm text-gray-600">Welcome back, {user.name}</p>
            </div>
            <div className="flex items-center gap-4">
              
            </div>
          </div>
        </div>
      </header> */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div>
            {/* <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-600">Welcome back, {user.name}</p> */}
          </div>
          <div className="flex items-center gap-4">
            <Button
              onClick={() => setShowCreateForm(true)}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              New Site
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        {/* Create Site Form */}
        {showCreateForm && (
          <div className="mb-8 bg-white p-6 rounded-lg shadow-sm border">
            <h2 className="text-lg font-semibold mb-4">Create New Site</h2>
            <form onSubmit={handleCreateSite} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Site Title
                  </label>
                  <input
                    type="text"
                    value={newSite.title}
                    onChange={(e) =>
                      setNewSite({ ...newSite, title: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    placeholder="My Awesome Site"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subdomain
                  </label>
                  <div className="relative">
                    <div className="flex">
                      <input
                        type="text"
                        value={newSite.subdomain}
                        onChange={(e) =>
                          setNewSite({
                            ...newSite,
                            subdomain: e.target.value.toLowerCase(),
                          })
                        }
                        className={`flex-1 px-3 py-2 border rounded-l-md pr-10 ${
                          subdomainValidation.available === false
                            ? "border-red-300 focus:border-red-500"
                            : subdomainValidation.available === true
                            ? "border-green-300 focus:border-green-500"
                            : "border-gray-300 focus:border-blue-500"
                        }`}
                        placeholder="mysite"
                        pattern="[a-z0-9-]+"
                        required
                      />
                      <span className="px-3 py-2 bg-gray-100 border border-l-0 border-gray-300 rounded-r-md text-gray-600">
                        .tryelevyn.com
                      </span>
                    </div>

                    {/* Validation indicators */}
                    {/* <div className="absolute right-20 top-1/2 transform -translate-y-1/2">
                      {subdomainValidation.checking && (
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-300 border-t-blue-600"></div>
                      )}
                      {!subdomainValidation.checking && subdomainValidation.available === true && (
                        <svg className="h-4 w-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                      {!subdomainValidation.checking && subdomainValidation.available === false && (
                        <svg className="h-4 w-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      )}
                    </div> */}
                  </div>

                  {/* Validation messages */}
                  {newSite.subdomain.length >= 2 && (
                    <div className="mt-1 text-sm">
                      {subdomainValidation.checking && (
                        <span className="text-gray-500">
                          Checking availability...
                        </span>
                      )}
                      {!subdomainValidation.checking &&
                        subdomainValidation.available === true && (
                          <span className="text-green-600">✓ Available</span>
                        )}
                      {!subdomainValidation.checking &&
                        subdomainValidation.available === false && (
                          <span className="text-red-600">
                            ✗ {subdomainValidation.error || "Not available"}
                          </span>
                        )}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Template
                </label>
                <select
                  value={newSite.template}
                  onChange={(e) =>
                    setNewSite({
                      ...newSite,
                      template: e.target.value as
                        | "ecomm"
                        | "fashion"
                        | "skincare"
                        | "fitness"
                        | "performance"
                        | "tavi"
                        | "minimalist"
                        | "portfolio"
                        | "business"
                        | "blog",
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                >
                  <optgroup label="E-commerce Templates">
                    <option value="ecomm">E-commerce (Generic)</option>
                    <option value="fashion">Fashion Store</option>
                    <option value="skincare">Beauty & Wellness</option>
                    <option value="fitness">Fitness Store</option>
                    <option value="performance">Performance</option>
                    <option value="tavi">Tavi</option>
                    <option value="minimalist">Minimalist</option>
                    <option value="drinks">Drinks & Beverages</option>
                  </optgroup>
                  <optgroup label="Business Templates">
                    <option value="portfolio">Portfolio</option>
                    <option value="business">Business Services</option>
                    <option value="blog">Blog</option>
                  </optgroup>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Choose a template that best fits your website's purpose
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={newSite.description}
                  onChange={(e) =>
                    setNewSite({ ...newSite, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  rows={3}
                  placeholder="Brief description of your site"
                />
              </div>

              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={
                    loading ||
                    subdomainValidation.checking ||
                    subdomainValidation.available === false ||
                    !newSite.subdomain ||
                    newSite.subdomain.length < 2
                  }
                >
                  {loading ? "Creating..." : "Create Site"}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Sites Grid */}
        {loading && sites.length === 0 ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading your sites...</p>
          </div>
        ) : sites.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🚀</div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              No sites yet
            </h2>
            <p className="text-gray-600 mb-6">
              Create your first site to get started
            </p>
            <Button onClick={() => setShowCreateForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Site
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sites.map((site) => (
              <div
                key={site.id}
                className="bg-white rounded-lg shadow-sm border overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {site.title}
                      </h3>
                      <p className="text-sm text-gray-600 flex items-center">
                        <Globe className="w-4 h-4 mr-1" />
                        {site.isPublished ? (
                          <a
                            href={`https://${site.subdomain}.tryelevyn.com`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline text-blue-600"
                          >
                            {site.subdomain}.tryelevyn.com
                          </a>
                        ) : (
                          <span className="text-gray-500">
                            {site.subdomain}.tryelevyn.com
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          site.isPublished
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {site.isPublished ? "Published" : "Draft"}
                      </span>
                    </div>
                  </div>

                  {site.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {site.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    {/* <span className="capitalize">{site.template}</span> */}
                    <span>{site.pageCount || 0} pages</span>
                  </div>
                </div>

                <div className="px-6 py-3 bg-gray-50 border-t flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Link href={`/dashboard/sites/${site.id}`}>
                      <Button size="sm" variant="outline">
                        <Edit className="w-4 h-4 mr-1" />
                        Manage
                      </Button>
                    </Link>
                    {site.isPublished && (
                      <a
                        href={`https://${site.subdomain}.tryelevyn.com`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        handlePublishSite(site.id, site.isPublished)
                      }
                      disabled={loading}
                    >
                      {site.isPublished ? "Unpublish" : "Publish"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteSite(site.id, site.title)}
                      disabled={loading}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <DialogTitle className="text-lg font-semibold text-gray-900">
                  Delete Site
                </DialogTitle>
              </div>
            </div>
            <DialogDescription className="text-gray-600">
              Are you sure you want to delete "{siteToDelete?.name}"? This
              action cannot be undone and will permanently remove your site and
              all its data.
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="outline"
              onClick={() => setShowDeleteModal(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDeleteSite}
              disabled={loading}
              className="bg-red-600 hover:bg-red-700"
            >
              {loading ? "Deleting..." : "Delete Site"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
