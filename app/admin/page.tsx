"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Product, Testimonial, AdminSetting } from "@/lib/types"
import { useAdmin } from "@/lib/admin-context"
import {
  CrownIcon,
  HomeIcon,
  PackageIcon,
  MessageIcon,
  SettingsIcon,
  LogoutIcon,
  PlusIcon,
  TrashIcon,
  EditIcon,
  SaveIcon,
  XIcon,
  UploadIcon,
  RefreshIcon
} from "@/components/icons"
import Link from "next/link"

type Tab = "products" | "testimonials" | "settings"

export default function AdminPage() {
  const { isAdmin, logout } = useAdmin()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<Tab>("products")
  const [products, setProducts] = useState<Product[]>([])
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [settings, setSettings] = useState<AdminSetting[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null)
  const [showAddProduct, setShowAddProduct] = useState(false)
  const [showAddTestimonial, setShowAddTestimonial] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    if (!isAdmin) {
      router.push("/")
      return
    }
    fetchData()
  }, [isAdmin, router])

  const fetchData = async () => {
    const supabase = createClient()
    setIsLoading(true)

    const [productsRes, testimonialsRes, settingsRes] = await Promise.all([
      supabase.from("products").select("*").order("sort_order"),
      supabase.from("testimonials").select("*").order("sort_order"),
      supabase.from("admin_settings").select("*")
    ])

    if (productsRes.data) setProducts(productsRes.data)
    if (testimonialsRes.data) setTestimonials(testimonialsRes.data)
    if (settingsRes.data) setSettings(settingsRes.data)
    setIsLoading(false)
  }

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message })
    setTimeout(() => setNotification(null), 3000)
  }

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  if (!isAdmin) {
    return null
  }

  return (
    <div className="min-h-screen bg-[#0d0502] text-[#f5efe6]" dir="rtl">
      {/* Notification */}
      {notification && (
        <div
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-lg shadow-lg transition-all duration-300 ${
            notification.type === "success" ? "bg-green-600" : "bg-red-600"
          }`}
        >
          <p className="text-sm font-medium text-white">{notification.message}</p>
        </div>
      )}

      {/* Sidebar */}
      <aside className="fixed top-0 right-0 h-full w-64 bg-[#1a0a05] border-l border-[#3a1f10] z-40">
        <div className="p-6 border-b border-[#3a1f10]">
          <div className="flex items-center gap-2 mb-1">
            <CrownIcon className="text-[#c9a84c]" />
            <span className="text-lg font-serif text-[#f5efe6] tracking-wider">ROYAL DENTURE</span>
          </div>
          <p className="text-xs text-[#8a7060]">لوحة تحكم المدير</p>
        </div>

        <nav className="p-4 space-y-2">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-[#8a7060] hover:bg-[#251208] hover:text-[#c9a84c] transition-colors"
          >
            <HomeIcon />
            الموقع الرئيسي
          </Link>

          <button
            onClick={() => setActiveTab("products")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
              activeTab === "products"
                ? "bg-[#c9a84c] text-[#1a0a05]"
                : "text-[#8a7060] hover:bg-[#251208] hover:text-[#c9a84c]"
            }`}
          >
            <PackageIcon />
            المنتجات
          </button>

          <button
            onClick={() => setActiveTab("testimonials")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
              activeTab === "testimonials"
                ? "bg-[#c9a84c] text-[#1a0a05]"
                : "text-[#8a7060] hover:bg-[#251208] hover:text-[#c9a84c]"
            }`}
          >
            <MessageIcon />
            الآراء
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
              activeTab === "settings"
                ? "bg-[#c9a84c] text-[#1a0a05]"
                : "text-[#8a7060] hover:bg-[#251208] hover:text-[#c9a84c]"
            }`}
          >
            <SettingsIcon />
            الإعدادات
          </button>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[#3a1f10]">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-red-400 hover:bg-red-900/20 transition-colors"
          >
            <LogoutIcon />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="mr-64 min-h-screen">
        <header className="bg-[#1a0a05] border-b border-[#3a1f10] px-8 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-serif text-[#f5efe6]">
              {activeTab === "products" && "إدارة المنتجات"}
              {activeTab === "testimonials" && "إدارة الآراء"}
              {activeTab === "settings" && "إعدادات الموقع"}
            </h1>
            <p className="text-sm text-[#8a7060] mt-1">
              {activeTab === "products" && `${products.length} منتج`}
              {activeTab === "testimonials" && `${testimonials.length} رأي`}
              {activeTab === "settings" && "تعديل إعدادات الموقع"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchData}
              className="flex items-center gap-2 px-4 py-2 bg-[#251208] border border-[#3a1f10] rounded-lg text-sm text-[#8a7060] hover:border-[#c9a84c] hover:text-[#c9a84c] transition-colors"
            >
              <RefreshIcon />
              تحديث
            </button>
            {activeTab === "products" && (
              <button
                onClick={() => setShowAddProduct(true)}
                className="flex items-center gap-2 px-4 py-2 bg-[#c9a84c] text-[#1a0a05] rounded-lg text-sm font-semibold hover:bg-[#d4b55a] transition-colors"
              >
                <PlusIcon />
                إضافة منتج
              </button>
            )}
            {activeTab === "testimonials" && (
              <button
                onClick={() => setShowAddTestimonial(true)}
                className="flex items-center gap-2 px-4 py-2 bg-[#c9a84c] text-[#1a0a05] rounded-lg text-sm font-semibold hover:bg-[#d4b55a] transition-colors"
              >
                <PlusIcon />
                إضافة رأي
              </button>
            )}
          </div>
        </header>

        <div className="p-8">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <CrownIcon className="text-[#c9a84c] mx-auto mb-4 animate-pulse" />
                <p className="text-[#8a7060]">جاري التحميل...</p>
              </div>
            </div>
          ) : (
            <>
              {activeTab === "products" && (
                <ProductsTab
                  products={products}
                  setProducts={setProducts}
                  editingProduct={editingProduct}
                  setEditingProduct={setEditingProduct}
                  showAddProduct={showAddProduct}
                  setShowAddProduct={setShowAddProduct}
                  isSaving={isSaving}
                  setIsSaving={setIsSaving}
                  showNotification={showNotification}
                  fetchData={fetchData}
                />
              )}

              {activeTab === "testimonials" && (
                <TestimonialsTab
                  testimonials={testimonials}
                  setTestimonials={setTestimonials}
                  editingTestimonial={editingTestimonial}
                  setEditingTestimonial={setEditingTestimonial}
                  showAddTestimonial={showAddTestimonial}
                  setShowAddTestimonial={setShowAddTestimonial}
                  isSaving={isSaving}
                  setIsSaving={setIsSaving}
                  showNotification={showNotification}
                  fetchData={fetchData}
                />
              )}

              {activeTab === "settings" && (
                <SettingsTab
                  settings={settings}
                  setSettings={setSettings}
                  isSaving={isSaving}
                  setIsSaving={setIsSaving}
                  showNotification={showNotification}
                  fetchData={fetchData}
                />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}

// Products Tab Component
function ProductsTab({
  products,
  setProducts,
  editingProduct,
  setEditingProduct,
  showAddProduct,
  setShowAddProduct,
  isSaving,
  setIsSaving,
  showNotification,
  fetchData
}: {
  products: Product[]
  setProducts: (products: Product[]) => void
  editingProduct: Product | null
  setEditingProduct: (product: Product | null) => void
  showAddProduct: boolean
  setShowAddProduct: (show: boolean) => void
  isSaving: boolean
  setIsSaving: (saving: boolean) => void
  showNotification: (type: "success" | "error", message: string) => void
  fetchData: () => void
}) {
  const [newProduct, setNewProduct] = useState({
    name: "",
    name_ar: "",
    description: "",
    price: 0,
    delivery_days: "",
    badge: "",
    image_url: "/images/product.jpg",
    sort_order: products.length + 1
  })

  const handleAddProduct = async () => {
    const supabase = createClient()
    setIsSaving(true)

    const { error } = await supabase.from("products").insert([newProduct])

    if (error) {
      showNotification("error", "فشل في إضافة المنتج")
    } else {
      showNotification("success", "تم إضافة المنتج بنجاح")
      setShowAddProduct(false)
      setNewProduct({
        name: "",
        name_ar: "",
        description: "",
        price: 0,
        delivery_days: "",
        badge: "",
        image_url: "/images/product.jpg",
        sort_order: products.length + 2
      })
      fetchData()
    }
    setIsSaving(false)
  }

  const handleUpdateProduct = async () => {
    if (!editingProduct) return
    const supabase = createClient()
    setIsSaving(true)

    const { error } = await supabase
      .from("products")
      .update({
        name: editingProduct.name,
        name_ar: editingProduct.name_ar,
        description: editingProduct.description,
        price: editingProduct.price,
        delivery_days: editingProduct.delivery_days,
        badge: editingProduct.badge,
        image_url: editingProduct.image_url,
        sort_order: editingProduct.sort_order,
        updated_at: new Date().toISOString()
      })
      .eq("id", editingProduct.id)

    if (error) {
      showNotification("error", "فشل في تحديث المنتج")
    } else {
      showNotification("success", "تم تحديث المنتج بنجاح")
      setEditingProduct(null)
      fetchData()
    }
    setIsSaving(false)
  }

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return
    const supabase = createClient()
    setIsSaving(true)

    const { error } = await supabase.from("products").delete().eq("id", id)

    if (error) {
      showNotification("error", "فشل في حذف المنتج")
    } else {
      showNotification("success", "تم حذف المنتج بنجاح")
      fetchData()
    }
    setIsSaving(false)
  }

  return (
    <>
      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {products.map((product) => (
          <div
            key={product.id}
            className="bg-[#1a0a05] border border-[#3a1f10] rounded-xl overflow-hidden hover:border-[#c9a84c]/50 transition-colors"
          >
            <div className="h-40 bg-[#251208] relative overflow-hidden">
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {product.badge && (
                <span className="absolute top-3 right-3 bg-[#c9a84c] text-[#1a0a05] text-xs font-semibold px-2 py-0.5 rounded-full">
                  {product.badge}
                </span>
              )}
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-[#f5efe6]">{product.name}</h3>
                  <p className="text-sm text-[#8a7060]">{product.name_ar}</p>
                </div>
                <span className="text-[#c9a84c] font-semibold">{product.price.toLocaleString("ar-IQ")} د.ع</span>
              </div>
              <p className="text-sm text-[#8a7060] mb-3 line-clamp-2">{product.description}</p>
              <p className="text-xs text-[#8a7060] mb-4">التسليم: {product.delivery_days}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingProduct(product)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 bg-[#251208] border border-[#3a1f10] rounded-lg text-sm text-[#8a7060] hover:border-[#c9a84c] hover:text-[#c9a84c] transition-colors"
                >
                  <EditIcon />
                  تعديل
                </button>
                <button
                  onClick={() => handleDeleteProduct(product.id)}
                  className="flex items-center justify-center gap-2 py-2 px-4 bg-red-900/20 border border-red-900/50 rounded-lg text-sm text-red-400 hover:bg-red-900/30 transition-colors"
                >
                  <TrashIcon />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Product Modal */}
      {showAddProduct && (
        <ProductModal
          title="إضافة منتج جديد"
          product={newProduct}
          setProduct={setNewProduct}
          onSave={handleAddProduct}
          onClose={() => setShowAddProduct(false)}
          isSaving={isSaving}
        />
      )}

      {/* Edit Product Modal */}
      {editingProduct && (
        <ProductModal
          title="تعديل المنتج"
          product={editingProduct}
          setProduct={setEditingProduct}
          onSave={handleUpdateProduct}
          onClose={() => setEditingProduct(null)}
          isSaving={isSaving}
        />
      )}
    </>
  )
}

// Product Modal Component
function ProductModal({
  title,
  product,
  setProduct,
  onSave,
  onClose,
  isSaving
}: {
  title: string
  product: Partial<Product>
  setProduct: (product: any) => void
  onSave: () => void
  onClose: () => void
  isSaving: boolean
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => {
        setProduct({ ...product, image_url: reader.result as string })
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-6"
    >
      <div className="bg-[#1a0a05] border border-[#3a1f10] rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-serif text-[#f5efe6]">{title}</h2>
          <button onClick={onClose} className="text-[#8a7060] hover:text-[#c9a84c] transition-colors">
            <XIcon />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Image Upload */}
          <div className="col-span-2">
            <label className="block text-xs text-[#8a7060] mb-2 tracking-wider uppercase">صورة المنتج</label>
            <div className="relative">
              <div className="h-48 bg-[#251208] border border-[#3a1f10] rounded-lg overflow-hidden">
                {product.image_url ? (
                  <img src={product.image_url} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full text-[#8a7060]">
                    <UploadIcon />
                  </div>
                )}
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-3 left-3 flex items-center gap-2 px-3 py-1.5 bg-[#c9a84c] text-[#1a0a05] rounded-lg text-sm font-semibold hover:bg-[#d4b55a] transition-colors"
              >
                <UploadIcon className="w-4 h-4" />
                رفع صورة
              </button>
            </div>
            <p className="text-xs text-[#8a7060] mt-2">أو أدخل رابط الصورة:</p>
            <input
              type="text"
              value={product.image_url || ""}
              onChange={(e) => setProduct({ ...product, image_url: e.target.value })}
              className="w-full mt-1 px-4 py-2 bg-[#251208] border border-[#3a1f10] rounded-lg text-[#f5efe6] text-sm focus:outline-none focus:border-[#c9a84c] transition-colors"
              placeholder="https://..."
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-xs text-[#8a7060] mb-2 tracking-wider uppercase">اسم المنتج (English)</label>
            <input
              type="text"
              value={product.name || ""}
              onChange={(e) => setProduct({ ...product, name: e.target.value })}
              className="w-full px-4 py-3 bg-[#251208] border border-[#3a1f10] rounded-lg text-[#f5efe6] text-sm focus:outline-none focus:border-[#c9a84c] transition-colors"
              placeholder="Record Base"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-xs text-[#8a7060] mb-2 tracking-wider uppercase">اسم المنتج (عربي)</label>
            <input
              type="text"
              value={product.name_ar || ""}
              onChange={(e) => setProduct({ ...product, name_ar: e.target.value })}
              className="w-full px-4 py-3 bg-[#251208] border border-[#3a1f10] rounded-lg text-[#f5efe6] text-sm focus:outline-none focus:border-[#c9a84c] transition-colors"
              placeholder="ريكورد بيس"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-xs text-[#8a7060] mb-2 tracking-wider uppercase">الوصف</label>
            <textarea
              value={product.description || ""}
              onChange={(e) => setProduct({ ...product, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-3 bg-[#251208] border border-[#3a1f10] rounded-lg text-[#f5efe6] text-sm focus:outline-none focus:border-[#c9a84c] transition-colors resize-none"
              placeholder="وصف المنتج..."
            />
          </div>

          <div>
            <label className="block text-xs text-[#8a7060] mb-2 tracking-wider uppercase">السعر (د.ع)</label>
            <input
              type="number"
              value={product.price || 0}
              onChange={(e) => setProduct({ ...product, price: parseInt(e.target.value) || 0 })}
              className="w-full px-4 py-3 bg-[#251208] border border-[#3a1f10] rounded-lg text-[#f5efe6] text-sm focus:outline-none focus:border-[#c9a84c] transition-colors"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-xs text-[#8a7060] mb-2 tracking-wider uppercase">مدة التسليم</label>
            <input
              type="text"
              value={product.delivery_days || ""}
              onChange={(e) => setProduct({ ...product, delivery_days: e.target.value })}
              className="w-full px-4 py-3 bg-[#251208] border border-[#3a1f10] rounded-lg text-[#f5efe6] text-sm focus:outline-none focus:border-[#c9a84c] transition-colors"
              placeholder="2–3 أيام"
            />
          </div>

          <div>
            <label className="block text-xs text-[#8a7060] mb-2 tracking-wider uppercase">الشارة (اختياري)</label>
            <input
              type="text"
              value={product.badge || ""}
              onChange={(e) => setProduct({ ...product, badge: e.target.value })}
              className="w-full px-4 py-3 bg-[#251208] border border-[#3a1f10] rounded-lg text-[#f5efe6] text-sm focus:outline-none focus:border-[#c9a84c] transition-colors"
              placeholder="جديد"
            />
          </div>

          <div>
            <label className="block text-xs text-[#8a7060] mb-2 tracking-wider uppercase">ترتيب العرض</label>
            <input
              type="number"
              value={product.sort_order || 0}
              onChange={(e) => setProduct({ ...product, sort_order: parseInt(e.target.value) || 0 })}
              className="w-full px-4 py-3 bg-[#251208] border border-[#3a1f10] rounded-lg text-[#f5efe6] text-sm focus:outline-none focus:border-[#c9a84c] transition-colors"
              dir="ltr"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-8">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-transparent border border-[#3a1f10] rounded-lg text-[#8a7060] hover:border-[#c9a84c] hover:text-[#c9a84c] transition-colors"
          >
            إلغاء
          </button>
          <button
            onClick={onSave}
            disabled={isSaving}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#c9a84c] text-[#1a0a05] rounded-lg font-semibold hover:bg-[#d4b55a] transition-colors disabled:opacity-50"
          >
            <SaveIcon />
            {isSaving ? "جاري الحفظ..." : "حفظ"}
          </button>
        </div>
      </div>
    </div>
  )
}

// Testimonials Tab Component
function TestimonialsTab({
  testimonials,
  setTestimonials,
  editingTestimonial,
  setEditingTestimonial,
  showAddTestimonial,
  setShowAddTestimonial,
  isSaving,
  setIsSaving,
  showNotification,
  fetchData
}: {
  testimonials: Testimonial[]
  setTestimonials: (testimonials: Testimonial[]) => void
  editingTestimonial: Testimonial | null
  setEditingTestimonial: (testimonial: Testimonial | null) => void
  showAddTestimonial: boolean
  setShowAddTestimonial: (show: boolean) => void
  isSaving: boolean
  setIsSaving: (saving: boolean) => void
  showNotification: (type: "success" | "error", message: string) => void
  fetchData: () => void
}) {
  const [newTestimonial, setNewTestimonial] = useState({
    text: "",
    author: "",
    sort_order: testimonials.length + 1
  })

  const handleAddTestimonial = async () => {
    const supabase = createClient()
    setIsSaving(true)

    const { error } = await supabase.from("testimonials").insert([newTestimonial])

    if (error) {
      showNotification("error", "فشل في إضافة الرأي")
    } else {
      showNotification("success", "تم إضافة الرأي بنجاح")
      setShowAddTestimonial(false)
      setNewTestimonial({ text: "", author: "", sort_order: testimonials.length + 2 })
      fetchData()
    }
    setIsSaving(false)
  }

  const handleUpdateTestimonial = async () => {
    if (!editingTestimonial) return
    const supabase = createClient()
    setIsSaving(true)

    const { error } = await supabase
      .from("testimonials")
      .update({
        text: editingTestimonial.text,
        author: editingTestimonial.author,
        sort_order: editingTestimonial.sort_order
      })
      .eq("id", editingTestimonial.id)

    if (error) {
      showNotification("error", "فشل في تحديث الرأي")
    } else {
      showNotification("success", "تم تحديث الرأي بنجاح")
      setEditingTestimonial(null)
      fetchData()
    }
    setIsSaving(false)
  }

  const handleDeleteTestimonial = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا الرأي؟")) return
    const supabase = createClient()
    setIsSaving(true)

    const { error } = await supabase.from("testimonials").delete().eq("id", id)

    if (error) {
      showNotification("error", "فشل في حذف الرأي")
    } else {
      showNotification("success", "تم حذف الرأي بنجاح")
      fetchData()
    }
    setIsSaving(false)
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {testimonials.map((testimonial) => (
          <div
            key={testimonial.id}
            className="bg-[#1a0a05] border border-[#3a1f10] rounded-xl p-6 hover:border-[#c9a84c]/50 transition-colors"
          >
            <p className="text-3xl text-[#c9a84c] mb-3 font-serif">{'"'}</p>
            <p className="text-[#8a7060] mb-4 leading-relaxed">{testimonial.text}</p>
            {testimonial.author && (
              <p className="text-sm text-[#c9a84c]">— {testimonial.author}</p>
            )}
            <div className="flex gap-2 mt-4 pt-4 border-t border-[#3a1f10]">
              <button
                onClick={() => setEditingTestimonial(testimonial)}
                className="flex-1 flex items-center justify-center gap-2 py-2 bg-[#251208] border border-[#3a1f10] rounded-lg text-sm text-[#8a7060] hover:border-[#c9a84c] hover:text-[#c9a84c] transition-colors"
              >
                <EditIcon />
                تعديل
              </button>
              <button
                onClick={() => handleDeleteTestimonial(testimonial.id)}
                className="flex items-center justify-center gap-2 py-2 px-4 bg-red-900/20 border border-red-900/50 rounded-lg text-sm text-red-400 hover:bg-red-900/30 transition-colors"
              >
                <TrashIcon />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Testimonial Modal */}
      {showAddTestimonial && (
        <TestimonialModal
          title="إضافة رأي جديد"
          testimonial={newTestimonial}
          setTestimonial={setNewTestimonial}
          onSave={handleAddTestimonial}
          onClose={() => setShowAddTestimonial(false)}
          isSaving={isSaving}
        />
      )}

      {/* Edit Testimonial Modal */}
      {editingTestimonial && (
        <TestimonialModal
          title="تعديل الرأي"
          testimonial={editingTestimonial}
          setTestimonial={setEditingTestimonial}
          onSave={handleUpdateTestimonial}
          onClose={() => setEditingTestimonial(null)}
          isSaving={isSaving}
        />
      )}
    </>
  )
}

// Testimonial Modal Component
function TestimonialModal({
  title,
  testimonial,
  setTestimonial,
  onSave,
  onClose,
  isSaving
}: {
  title: string
  testimonial: Partial<Testimonial>
  setTestimonial: (testimonial: any) => void
  onSave: () => void
  onClose: () => void
  isSaving: boolean
}) {
  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-6"
    >
      <div className="bg-[#1a0a05] border border-[#3a1f10] rounded-2xl p-8 max-w-lg w-full">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-serif text-[#f5efe6]">{title}</h2>
          <button onClick={onClose} className="text-[#8a7060] hover:text-[#c9a84c] transition-colors">
            <XIcon />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs text-[#8a7060] mb-2 tracking-wider uppercase">نص الرأي</label>
            <textarea
              value={testimonial.text || ""}
              onChange={(e) => setTestimonial({ ...testimonial, text: e.target.value })}
              rows={4}
              className="w-full px-4 py-3 bg-[#251208] border border-[#3a1f10] rounded-lg text-[#f5efe6] text-sm focus:outline-none focus:border-[#c9a84c] transition-colors resize-none"
              placeholder="رأي العميل..."
            />
          </div>

          <div>
            <label className="block text-xs text-[#8a7060] mb-2 tracking-wider uppercase">اسم الكاتب (اختياري)</label>
            <input
              type="text"
              value={testimonial.author || ""}
              onChange={(e) => setTestimonial({ ...testimonial, author: e.target.value })}
              className="w-full px-4 py-3 bg-[#251208] border border-[#3a1f10] rounded-lg text-[#f5efe6] text-sm focus:outline-none focus:border-[#c9a84c] transition-colors"
              placeholder="د. أحمد"
            />
          </div>

          <div>
            <label className="block text-xs text-[#8a7060] mb-2 tracking-wider uppercase">ترتيب العرض</label>
            <input
              type="number"
              value={testimonial.sort_order || 0}
              onChange={(e) => setTestimonial({ ...testimonial, sort_order: parseInt(e.target.value) || 0 })}
              className="w-full px-4 py-3 bg-[#251208] border border-[#3a1f10] rounded-lg text-[#f5efe6] text-sm focus:outline-none focus:border-[#c9a84c] transition-colors"
              dir="ltr"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-transparent border border-[#3a1f10] rounded-lg text-[#8a7060] hover:border-[#c9a84c] hover:text-[#c9a84c] transition-colors"
          >
            إلغاء
          </button>
          <button
            onClick={onSave}
            disabled={isSaving}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#c9a84c] text-[#1a0a05] rounded-lg font-semibold hover:bg-[#d4b55a] transition-colors disabled:opacity-50"
          >
            <SaveIcon />
            {isSaving ? "جاري الحفظ..." : "حفظ"}
          </button>
        </div>
      </div>
    </div>
  )
}

// Settings Tab Component
function SettingsTab({
  settings,
  setSettings,
  isSaving,
  setIsSaving,
  showNotification,
  fetchData
}: {
  settings: AdminSetting[]
  setSettings: (settings: AdminSetting[]) => void
  isSaving: boolean
  setIsSaving: (saving: boolean) => void
  showNotification: (type: "success" | "error", message: string) => void
  fetchData: () => void
}) {
  const [localSettings, setLocalSettings] = useState<Record<string, string>>({})

  useEffect(() => {
    const settingsMap: Record<string, string> = {}
    settings.forEach(s => {
      settingsMap[s.key] = s.value
    })
    setLocalSettings(settingsMap)
  }, [settings])

  const handleSaveSettings = async () => {
    const supabase = createClient()
    setIsSaving(true)

    const updates = Object.entries(localSettings).map(async ([key, value]) => {
      return supabase
        .from("admin_settings")
        .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" })
    })

    const results = await Promise.all(updates)
    const hasError = results.some(r => r.error)

    if (hasError) {
      showNotification("error", "فشل في حفظ الإعدادات")
    } else {
      showNotification("success", "تم حفظ الإعدادات بنجاح")
      fetchData()
    }
    setIsSaving(false)
  }

  const settingsFields = [
    { key: "whatsapp_number", label: "رقم الواتساب", placeholder: "9647766463735", dir: "ltr" as const },
    { key: "site_title", label: "عنوان الموقع", placeholder: "ROYAL DENTURE", dir: "ltr" as const },
    { key: "site_subtitle", label: "العنوان الفرعي", placeholder: "مختبر الأسنان الملكي", dir: "rtl" as const },
    { key: "site_tagline", label: "الشعار", placeholder: "اختر ما يناسبك والباقي علينا", dir: "rtl" as const }
  ]

  return (
    <div className="max-w-2xl">
      <div className="bg-[#1a0a05] border border-[#3a1f10] rounded-xl p-8">
        <h2 className="text-lg font-serif text-[#f5efe6] mb-6">إعدادات الموقع العامة</h2>

        <div className="space-y-5">
          {settingsFields.map((field) => (
            <div key={field.key}>
              <label className="block text-xs text-[#8a7060] mb-2 tracking-wider uppercase">{field.label}</label>
              <input
                type="text"
                value={localSettings[field.key] || ""}
                onChange={(e) => setLocalSettings({ ...localSettings, [field.key]: e.target.value })}
                className="w-full px-4 py-3 bg-[#251208] border border-[#3a1f10] rounded-lg text-[#f5efe6] text-sm focus:outline-none focus:border-[#c9a84c] transition-colors"
                placeholder={field.placeholder}
                dir={field.dir}
              />
            </div>
          ))}
        </div>

        <button
          onClick={handleSaveSettings}
          disabled={isSaving}
          className="w-full mt-8 flex items-center justify-center gap-2 py-3 bg-[#c9a84c] text-[#1a0a05] rounded-lg font-semibold hover:bg-[#d4b55a] transition-colors disabled:opacity-50"
        >
          <SaveIcon />
          {isSaving ? "جاري الحفظ..." : "حفظ الإعدادات"}
        </button>
      </div>
    </div>
  )
}
