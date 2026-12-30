import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ImagePlus, Plus, Trash2, Upload, X } from 'lucide-react';
import type { Category, Product, ProductVariation } from '../../types/store';
import { storeService } from '../../services/storeService';

interface ProductFormModalProps {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  product,
  categories,
  onClose,
  onSaved,
}) => {
  const [name, setName] = useState(product?.name || '');
  const [shortDescription, setShortDescription] = useState(product?.short_description || '');
  const [description, setDescription] = useState(product?.description || '');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [discountPrice, setDiscountPrice] = useState(
    product?.discount_price !== null && product?.discount_price !== undefined
      ? String(product.discount_price)
      : ''
  );
  const [categoryId, setCategoryId] = useState(product?.category_id || categories[0]?.id || '');
  const [stock, setStock] = useState(product ? String(product.stock) : '20');
  const [images, setImages] = useState<string[]>(product?.images || []);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [variations, setVariations] = useState<ProductVariation[]>(
    product?.variations || [
      {
        name: 'Size',
        options: [
          { label: 'Small', priceDelta: 0 },
          { label: 'Medium', priceDelta: 15 },
          { label: 'Large', priceDelta: 30 },
        ],
      },
    ]
  );
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? true);
  const [isBestSeller, setIsBestSeller] = useState(product?.is_best_seller ?? false);
  const [isNewArrival, setIsNewArrival] = useState(product?.is_new_arrival ?? true);

  const [uploadingImg, setUploadingImg] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingImg(true);
    try {
      const uploaded: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const url = await storeService.uploadProductImage(files[i]);
        uploaded.push(url);
      }
      setImages((prev) => [...prev, ...uploaded]);
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setImages((prev) => [...prev, imageUrlInput.trim()]);
    setImageUrlInput('');
  };

  const handleAddVariationGroup = () => {
    setVariations((prev) => [...prev, { name: 'Color', options: [{ label: 'Warm Amber', colorHex: '#E89611' }] }]);
  };

  const handleAddVariationOption = (groupIdx: number) => {
    setVariations((prev) =>
      prev.map((g, idx) =>
        idx === groupIdx ? { ...g, options: [...g.options, { label: 'New Option', priceDelta: 0 }] } : g
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanSlug =
        product?.slug ||
        `${name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;

      await storeService.saveProduct({
        id: product?.id,
        name: name.trim(),
        slug: cleanSlug,
        short_description: shortDescription.trim(),
        description: description.trim() || shortDescription.trim(),
        price: Number(price) || 0,
        discount_price: discountPrice.trim() !== '' ? Number(discountPrice) : null,
        category_id: categoryId,
        images: images.length > 0 ? images : ['/images/prod-bed.jpg'],
        variations,
        stock: Math.max(0, Number(stock) || 0),
        is_featured: isFeatured,
        is_best_seller: isBestSeller,
        is_new_arrival: isNewArrival,
        rating: product?.rating ?? 5.0,
        review_count: product?.review_count ?? 0,
      });
      await onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D1508]/50 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#FFF9F0] rounded-[2rem] border border-[#EBDCCB] shadow-2xl p-6 sm:p-8"
      >
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#EBDCCB]">
          <h2 className="font-display text-2xl font-semibold text-[#2D1508]">
            {product ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#F2E6D5] text-[#4A2511] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#4A2511] mb-1.5">Product Name *</label>
              <input
                id="prod-form-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. CloudBouclé Orthopedic Bed"
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2511] mb-1.5">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2511] mb-1.5">Stock Quantity *</label>
              <input
                id="prod-form-stock"
                type="number"
                min="0"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2511] mb-1.5">
                Regular Price ($) *
              </label>
              <input
                id="prod-form-price"
                type="number"
                step="0.01"
                min="0"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="149.00"
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2511] mb-1.5">
                Discounted Price ($) <span className="text-[#9C7358] font-normal">(optional)</span>
              </label>
              <input
                id="prod-form-discount"
                type="number"
                step="0.01"
                min="0"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="119.00"
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#4A2511] mb-1.5">
                Short Summary
              </label>
              <input
                type="text"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="One-line highlight shown on product cards"
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#4A2511] mb-1.5">
                Full Description *
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe materials, care instructions, and sizing..."
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
              />
            </div>
          </div>

          {/* Visibility Toggles */}
          <div className="flex flex-wrap gap-4 p-4 rounded-2xl bg-white border border-[#EFE3D3]">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A2511] cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="accent-[#E89611] w-4 h-4"
              />
              Featured Product
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A2511] cursor-pointer">
              <input
                type="checkbox"
                checked={isBestSeller}
                onChange={(e) => setIsBestSeller(e.target.checked)}
                className="accent-[#E89611] w-4 h-4"
              />
              Best Seller
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A2511] cursor-pointer">
              <input
                type="checkbox"
                checked={isNewArrival}
                onChange={(e) => setIsNewArrival(e.target.checked)}
                className="accent-[#E89611] w-4 h-4"
              />
              New Arrival
            </label>
          </div>

          {/* Multi-Image Uploader */}
          <div className="space-y-3 p-4 rounded-2xl bg-white border border-[#EFE3D3]">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#4A2511]">
              Product Images ({images.length})
            </label>

            <div className="flex flex-wrap gap-3">
              {images.map((img, idx) => (
                <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden border border-[#E2D2BF] group">
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#2D1508]/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}

              <label className="w-20 h-20 rounded-xl border-2 border-dashed border-[#D6C2AA] hover:border-[#E89611] flex flex-col items-center justify-center text-[#7A543E] hover:text-[#E89611] cursor-pointer transition-colors">
                <Upload className="w-5 h-5 mb-1" />
                <span className="text-[10px] font-semibold">{uploadingImg ? '...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2 pt-1">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Or paste an image URL..."
                className="flex-1 px-3.5 py-2 rounded-full bg-[#FAF3E8] border border-[#E2D2BF] text-xs focus:outline-none focus:border-[#E89611]"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#F2E6D5] text-[#4A2511] text-xs font-semibold hover:bg-[#E89611] hover:text-white transition-colors cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" /> Add URL
              </button>
            </div>
          </div>

          {/* Variations Builder */}
          <div className="space-y-3 p-4 rounded-2xl bg-white border border-[#EFE3D3]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-[#4A2511]">
                Sizes, Colors &amp; Variations
              </label>
              <button
                type="button"
                onClick={handleAddVariationGroup}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#D08008] hover:text-[#4A2511] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Variation Group
              </button>
            </div>

            <div className="space-y-3">
              {variations.map((group, gIdx) => (
                <div key={gIdx} className="p-3 rounded-xl bg-[#FAF3E8] border border-[#EBDCCB] space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={group.name}
                      onChange={(e) =>
                        setVariations((prev) =>
                          prev.map((g, idx) => (idx === gIdx ? { ...g, name: e.target.value } : g))
                        )
                      }
                      placeholder="Group name (e.g. Size, Color)"
                      className="px-3 py-1.5 rounded-lg bg-white border border-[#E2D2BF] text-xs font-semibold flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddVariationOption(gIdx)}
                      className="px-3 py-1.5 rounded-lg bg-[#4A2511] text-white text-xs font-semibold cursor-pointer"
                    >
                      + Option
                    </button>
                    <button
                      type="button"
                      onClick={() => setVariations((prev) => prev.filter((_, idx) => idx !== gIdx))}
                      className="p-1.5 text-[#9C7358] hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {group.options.map((opt, oIdx) => (
                      <div key={oIdx} className="flex items-center gap-1.5 bg-white p-1.5 rounded-lg border border-[#E2D2BF]">
                        <input
                          type="text"
                          value={opt.label}
                          onChange={(e) =>
                            setVariations((prev) =>
                              prev.map((g, idx) =>
                                idx === gIdx
                                  ? {
                                      ...g,
                                      options: g.options.map((o, oi) =>
                                        oi === oIdx ? { ...o, label: e.target.value } : o
                                      ),
                                    }
                                  : g
                              )
                            )
                          }
                          placeholder="Label"
                          className="flex-1 min-w-0 px-2 py-1 text-xs focus:outline-none"
                        />
                        <input
                          type="color"
                          title="Optional color swatch"
                          value={opt.colorHex || '#E89611'}
                          onChange={(e) =>
                            setVariations((prev) =>
                              prev.map((g, idx) =>
                                idx === gIdx
                                  ? {
                                      ...g,
                                      options: g.options.map((o, oi) =>
                                        oi === oIdx ? { ...o, colorHex: e.target.value } : o
                                      ),
                                    }
                                  : g
                              )
                            )
                          }
                          className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                        />
                        <input
                          type="number"
                          title="Price delta ($)"
                          value={opt.priceDelta ?? 0}
                          onChange={(e) =>
                            setVariations((prev) =>
                              prev.map((g, idx) =>
                                idx === gIdx
                                  ? {
                                      ...g,
                                      options: g.options.map((o, oi) =>
                                        oi === oIdx ? { ...o, priceDelta: Number(e.target.value) } : o
                                      ),
                                    }
                                  : g
                              )
                            )
                          }
                          className="w-14 px-1.5 py-1 text-xs bg-[#FAF3E8] rounded text-center"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setVariations((prev) =>
                              prev.map((g, idx) =>
                                idx === gIdx
                                  ? { ...g, options: g.options.filter((_, oi) => oi !== oIdx) }
                                  : g
                              )
                            )
                          }
                          className="text-[#9C7358] hover:text-red-600 p-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-full border border-[#E2D2BF] text-xs font-semibold text-[#4A2511] hover:bg-[#F2E6D5] cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="prod-form-save"
              type="submit"
              disabled={saving}
              className="px-8 py-3 rounded-full bg-[#4A2511] text-[#FFF9F0] text-xs font-semibold hover:bg-[#E89611] transition-colors shadow-md cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving...' : product ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
