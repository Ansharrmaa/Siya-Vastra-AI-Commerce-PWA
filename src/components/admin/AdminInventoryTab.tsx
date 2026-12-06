import React, { useMemo, useState } from 'react';
import { Download, Images, Minus, Pencil, Plus, PlusCircle, Save, Search, Trash2, Upload, X } from 'lucide-react';
import { AdminProductDTO, BulkProductUpdateItem } from '@/types/admin';
import { CategoryDTO } from '@/services/productService';

type AudienceFilter = 'ALL' | 'WOMEN' | 'MEN' | 'UNISEX';
type StockFilter = 'ALL' | 'OUT_OF_STOCK' | 'LOW_STOCK' | 'IN_STOCK';

interface AdminInventoryTabProps {
  products: AdminProductDTO[];
  categories: CategoryDTO[];
  adjustingProductId: number | null;
  onAddProduct: () => void;
  onEditProduct: (prod: AdminProductDTO) => void;
  onDeleteProductPrompt: (prodId: number) => void;
  onAdjustStock: (prod: AdminProductDTO, delta: number) => Promise<void>;
  onBulkUpdateProducts?: (items: BulkProductUpdateItem[]) => Promise<void>;
  onExportCsv?: () => Promise<void>;
  onImportCsv?: (csv: string) => Promise<void>;
}

