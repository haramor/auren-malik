"use client";

import React, { useEffect, useMemo, useState, useRef } from "react";
import { Package, ExternalLink, FileText, Upload } from "lucide-react";

type SuplifulItem = {
  sku: string;
  name: string;
  catalogUrl: string;
  canvaUrl: string;
  pdfUrl?: string;
};

function parseCsv(text: string): SuplifulItem[] {
  const rows: string[] = [];
  let current = "";
  let inQuotes = false;
  const pushRow = () => {
    const trimmed = current.replace(/\r$/, "");
    if (trimmed.length > 0) rows.push(trimmed);
    current = "";
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      // toggle quotes, handle escaped quotes "" -> "
      if (inQuotes && text[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === "\n" && !inQuotes) {
      pushRow();
    } else {
      current += c;
    }
  }
  pushRow();

  if (rows.length === 0) return [];

  const parseRow = (row: string): string[] => {
    const cols: string[] = [];
    let col = "";
    let quotes = false;
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (ch === '"') {
        if (quotes && row[i + 1] === '"') {
          col += '"';
          i++;
        } else {
          quotes = !quotes;
        }
      } else if (ch === "," && !quotes) {
        cols.push(col);
        col = "";
      } else {
        col += ch;
      }
    }
    cols.push(col);
    return cols.map((s) => s.trim());
  };

  const header = parseRow(rows[0]);
  const idxSku = header.findIndex((h) => /sku/i.test(h));
  const idxName = header.findIndex((h) => /product name/i.test(h));
  const idxCatalog = header.findIndex((h) => /catalog url/i.test(h));
  const idxCanva = header.findIndex((h) => /canva template/i.test(h));
  const idxPdf = header.findIndex((h) => /(pdf|canva\s*pdf)/i.test(h));

  const items: SuplifulItem[] = [];
  for (let r = 1; r < rows.length; r++) {
    const cols = parseRow(rows[r]);
    const get = (i: number) => (i >= 0 && i < cols.length ? cols[i] : "");
    const sku = get(idxSku);
    const name = get(idxName);
    const catalogUrl = get(idxCatalog);
    const canvaUrl = get(idxCanva);
    const pdfUrl = get(idxPdf);
    if (sku || name || catalogUrl || canvaUrl || pdfUrl) {
      items.push({ sku, name, catalogUrl, canvaUrl, pdfUrl });
    }
  }
  return items;
}

interface Props {
  onStartEdit?: (item: SuplifulItem) => void;
}

export default function SuplifulCatalog({ onStartEdit }: Props) {
  const [allItems, setAllItems] = useState<SuplifulItem[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadingPdf, setUploadingPdf] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        // File lives in /public; use encoded path because of spaces and apostrophe
        const csvPath = encodeURI(
          "/Catalog with URL's and Canva Templates.csv"
        );
        const res = await fetch(csvPath, { cache: "force-cache" });
        if (!res.ok) throw new Error(`Failed to load catalog (${res.status})`);
        const text = await res.text();
        const items = parseCsv(text);
        // Merge any locally stored PDF mappings
        const mapped = items.map((it) => {
          try {
            const local = localStorage.getItem(`suplifulPdf:${it.sku}`);
            if (local && !it.pdfUrl) return { ...it, pdfUrl: local };
          } catch {}
          return it;
        });
        setAllItems(mapped);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return allItems;
    const q = query.toLowerCase();
    return allItems.filter(
      (i) => i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q)
    );
  }, [allItems, query]);

  const setPdfForSku = (_sku: string | null) => {
    // Trigger file input click
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (file.type !== "application/pdf") {
      alert("Please select a PDF file");
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert("File size must be less than 10MB");
      return;
    }

    const sku = uploadingPdf;
    if (!sku) return;

    setUploadingPdf(sku);

    try {
      // Convert file to base64
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          // Remove the data:application/pdf;base64, prefix
          const base64Data = result.split(",")[1];
          resolve(base64Data);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      // Store the base64 data in localStorage
      localStorage.setItem(
        `suplifulPdf:${sku}`,
        `data:application/pdf;base64,${base64}`
      );

      // Update the UI
      setAllItems((prev) =>
        prev.map((i) =>
          i.sku === sku
            ? { ...i, pdfUrl: `data:application/pdf;base64,${base64}` }
            : i
        )
      );
    } catch (error) {
      console.error("Error uploading PDF:", error);
      alert("Failed to upload PDF. Please try again.");
    } finally {
      setUploadingPdf(null);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handlePdfButtonClick = (sku: string) => {
    setUploadingPdf(sku);
    setPdfForSku(sku);
  };

  return (
    <div>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf"
        onChange={handleFileUpload}
        style={{ display: "none" }}
      />

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">Supliful Catalog</h2>
      </div>

      <div className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Search by name or SKU..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={() => setQuery("")}
            className="px-3 py-2 rounded-lg border border-neutral-300 hover:bg-neutral-50"
          >
            Clear
          </button>
        </div>
      </div>

      {loading && <div className="text-sm text-neutral-600">Loading…</div>}
      {error && <div className="text-sm text-red-600">Failed: {error}</div>}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-12 text-neutral-500">
          <Package className="w-10 h-10 mx-auto mb-4 text-neutral-300" />
          <p>No items found</p>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <div
            key={`${item.sku}-${item.catalogUrl}`}
            className="border border-neutral-200 rounded-lg p-4 hover:shadow-sm"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-medium text-neutral-900 line-clamp-2">
                {item.name || "Untitled"}
              </h3>
              <span className="text-xs text-neutral-500 ml-2">{item.sku}</span>
            </div>
            <div className="flex gap-2 mt-3">
              {item.catalogUrl && (
                <a
                  href={item.catalogUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
                >
                  <ExternalLink className="w-4 h-4" /> Catalog
                </a>
              )}
              {item.canvaUrl && (
                <a
                  href={item.canvaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  <FileText className="w-4 h-4" /> Canva
                </a>
              )}
              {onStartEdit && item.canvaUrl && (
                <button
                  onClick={() => onStartEdit(item)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded bg-black text-white hover:bg-neutral-800"
                >
                  Edit Label
                </button>
              )}
              {item.pdfUrl ? (
                <a
                  href={item.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded bg-purple-600 text-white hover:bg-purple-700"
                >
                  <FileText className="w-4 h-4" /> PDF
                </a>
              ) : (
                <button
                  onClick={() => handlePdfButtonClick(item.sku)}
                  disabled={uploadingPdf === item.sku}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded border border-neutral-300 hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploadingPdf === item.sku ? (
                    <>
                      <Upload className="w-4 h-4 animate-pulse" /> Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" /> Upload PDF
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
