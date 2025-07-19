"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import useCurrentUser from "@/hooks/useCurrentUser";
import { builderAPI, Site, Page } from "@/lib/api";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus, Edit, FileText, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ImageUpload } from "@/components/ui/image-upload";

export default function SiteDetailsPage({
  params,
}: {
  params: Promise<{ siteId: string }>;
}) {
  // Resolve the siteId from the promise without using React's experimental `use`.
  const [siteId, setSiteId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    params.then((p) => {
      if (isMounted) setSiteId(p.siteId);
    });
    return () => {
      isMounted = false;
    };
  }, [params]);

  const router = useRouter();
  const user = useCurrentUser();
  const [site, setSite] = useState<Site | null>(null);
  const [loading, setLoading] = useState(true);
  const [_showCreatePageForm, setShowCreatePageForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDeletePage = async (pageId: string, pageTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${pageTitle}"?`)) return;
    // TODO: Implement page deletion
    // console.log("Delete page:", pageId);
  };

  const loadSite = useCallback(
    async (id: string) => {
      if (!user || !id) return;

      // Add debugging information
      // console.log("🔍 Loading site:", {
      //   siteId: id,
      //   userId: user.id,
      //   userEmail: user.email,
      // });

      try {
        const siteData = await builderAPI.getSite(id);
        // console.log("🔍 Site loaded successfully:", {
        //   siteId: id,
        //   siteTitle: siteData.title,
        // });
        setSite(siteData);
      } catch (error) {
        // console.error("🔍 Failed to load site:", {
        //   siteId: id,
        //   userId: user.id,
        //   error: error instanceof Error ? error.message : "Unknown error",
        //   stack: error instanceof Error ? error.stack : undefined,
        // });

        // Don't automatically redirect on error - show error state instead
        // This helps debug production issues
        setError(
          `Failed to load site: ${
            error instanceof Error ? error.message : "Unknown error"
          }`
        );

        // Only redirect if it's a 401/403 authentication error
        if (
          error instanceof Error &&
          (error.message.includes("401") ||
            error.message.includes("403") ||
            error.message.includes("Unauthorized"))
        ) {
          // console.log("🔍 Redirecting due to authentication error");
          router.push("/dashboard");
        }
      } finally {
        setLoading(false);
      }
    },
    [user, router]
  );

  // const handleSetHomePage = async (pageId: string) => {
  //   try {
  //     setLoading(true)
  //     // First, unset any existing home page
  //     if (site?.pages) {
  //       for (const page of site.pages) {
  //         if (page.isHomePage && page._id !== pageId) {
  //           await builderAPI.updatePage(page._id, { isHomePage: false })
  //         }
  //       }
  //     }
  //     // Set the new home page
  //     await builderAPI.updatePage(pageId, { isHomePage: true })
  //     // Reload the site data
  //     await loadSite()
  //   } catch (err) {
  //     console.error('Error setting home page:', err)
  //   } finally {
  //     setLoading(false)
  //   }
  // }

  useEffect(() => {
    if (siteId) {
      loadSite(siteId);
    }
  }, [siteId, loadSite]);

  if (!user) {
    router.push("/auth/signin");
    return null;
  }

  if (loading || !siteId) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p>Loading site...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold mb-4 text-red-600">
            Error Loading Site
          </h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="space-y-3">
            <Button
              onClick={() => {
                setError(null);
                if (siteId) loadSite(siteId);
              }}
              className="w-full"
            >
              Try Again
            </Button>
            <Link href="/dashboard">
              <Button variant="outline" className="w-full">
                ← Back to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!site) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Site not found</h1>
          <Link href="/dashboard">
            <Button>← Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              href="/dashboard"
              className="text-blue-600 hover:underline mb-2 inline-block"
            >
              ← Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">{site.title}</h1>
            <p className="text-gray-600 mt-1">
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
          <div className="flex gap-3">
            <Link href={`/dashboard/sites/${siteId!}/builder`}>
              <Button>Edit Site</Button>
            </Link>
            {site.isPublished && (
              <a
                href={`https://${site.subdomain}.tryelevyn.com`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline">View Live Site</Button>
              </a>
            )}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Quick Actions column (skinnier) */}
          <div className="w-full lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <Link
                  href={`/dashboard/sites/${siteId!}/builder`}
                  className="block"
                >
                  <Button className="w-full justify-start">
                    🎨 Edit Design
                  </Button>
                </Link>
                <Link
                  href={`/dashboard/sites/${siteId!}/products`}
                  className="block"
                >
                  <Button variant="outline" className="w-full justify-start">
                    📦 Manage Products
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Site Information/Pages column (move this to the right) */}
          <div className="flex-1">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">Site Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <p className="font-medium">
                    {site.isPublished ? (
                      <span className="text-green-600">Published</span>
                    ) : (
                      <span className="text-gray-600">Draft</span>
                    )}
                  </p>
                </div>
                {/* Site Logo Upload */}
                <div>
                  <p className="text-sm text-gray-600 mb-1">Site Logo</p>
                  <ImageUpload
                    label="Upload Logo"
                    value={site.logo?.src || ""}
                    onChange={async (url) => {
                      await builderAPI.updateSite(site.id, {
                        logo: {
                          src: url,
                          alt: site.logo?.alt || site.title + " logo",
                        },
                      });
                      // Reload site data to reflect new logo
                      loadSite(site.id);
                    }}
                    onRemove={async () => {
                      await builderAPI.updateSite(site.id, {
                        logo: { src: "", alt: "" },
                      });
                      loadSite(site.id);
                    }}
                    accept="image/*"
                    maxSizeMB={2}
                    heightClass="h-24"
                  />
                  {/* {site.logo?.src && (
                    <p className="text-xs text-gray-500 mt-1">
                      Displayed in your site header/footer
                    </p>
                  )} */}
                </div>
                {/* <div>
                  <p className="text-sm text-gray-600">Template</p>
                  <p className="font-medium capitalize">{site.template}</p>
                </div> */}
                <div>
                  <p className="text-sm text-gray-600">Created</p>
                  <p className="font-medium">
                    {new Date(site.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Pages</p>
                  <p className="font-medium">{site.pages?.length || 0} pages</p>
                </div>
              </div>
              {site.description && (
                <div className="mt-4">
                  <p className="text-sm text-gray-600">Description</p>
                  <p className="mt-1">{site.description}</p>
                </div>
              )}
            </div>

            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Pages</h2>
                <Button onClick={() => setShowCreatePageForm(true)} size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Page
                </Button>
              </div>

              <div className="mb-6 p-4 border border-dashed border-gray-300 rounded-lg bg-gray-50">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">
                      Product Page Template
                    </h3>
                    <p className="text-sm text-gray-600">
                      Customize how all product pages look
                    </p>
                  </div>
                  <Link
                    href={`/dashboard/sites/${siteId!}/product-page-builder`}
                  >
                    <Button variant="outline" size="sm">
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Template
                    </Button>
                  </Link>
                </div>
              </div>

              {site.pages && site.pages.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No pages yet. Create your first page to get started.
                </p>
              ) : (
                <div className="space-y-3">
                  {site.pages?.map((page: Page) => (
                    <div
                      key={page.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                          <FileText className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-medium">{page.title}</h3>
                          <p className="text-sm text-gray-500">/{page.slug}</p>
                        </div>
                        {page.isHomePage && (
                          <Badge variant="secondary">Home</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/dashboard/sites/${siteId!}/builder?pageId=${
                            page.id
                          }`}
                        >
                          <Button variant="outline" size="sm">
                            <Edit className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeletePage(page.id, page.title)}
                          disabled={loading}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