const formatCurrency = (val: number | string | undefined) =>
  `₹${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const AdminInventoryTab: React.FC<AdminInventoryTabProps> = ({
  products,
  categories,
  adjustingProductId,
  onAddProduct,
  onEditProduct,
  onDeleteProductPrompt,
  onAdjustStock,
  onBulkUpdateProducts,
  onExportCsv,
  onImportCsv,
}) => {
  const [search, setSearch] = useState('');
  const [audienceFilter, setAudienceFilter] = useState<AudienceFilter>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [stockFilter, setStockFilter] = useState<StockFilter>('ALL');
  const [bulkEdits, setBulkEdits] = useState<Record<number, { price?: string; stock?: string }>>({});
  const [showCsvImport, setShowCsvImport] = useState(false);
  const [csvText, setCsvText] = useState('');

  const categoryOptions = useMemo(() => {
    const names = new Set<string>();
    categories.forEach((c) => names.add(c.name));
    products.forEach((p) => {
      if (p.categoryName) names.add(p.categoryName);
    });
    return Array.from(names).sort();
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const prodAudience = (p.audience || 'WOMEN').toUpperCase();
      if (audienceFilter !== 'ALL' && prodAudience !== audienceFilter) return false;
      if (categoryFilter !== 'ALL' && p.categoryName !== categoryFilter) return false;

      if (stockFilter === 'OUT_OF_STOCK' && p.stock > 0) return false;
      if (stockFilter === 'LOW_STOCK' && (p.stock <= 0 || p.stock > 5)) return false;
      if (stockFilter === 'IN_STOCK' && p.stock <= 5) return false;

      if (q) {
        const hay = `${p.id} ${p.name} ${p.categoryName} ${p.occasion || ''} ${prodAudience}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, audienceFilter, categoryFilter, stockFilter]);

  const hasActiveFilters =
    search.trim() !== '' ||
    audienceFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    stockFilter !== 'ALL';

  const resetFilters = () => {
    setSearch('');
    setAudienceFilter('ALL');
    setCategoryFilter('ALL');
    setStockFilter('ALL');
  };

  return (
    <section className="glass-surface-elevated rounded-3xl p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-serif font-bold text-slate-900">
            Catalog Inventory & Merchandising
          </h2>
          <p className="text-xs text-slate-500">
            Filter by wardrobe, category, or stock health · Adjust stock inline without leaving the table
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onExportCsv && (
            <button
              type="button"
              onClick={() => void onExportCsv()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-xs font-bold text-[#881337] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          )}
          {onImportCsv && (
            <button
              type="button"
              onClick={() => setShowCsvImport((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-xs font-bold text-[#881337] cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import CSV</span>
            </button>
          )}
          {onBulkUpdateProducts && Object.keys(bulkEdits).length > 0 && (
            <button
              type="button"
              onClick={async () => {
                const payload: BulkProductUpdateItem[] = Object.entries(bulkEdits).map(([id, vals]) => ({
                  id: Number(id),
                  price: vals.price !== undefined && vals.price !== '' ? Number(vals.price) : undefined,
                  stock: vals.stock !== undefined && vals.stock !== '' ? Number(vals.stock) : undefined,
                }));
                await onBulkUpdateProducts(payload);
                setBulkEdits({});
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Bulk ({Object.keys(bulkEdits).length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={onAddProduct}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl btn-maroon-solid text-xs font-bold shadow-sm cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Couture Piece</span>
          </button>
        </div>
      </div>

      {showCsvImport && onImportCsv && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#881337]">
              Bulk CSV Import (columns: id,name,category,audience,occasion,price,stock,description)
            </p>
            <button
              type="button"
              onClick={() => setShowCsvImport(false)}
              className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Close
            </button>
          </div>
          <textarea
            rows={4}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder="id,name,category,audience,occasion,price,stock,description"
            className="w-full rounded-xl border border-rose-200 bg-white p-2.5 text-xs font-mono focus:outline-none focus:border-[#881337]"
          />
          <button
            type="button"
            disabled={!csvText.trim()}
            onClick={async () => {
              await onImportCsv(csvText);
              setCsvText('');
              setShowCsvImport(false);
            }}
            className="px-4 py-2 rounded-xl btn-maroon-solid text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            Run CSV Import
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="rounded-2xl bg-[#faf8f6] border border-rose-100 p-3.5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-rose-900/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU ID, product name, occasion..."
              aria-label="Search inventory products"
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-rose-200/80 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#881337]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear inventory search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="md:col-span-4">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="w-full px-3 py-2 rounded-xl border border-rose-200/80 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#881337]"
            >
              <option value="ALL">All Categories ({categoryOptions.length})</option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value as StockFilter)}
              aria-label="Filter by stock status"
              className="w-full px-3 py-2 rounded-xl border border-rose-200/80 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#881337]"
            >
              <option value="ALL">All Stock Statuses</option>
              <option value="OUT_OF_STOCK">Out of Stock (0)</option>
              <option value="LOW_STOCK">Low Stock (1 – 5)</option>
              <option value="IN_STOCK">Healthy Stock (6+)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'WOMEN', 'MEN', 'UNISEX'] as const).map((aud) => (
              <button
                key={aud}
                type="button"
                onClick={() => setAudienceFilter(aud)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                  audienceFilter === aud
                    ? 'bg-[#881337] text-white shadow-xs'
                    : 'bg-white border border-rose-200 text-slate-600 hover:bg-rose-50 hover:text-[#881337]'
                }`}
              >
                {aud === 'ALL' ? 'All Wardrobes' : aud}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-[11px]">
            <span className="font-semibold text-slate-500">
              Showing <strong className="text-slate-900">{filteredProducts.length}</strong> of{' '}
              {products.length} pieces
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-bold text-[#881337] hover:underline cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-rose-100 rounded-2xl">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="bg-rose-50/90 border-b border-rose-100 text-[10px] uppercase tracking-wider text-slate-600">
            <tr>
              <th className="py-3 px-4 font-bold">Product & Gallery</th>
              <th className="py-3 px-3 font-bold">Category · Audience</th>
              <th className="py-3 px-3 font-bold text-right">Price</th>
              <th className="py-3 px-3 font-bold text-center">Inline Stock Adjust</th>
              <th className="py-3 px-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rose-100/70 bg-white">
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-slate-500 font-medium">
                  No couture items match the selected filters.
                </td>
              </tr>
            ) : (
              filteredProducts.map((p) => {
                const busy = adjustingProductId === p.id;
                const imgCount = p.imageUrls?.length || 0;
                return (
                  <tr key={p.id} className="hover:bg-rose-50/30">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative flex-shrink-0">
                          {p.imageUrls?.[0] ? (
                            <img
                              src={p.imageUrls[0]}
                              alt={p.name}
                              className="w-10 h-12 rounded-xl object-cover border border-rose-100"
                            />
                          ) : (
                            <div className="w-10 h-12 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-400">
                              <Images className="w-4 h-4" />
                            </div>
                          )}
                          {imgCount > 1 && (
                            <span
                              title={`${imgCount} gallery photos`}
                              className="absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded-full bg-slate-900 text-white text-[9px] font-bold"
                            >
                              {imgCount}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="font-semibold text-slate-900 block truncate max-w-[230px]">
                            {p.name}
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[10px]">
                            <span className="text-slate-400">#{p.id}</span>
                            {p.occasion && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200/70 font-semibold">
                                {p.occasion}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <span className="block text-slate-700 font-medium">{p.categoryName}</span>
                      <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-rose-50 text-[#881337] text-[9px] font-bold uppercase">
                        {p.audience || 'WOMEN'}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right font-bold text-[#881337] whitespace-nowrap">
                      {formatCurrency(p.price)}
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          disabled={busy || p.stock <= 0}
                          onClick={() => onAdjustStock(p, -1)}
                          aria-label={`Decrease stock for ${p.name}`}
                          className="p-1.5 rounded-lg border border-rose-200 bg-white text-slate-700 hover:bg-rose-50 disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span
                          className={`min-w-[36px] text-center px-2 py-1 rounded-lg text-[11px] font-extrabold ${
                            p.stock === 0
                              ? 'bg-red-100 text-red-800'
                              : p.stock <= 5
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {p.stock}
                        </span>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onAdjustStock(p, 1)}
                          aria-label={`Increase stock for ${p.name}`}
                          className="p-1.5 rounded-lg border border-rose-200 bg-white text-slate-700 hover:bg-rose-50 disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onAdjustStock(p, 5)}
                          title="Quick Restock +5"
                          className="px-2 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-bold hover:bg-amber-100 disabled:opacity-40 cursor-pointer"
                        >
                          +5
                        </button>
                        {onBulkUpdateProducts && (
                          <input
                            type="number"
                            min={0}
                            aria-label={`Bulk stock ${p.name}`}
                            placeholder="Set"
                            value={bulkEdits[p.id]?.stock ?? ''}
                            onChange={(e) =>
                              setBulkEdits((prev) => ({
                                ...prev,
                                [p.id]: { ...prev[p.id], stock: e.target.value },
                              }))
                            }
                            className="w-12 px-1.5 py-1 rounded-lg border border-slate-200 text-[11px] text-center bg-white"
                          />
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEditProduct(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 text-[#881337] font-bold hover:bg-rose-50 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProductPrompt(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
