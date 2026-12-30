import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Check,
  Database,
  DollarSign,
  Edit3,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingCart,
  Trash2,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { storeService } from '../services/storeService';
import { clearRuntimeSupabaseConfig, getSupabaseConfig, saveRuntimeSupabaseConfig } from '../lib/supabase';
import type { Category, Order, OrderStatus, Product, SiteSettings } from '../types/store';
import { ProductFormModal } from '../components/admin/ProductFormModal';

type AdminTab = 'overview' | 'products' | 'categories' | 'orders' | 'cms' | 'supabase';

export const AdminDashboardPage: React.FC = () => {
  const { isAdmin, logout, user } = useAuth();
  const { products, categories, siteSettings, isSupabaseLive, refreshStore, getCategoryById } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchProd, setSearchProd] = useState('');

  // Product Modal
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductModal, setShowProductModal] = useState(false);

  // Category Form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catImg, setCatImg] = useState('/images/prod-bed.jpg');

  // CMS Form
  const [cmsForm, setCmsForm] = useState<SiteSettings>(siteSettings);
  const [cmsSaved, setCmsSaved] = useState(false);

  // Supabase Form
  const existingSb = getSupabaseConfig();
  const [sbUrl, setSbUrl] = useState(existingSb.url);
  const [sbKey, setSbKey] = useState(existingSb.anonKey);
  const [sbMsg, setSbMsg] = useState('');

  useEffect(() => {
    setCmsForm(siteSettings);
  }, [siteSettings]);

  const loadOrders = async () => {
    const data = await storeService.getOrders();
    setOrders(data);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const totalSales = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  const uniqueCustomers = new Map<string, { name: string; email: string; phone: string; orders: number; spent: number }>();
  for (const o of orders) {
    const key = o.customer_email.toLowerCase();
    const prev = uniqueCustomers.get(key);
    uniqueCustomers.set(key, {
      name: o.customer_name,
      email: o.customer_email,
      phone: o.customer_phone,
      orders: (prev?.orders || 0) + 1,
      spent: (prev?.spent || 0) + o.total,
    });
  }

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchProd.toLowerCase()) ||
      (getCategoryById(p.category_id)?.name || '').toLowerCase().includes(searchProd.toLowerCase())
  );

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Delete this product from your live store?')) return;
    await storeService.deleteProduct(id);
    await refreshStore();
  };

  const handleQuickToggle = async (prod: Product, field: 'is_featured' | 'is_best_seller') => {
    await storeService.saveProduct({
      ...prod,
      [field]: !prod[field],
    });
    await refreshStore();
  };

  const handleQuickPriceUpdate = async (prod: Product, newPrice: number, newDiscount: number | null) => {
    await storeService.saveProduct({
      ...prod,
      price: newPrice,
      discount_price: newDiscount,
    });
    await refreshStore();
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    await storeService.saveCategory({
      name: catName.trim(),
      slug: catName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: catDesc.trim(),
      image_url: catImg.trim() || '/images/prod-bed.jpg',
      display_order: categories.length + 1,
    });
    setCatName('');
    setCatDesc('');
    await refreshStore();
  };

  const handleDeleteCategory = async (cat: Category) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    await storeService.deleteCategory(cat.id);
    await refreshStore();
  };

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    await storeService.updateOrderStatus(orderId, status);
    await loadOrders();
  };

  const handleSaveCms = async (e: React.FormEvent) => {
    e.preventDefault();
    await storeService.saveSiteSettings(cmsForm);
    await refreshStore();
    setCmsSaved(true);
    setTimeout(() => setCmsSaved(false), 2500);
  };

  const handleConnectSupabase = async (e: React.FormEvent) => {
    e.preventDefault();
    saveRuntimeSupabaseConfig(sbUrl, sbKey);
    await refreshStore();
    setSbMsg('Supabase credentials saved! Refreshing store data from Supabase.');
  };

  const handleDisconnectSupabase = async () => {
    clearRuntimeSupabaseConfig();
    setSbUrl('');
    setSbKey('');
    await refreshStore();
    setSbMsg('Switched back to Local Persistence mode.');
  };

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'products', label: 'Products & Pricing', icon: <Package className="w-4 h-4" /> },
    { id: 'categories', label: 'Categories', icon: <FolderTree className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders & Customers', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'cms', label: 'Website Content', icon: <Settings className="w-4 h-4" /> },
    { id: 'supabase', label: 'Supabase Setup', icon: <Database className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#EBDCCB]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-3xl font-semibold text-[#2D1508]">
              Pawflect Admin Studio
            </h1>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                isSupabaseLive
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-[#FDE8C4] text-[#4A2511]'
              }`}
            >
              {isSupabaseLive ? 'Supabase Live' : 'Local Storage Mode'}
            </span>
          </div>
          <p className="text-xs text-[#7A543E] mt-1">
            Signed in as {user?.email} · Changes update your live storefront immediately.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E2D2BF] text-xs font-semibold text-[#4A2511] hover:border-[#E89611]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Live Store</span>
          </Link>
          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#4A2511] text-[#FFF9F0] text-xs font-semibold hover:bg-red-700 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Tabs + Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3 space-y-1.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              id={`admin-tab-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === item.id
                  ? 'bg-[#4A2511] text-[#FFF9F0] shadow-sm'
                  : 'bg-white text-[#4A2511] border border-[#EFE3D3] hover:border-[#E89611]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </aside>

        <main className="lg:col-span-9">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white rounded-3xl p-6 border border-[#EFE3D3]">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#7A543E]">
                    <span>Total Sales</span>
                    <DollarSign className="w-4 h-4 text-[#E89611]" />
                  </div>
                  <p className="font-display text-3xl font-bold text-[#2D1508] mt-2">
                    ${totalSales.toFixed(2)}
                  </p>
                </div>

                <div className="bg-white rounded-3xl p-6 border border-[#EFE3D3]">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#7A543E]">
                    <span>Total Orders</span>
                    <ShoppingCart className="w-4 h-4 text-[#E89611]" />
                  </div>
                  <p className="font-display text-3xl font-bold text-[#2D1508] mt-2">
                    {orders.length}
                  </p>
                </div>

                <div className="bg-white rounded-3xl p-6 border border-[#EFE3D3]">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#7A543E]">
                    <span>Active Products</span>
                    <Package className="w-4 h-4 text-[#E89611]" />
                  </div>
                  <p className="font-display text-3xl font-bold text-[#2D1508] mt-2">
                    {products.length}
                  </p>
                </div>

                <div className="bg-white rounded-3xl p-6 border border-[#EFE3D3]">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#7A543E]">
                    <span>Customers</span>
                    <Users className="w-4 h-4 text-[#E89611]" />
                  </div>
                  <p className="font-display text-3xl font-bold text-[#2D1508] mt-2">
                    {uniqueCustomers.size}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-[#EFE3D3]">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-xl font-semibold text-[#2D1508]">
                    Quick Actions
                  </h2>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => {
                      setEditingProduct(null);
                      setShowProductModal(true);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#E89611] text-white text-xs font-semibold hover:bg-[#D08008] transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Product</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="px-5 py-3 rounded-full bg-[#FAF3E8] border border-[#E2D2BF] text-[#4A2511] text-xs font-semibold hover:border-[#E89611] cursor-pointer"
                  >
                    Manage Orders ({orders.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('cms')}
                    className="px-5 py-3 rounded-full bg-[#FAF3E8] border border-[#E2D2BF] text-[#4A2511] text-xs font-semibold hover:border-[#E89611] cursor-pointer"
                  >
                    Edit Homepage Banner
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS & PRICING */}
          {activeTab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-[#9C7358] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchProd}
                    onChange={(e) => setSearchProd(e.target.value)}
                    placeholder="Search products..."
                    className="w-full pl-9 pr-4 py-2.5 rounded-full bg-white border border-[#E2D2BF] text-xs focus:outline-none focus:border-[#E89611]"
                  />
                </div>
                <button
                  id="admin-add-product-btn"
                  onClick={() => {
                    setEditingProduct(null);
                    setShowProductModal(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#4A2511] text-[#FFF9F0] text-xs font-semibold hover:bg-[#E89611] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Product</span>
                </button>
              </div>

              <div className="bg-white rounded-3xl border border-[#EFE3D3] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#FAF3E8] border-b border-[#EBDCCB] text-[11px] uppercase tracking-wider text-[#7A543E]">
                        <th className="py-3.5 px-4">Product</th>
                        <th className="py-3.5 px-4">Price</th>
                        <th className="py-3.5 px-4">Stock</th>
                        <th className="py-3.5 px-4">Badges</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F6ECDC] text-sm">
                      {filteredProducts.map((prod) => (
                        <tr key={prod.id} className="hover:bg-[#FFF9F0]/70">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={prod.images[0] || '/images/prod-bed.jpg'}
                                alt={prod.name}
                                className="w-12 h-12 rounded-xl object-cover bg-[#FAF3E8] shrink-0"
                              />
                              <div>
                                <p className="font-semibold text-[#2D1508]">{prod.name}</p>
                                <p className="text-xs text-[#9C7358]">
                                  {getCategoryById(prod.category_id)?.name || 'Uncategorized'}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                className="w-18 px-2 py-1 rounded-lg bg-[#FAF3E8] border border-[#E2D2BF] text-xs font-semibold"
                                defaultValue={prod.discount_price ?? prod.price}
                                title="Edit selling price"
                                onBlur={(e) => {
                                  const val = Number(e.target.value);
                                  if (!isNaN(val) && val >= 0) {
                                    if (prod.discount_price !== null) {
                                      handleQuickPriceUpdate(prod, prod.price, val);
                                    } else {
                                      handleQuickPriceUpdate(prod, val, null);
                                    }
                                  }
                                }}
                              />
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                prod.stock > 5
                                  ? 'bg-emerald-50 text-emerald-800'
                                  : prod.stock > 0
                                  ? 'bg-amber-50 text-amber-800'
                                  : 'bg-red-50 text-red-700'
                              }`}
                            >
                              {prod.stock} in stock
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                onClick={() => handleQuickToggle(prod, 'is_featured')}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                                  prod.is_featured
                                    ? 'bg-[#E89611] text-white'
                                    : 'bg-[#F2E6D5] text-[#7A543E]'
                                }`}
                              >
                                Featured
                              </button>
                              <button
                                onClick={() => handleQuickToggle(prod, 'is_best_seller')}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                                  prod.is_best_seller
                                    ? 'bg-[#4A2511] text-white'
                                    : 'bg-[#F2E6D5] text-[#7A543E]'
                                }`}
                              >
                                Best Seller
                              </button>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => {
                                  setEditingProduct(prod);
                                  setShowProductModal(true);
                                }}
                                className="p-2 rounded-full hover:bg-[#F2E6D5] text-[#4A2511] cursor-pointer"
                                title="Edit product"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(prod.id)}
                                className="p-2 rounded-full hover:bg-red-50 text-[#9C7358] hover:text-red-600 cursor-pointer"
                                title="Delete product"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-7 space-y-3">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-[#EFE3D3]"
                  >
                    <img
                      src={cat.image_url}
                      alt={cat.name}
                      className="w-16 h-16 rounded-xl object-cover bg-[#FAF3E8]"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-display text-lg font-semibold text-[#2D1508]">{cat.name}</h3>
                      <p className="text-xs text-[#7A543E] truncate">{cat.description}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteCategory(cat)}
                      className="p-2 text-[#9C7358] hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleAddCategory}
                className="md:col-span-5 bg-white rounded-3xl p-6 border border-[#EFE3D3] space-y-4 h-fit"
              >
                <h3 className="font-display text-xl font-semibold text-[#2D1508]">Add Category</h3>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="Category Name"
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm"
                />
                <textarea
                  rows={2}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Short description"
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm"
                />
                <input
                  type="text"
                  value={catImg}
                  onChange={(e) => setCatImg(e.target.value)}
                  placeholder="Image URL"
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#4A2511] text-white text-xs font-semibold hover:bg-[#E89611] transition-colors cursor-pointer"
                >
                  Create Category
                </button>
              </form>
            </div>
          )}

          {/* ORDERS & CUSTOMERS */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-3xl p-6 border border-[#EFE3D3] space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F6ECDC]">
                      <div>
                        <p className="font-display text-lg font-semibold text-[#2D1508]">
                          {order.order_number}
                        </p>
                        <p className="text-xs text-[#7A543E]">
                          {order.customer_name} · {order.customer_email} · {order.customer_phone}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-base font-bold text-[#2D1508]">
                          ${order.total.toFixed(2)}
                        </span>
                        <select
                          value={order.status}
                          onChange={(e) => handleOrderStatus(order.id, e.target.value as OrderStatus)}
                          className="px-3 py-1.5 rounded-full bg-[#FAF3E8] border border-[#E2D2BF] text-xs font-semibold text-[#4A2511] cursor-pointer"
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>

                    <div className="text-xs text-[#7A543E]">
                      <span className="font-semibold text-[#4A2511]">Ship to:</span>{' '}
                      {order.shipping_address.street}, {order.shipping_address.city},{' '}
                      {order.shipping_address.state} {order.shipping_address.postalCode}
                    </div>

                    <div className="flex flex-wrap gap-3">
                      {order.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-[#FAF3E8] border border-[#EBDCCB] text-xs"
                        >
                          <img
                            src={item.product_image}
                            alt=""
                            className="w-8 h-8 rounded-lg object-cover"
                          />
                          <span className="font-semibold text-[#2D1508]">
                            {item.product_name} × {item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WEBSITE CONTENT CMS */}
          {activeTab === 'cms' && (
            <form
              onSubmit={handleSaveCms}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EFE3D3] space-y-5"
            >
              <h2 className="font-display text-2xl font-semibold text-[#2D1508]">
                Website Content &amp; Banners
              </h2>

              <div className="space-y-4">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A2511] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cmsForm.promo_banner_active}
                    onChange={(e) =>
                      setCmsForm((f) => ({ ...f, promo_banner_active: e.target.checked }))
                    }
                    className="accent-[#E89611] w-4 h-4"
                  />
                  Show Top Announcement Bar
                </label>

                <div>
                  <label className="block text-xs font-semibold text-[#4A2511] mb-1">
                    Top Announcement Text
                  </label>
                  <input
                    type="text"
                    value={cmsForm.promo_banner_text}
                    onChange={(e) =>
                      setCmsForm((f) => ({ ...f, promo_banner_text: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#4A2511] mb-1">
                      Hero Badge
                    </label>
                    <input
                      type="text"
                      value={cmsForm.hero_badge}
                      onChange={(e) => setCmsForm((f) => ({ ...f, hero_badge: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A2511] mb-1">
                      Hero Button Text
                    </label>
                    <input
                      type="text"
                      value={cmsForm.hero_cta_text}
                      onChange={(e) =>
                        setCmsForm((f) => ({ ...f, hero_cta_text: e.target.value }))
                      }
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A2511] mb-1">
                    Hero Headline
                  </label>
                  <input
                    type="text"
                    value={cmsForm.hero_title}
                    onChange={(e) => setCmsForm((f) => ({ ...f, hero_title: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A2511] mb-1">
                    Hero Subtitle
                  </label>
                  <textarea
                    rows={2}
                    value={cmsForm.hero_subtitle}
                    onChange={(e) => setCmsForm((f) => ({ ...f, hero_subtitle: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#4A2511] mb-1">
                      Offer Banner Title
                    </label>
                    <input
                      type="text"
                      value={cmsForm.offer_banner_title}
                      onChange={(e) =>
                        setCmsForm((f) => ({ ...f, offer_banner_title: e.target.value }))
                      }
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A2511] mb-1">
                      Offer Coupon Code
                    </label>
                    <input
                      type="text"
                      value={cmsForm.offer_banner_code}
                      onChange={(e) =>
                        setCmsForm((f) => ({ ...f, offer_banner_code: e.target.value }))
                      }
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="px-7 py-3 rounded-full bg-[#4A2511] text-white text-xs font-semibold hover:bg-[#E89611] transition-colors cursor-pointer"
                >
                  Save Website Content
                </button>
                {cmsSaved && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <Check className="w-4 h-4" /> Saved live!
                  </span>
                )}
              </div>
            </form>
          )}

          {/* SUPABASE SETUP */}
          {activeTab === 'supabase' && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EFE3D3] space-y-6">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#2D1508]">
                  Connect Your Supabase Project
                </h2>
                <p className="text-xs text-[#7A543E] mt-1 leading-relaxed">
                  Run <code className="font-semibold text-[#4A2511]">supabase/schema.sql</code> in
                  your Supabase SQL Editor, then paste your Project URL and Anon Public Key below (or
                  set <code className="font-semibold text-[#4A2511]">VITE_SUPABASE_URL</code> and{' '}
                  <code className="font-semibold text-[#4A2511]">VITE_SUPABASE_ANON_KEY</code> in{' '}
                  <code className="font-semibold text-[#4A2511]">.env</code>).
                </p>
              </div>

              <form onSubmit={handleConnectSupabase} className="space-y-4 max-w-xl">
                <div>
                  <label className="block text-xs font-semibold text-[#4A2511] mb-1">
                    Supabase Project URL
                  </label>
                  <input
                    type="url"
                    required
                    value={sbUrl}
                    onChange={(e) => setSbUrl(e.target.value)}
                    placeholder="https://xxxxx.supabase.co"
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A2511] mb-1">
                    Supabase Anon Key
                  </label>
                  <input
                    type="password"
                    required
                    value={sbKey}
                    onChange={(e) => setSbKey(e.target.value)}
                    placeholder="eyJhbGciOi..."
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-full bg-[#4A2511] text-white text-xs font-semibold hover:bg-[#E89611] transition-colors cursor-pointer"
                  >
                    Connect Supabase
                  </button>
                  {isSupabaseLive && (
                    <button
                      type="button"
                      onClick={handleDisconnectSupabase}
                      className="px-6 py-3 rounded-full border border-[#E2D2BF] text-[#4A2511] text-xs font-semibold cursor-pointer"
                    >
                      Use Local Mode
                    </button>
                  )}
                </div>
                {sbMsg && <p className="text-xs font-semibold text-emerald-700">{sbMsg}</p>}
              </form>
            </div>
          )}
        </main>
      </div>

      {showProductModal && (
        <ProductFormModal
          product={editingProduct}
          categories={categories}
          onClose={() => setShowProductModal(false)}
          onSaved={refreshStore}
        />
      )}
    </div>
  );
};
