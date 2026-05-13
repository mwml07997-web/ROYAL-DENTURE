"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Product, Testimonial, OrderItem, FormErrors } from "@/lib/types"
import { ProductCard } from "@/components/product-card"
import { ImageLightbox } from "@/components/image-lightbox"
import { AdminLoginModal } from "@/components/admin-login-modal"
import { useAdmin } from "@/lib/admin-context"
import { CrownIcon, WhatsAppIcon, PhoneIcon, SettingsIcon } from "@/components/icons"
import Link from "next/link"

export default function Home() {
  const { isAdmin, setShowLoginModal } = useAdmin()
  const [products, setProducts] = useState<Product[]>([])
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [whatsappNumber, setWhatsappNumber] = useState("9647766463735")
  const [orderItems, setOrderItems] = useState<OrderItem[]>([])
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [notes, setNotes] = useState("")
  const [errors, setErrors] = useState<FormErrors>({})
  const [darkMode, setDarkMode] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [submitHover, setSubmitHover] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [lightboxProduct, setLightboxProduct] = useState<Product | null>(null)

  useEffect(() => {
    try {
      setName(localStorage.getItem("rd_name") || "")
      setPhone(localStorage.getItem("rd_phone") || "")
    } catch {}
  }, [])

  useEffect(() => {
    try { localStorage.setItem("rd_name", name) } catch {}
  }, [name])

  useEffect(() => {
    try { localStorage.setItem("rd_phone", phone) } catch {}
  }, [phone])

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient()
      
      const [productsRes, testimonialsRes, settingsRes] = await Promise.all([
        supabase.from("products").select("*").order("sort_order"),
        supabase.from("testimonials").select("*").order("sort_order"),
        supabase.from("admin_settings").select("*").eq("key", "whatsapp_number").single()
      ])

      if (productsRes.data) setProducts(productsRes.data)
      if (testimonialsRes.data) setTestimonials(testimonialsRes.data)
      if (settingsRes.data) setWhatsappNumber(settingsRes.data.value)
      setIsLoading(false)
    }
    fetchData()
  }, [])

  const getQty = (id: string) => orderItems.find(i => i.productId === id)?.quantity || 0

  const setQty = (id: string, qty: number) => {
    if (qty <= 0) {
      setOrderItems(prev => prev.filter(i => i.productId !== id))
    } else {
      setOrderItems(prev => {
        const exists = prev.find(i => i.productId === id)
        if (exists) return prev.map(i => i.productId === id ? { ...i, quantity: qty } : i)
        return [...prev, { productId: id, quantity: qty }]
      })
    }
  }

  const toggleProduct = (id: string) => {
    const qty = getQty(id)
    if (qty > 0) {
      setQty(id, 0)
    } else {
      setQty(id, 1)
    }
    setErrors(prev => ({ ...prev, products: undefined }))
  }

  const selectedItems = orderItems.filter(i => i.quantity > 0)
  const total = selectedItems.reduce((sum, item) => {
    const p = products.find(p => p.id === item.productId)
    return sum + (p ? p.price * item.quantity : 0)
  }, 0)

  const validate = (): boolean => {
    const errs: FormErrors = {}
    if (selectedItems.length === 0) errs.products = "اختر منتجاً واحداً على الأقل"
    if (!name.trim()) errs.name = "الاسم مطلوب"
    if (!phone.trim()) errs.phone = "رقم الهاتف مطلوب"
    else if (!/^[\d\s+\-]{9,15}$/.test(phone.trim())) errs.phone = "رقم الهاتف غير صحيح"
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const submitOrder = () => {
    if (validate()) setShowPreview(true)
  }

  const confirmOrder = () => {
    const lines = selectedItems.map((item, i) => {
      const p = products.find(p => p.id === item.productId)!
      return `${i + 1}. ${p.name} × ${item.quantity} — ${(p.price * item.quantity).toLocaleString("ar-IQ")} د.ع`
    })
    let msg = `مرحباً Royal Denture\n\nأرغب بطلب المنتجات التالية:\n\n${lines.join("\n")}\n\n`
    msg += `الإجمالي: ${total.toLocaleString("ar-IQ")} د.ع\n\n`
    msg += `الاسم: ${name}\nالهاتف: ${phone}`
    if (notes.trim()) msg += `\n\nملاحظات:\n${notes}`
    msg += "\n\nشكراً لكم"
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`, "_blank")
    setShowPreview(false)
  }

  const clearAll = () => {
    setOrderItems([])
    setNotes("")
    setErrors({})
  }

  const bg = darkMode ? "#0d0502" : "#f4f0ea"
  const surface = darkMode ? "#1a0a05" : "#fff"
  const surfaceBorder = darkMode ? "#3a1f10" : "#ddd5c8"
  const textPrimary = darkMode ? "#f5efe6" : "#1a0a05"
  const textMuted = darkMode ? "#8a7060" : "#9a8878"
  const inputBg = darkMode ? "#251208" : "#faf7f4"
  const heroBg = darkMode ? "#0d0502" : "#1a0a05"

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: bg }}>
        <div className="text-center">
          <CrownIcon className="text-[#c9a84c] mx-auto mb-4 animate-pulse" />
          <p className="text-[#c9a84c] tracking-widest text-sm">جاري التحميل...</p>
        </div>
      </div>
    )
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        background: bg,
        fontFamily: "'Georgia', serif",
        direction: "rtl",
        transition: "background 0.3s"
      }}
    >
      <AdminLoginModal />
      
      {/* Image Lightbox */}
      <ImageLightbox
        product={lightboxProduct}
        onClose={() => setLightboxProduct(null)}
        darkMode={darkMode}
      />

      {/* Hero */}
      <header style={{ background: heroBg, borderBottom: "1px solid #3a1f10", position: "relative" }}>
        <div className="absolute top-4 left-4 flex items-center gap-2">
          <button
            onClick={() => setDarkMode(d => !d)}
            title={darkMode ? "الوضع النهاري" : "الوضع الليلي"}
            className="bg-transparent border border-[#3a1f10] rounded-lg px-2.5 py-1.5 cursor-pointer text-[#c9a84c] text-base hover:border-[#c9a84c] transition-colors"
          >
            {darkMode ? "☀️" : "🌙"}
          </button>
          
          {isAdmin ? (
            <Link
              href="/admin"
              className="bg-[#c9a84c] text-[#1a0a05] px-3 py-1.5 rounded-lg text-sm font-semibold flex items-center gap-1.5 hover:bg-[#d4b55a] transition-colors"
            >
              <SettingsIcon />
              لوحة التحكم
            </Link>
          ) : (
            <button
              onClick={() => setShowLoginModal(true)}
              className="bg-transparent border border-[#3a1f10] text-[#8a7060] px-3 py-1.5 rounded-lg text-sm flex items-center gap-1.5 hover:border-[#c9a84c] hover:text-[#c9a84c] transition-colors"
            >
              <SettingsIcon />
              Admin
            </button>
          )}
        </div>

        <div className="max-w-[860px] mx-auto px-8 py-12 text-center">
          <div className="flex items-center justify-center gap-3.5 mb-2.5">
            <CrownIcon className="text-[#c9a84c] opacity-60" />
            <span className="text-3xl font-normal text-[#f5efe6] tracking-[5px] font-serif">ROYAL DENTURE</span>
            <CrownIcon className="text-[#c9a84c] opacity-60" />
          </div>
          <p className="text-[11px] tracking-[4px] text-[#c9a84c] uppercase mb-3.5">مختبر الأسنان الملكي</p>
          <div className="flex items-center gap-2 max-w-[160px] mx-auto mb-3.5">
            <div className="flex-1 h-[0.5px] bg-[#3a1f10]" />
            <div className="w-1 h-1 rounded-full bg-[#c9a84c]" />
            <div className="flex-1 h-[0.5px] bg-[#3a1f10]" />
          </div>
          <p className="text-sm text-[#8a7060] tracking-wide">اختر ما يناسبك والباقي علينا</p>
        </div>
      </header>

      <main className="max-w-[860px] mx-auto px-6 py-9">
        {/* Progress Bar */}
        {selectedItems.length > 0 && (
          <div className="mb-7">
            <div className="flex justify-between mb-1.5 text-[11px] tracking-wide" style={{ color: textMuted }}>
              <span>المنتجات المختارة</span>
              <span className="text-[#c9a84c]">{selectedItems.length} / {products.length}</span>
            </div>
            <div className="h-[3px] rounded-full overflow-hidden" style={{ background: surfaceBorder }}>
              <div
                className="h-full bg-[#c9a84c] rounded-full transition-all duration-400"
                style={{ width: `${(selectedItems.length / products.length) * 100}%` }}
              />
            </div>
          </div>
        )}

        <p className="text-[11px] tracking-[3px] text-[#c9a84c] text-center mb-5 uppercase">خدماتنا</p>

        {errors.products && (
          <p className="text-center text-[#c0392b] text-[13px] mb-4">⚠ {errors.products}</p>
        )}

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
          {products.map(p => (
            <ProductCard
              key={p.id}
              product={p}
              quantity={getQty(p.id)}
              onToggle={() => toggleProduct(p.id)}
              onQuantityChange={(qty) => setQty(p.id, qty)}
              onImageClick={() => setLightboxProduct(p)}
              darkMode={darkMode}
            />
          ))}
        </div>

        {/* Summary Bar */}
        <div
          className="rounded-xl p-5 mb-5 flex justify-between items-center flex-wrap gap-3"
          style={{ background: surface, border: `0.5px solid ${surfaceBorder}` }}
        >
          <div className="flex-1 min-w-0">
            <p className="text-[11px] tracking-[2px] uppercase mb-1" style={{ color: textMuted }}>إجمالي الطلب</p>
            <p className="text-xs truncate" style={{ color: textMuted }}>
              {selectedItems.length ? selectedItems.map(i => products.find(p => p.id === i.productId)?.name_ar).join(" · ") : "لم يتم اختيار أي منتج بعد"}
            </p>
          </div>
          <div className="text-left">
            <p className="text-[22px] font-semibold text-[#c9a84c]">{total.toLocaleString("ar-IQ")} د.ع</p>
          </div>
          {selectedItems.length > 0 && (
            <button
              onClick={clearAll}
              className="px-3.5 py-1.5 bg-transparent rounded-lg text-[11px] tracking-wide whitespace-nowrap hover:border-[#c9a84c] hover:text-[#c9a84c] transition-colors"
              style={{ border: `0.5px solid ${surfaceBorder}`, color: textMuted }}
            >
              امسح الكل
            </button>
          )}
        </div>

        {/* Order Form */}
        <div className="rounded-xl p-7" style={{ background: surface, border: `0.5px solid ${surfaceBorder}` }}>
          <p className="text-[11px] tracking-[3px] text-[#c9a84c] uppercase text-center mb-6">تفاصيل الطلب</p>

          <div className="mb-4">
            <input
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); setErrors(p => ({ ...p, name: undefined })) }}
              placeholder="اكتب اسمك الكامل هنا"
              className="w-full px-3.5 py-2.5 rounded-lg text-sm outline-none text-right transition-colors"
              style={{
                background: inputBg,
                color: textPrimary,
                border: `0.5px solid ${errors.name ? "#c0392b" : surfaceBorder}`
              }}
            />
            {errors.name && <p className="text-xs text-[#c0392b] mt-1">{errors.name}</p>}
          </div>

          <div className="mb-4">
            <input
              type="tel"
              value={phone}
              onChange={e => { setPhone(e.target.value); setErrors(p => ({ ...p, phone: undefined })) }}
              placeholder="رقم الهاتف"
              className="w-full px-3.5 py-2.5 rounded-lg text-sm outline-none text-right transition-colors"
              style={{
                background: inputBg,
                color: textPrimary,
                border: `0.5px solid ${errors.phone ? "#c0392b" : surfaceBorder}`
              }}
            />
            {errors.phone && <p className="text-xs text-[#c0392b] mt-1">{errors.phone}</p>}
          </div>

          <div className="mb-4">
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="أي تفاصيل اضافية...؟"
              rows={3}
              className="w-full px-3.5 py-2.5 rounded-lg text-sm outline-none text-right resize-y transition-colors"
              style={{
                background: inputBg,
                color: textPrimary,
                border: `0.5px solid ${surfaceBorder}`
              }}
            />
          </div>

          <button
            onClick={submitOrder}
            onMouseEnter={() => setSubmitHover(true)}
            onMouseLeave={() => setSubmitHover(false)}
            className="w-full py-3.5 px-5 rounded-lg text-sm tracking-[2px] font-medium cursor-pointer flex items-center justify-center gap-2.5 transition-all duration-200"
            style={{
              background: submitHover ? "#c9a84c" : "#1a0a05",
              color: submitHover ? "#1a0a05" : "#c9a84c",
              border: "1px solid #c9a84c"
            }}
          >
            <WhatsAppIcon />
            <span>إرسال الطلب</span>
          </button>
        </div>

        {/* Testimonials */}
        <div className="mt-10">
          <p className="text-[11px] tracking-[3px] text-[#c9a84c] text-center mb-6 uppercase">ماذا يقولون عنّا</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="rounded-xl p-5"
                style={{ background: surface, border: `0.5px solid ${surfaceBorder}` }}
              >
                <p className="text-[28px] text-[#c9a84c] mb-2 leading-none font-serif">{'"'}</p>
                <p className="text-[13px] leading-[1.7]" style={{ color: textMuted }}>{t.text}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={{ background: heroBg, borderTop: "1px solid #3a1f10" }} className="py-8 px-6 text-center">
        <p className="text-xs text-[#c9a84c] tracking-[4px] mb-2.5">ROYAL DENTURE</p>
        <div className="flex justify-center gap-6 flex-wrap mb-4">
          <a href={`tel:+${whatsappNumber}`} className="flex items-center gap-2 text-[#8a7060] text-[13px] no-underline hover:text-[#c9a84c] transition-colors">
            <PhoneIcon /> 
            <span style={{ fontFamily: "var(--font-outfit), 'Segoe UI', system-ui, sans-serif", fontWeight: 500, letterSpacing: "1.5px", fontSize: "14px" }}>
              +964 776 646 3735
            </span>
          </a>
          <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-[#8a7060] text-[13px] no-underline hover:text-[#c9a84c] transition-colors">
            <WhatsAppIcon /> واتساب مباشر
          </a>
        </div>
        <p className="text-[10px] text-[#4a3828] tracking-wide">© 2024 ROYAL DENTURE — جميع الحقوق محفوظة</p>
      </footer>

      {/* Preview Modal */}
      {showPreview && (
        <div
          onClick={e => { if (e.target === e.currentTarget) setShowPreview(false) }}
          className="fixed inset-0 bg-black/65 flex items-center justify-center z-[100] p-6"
        >
          <div
            className="rounded-2xl p-8 max-w-[460px] w-full max-h-[80vh] overflow-y-auto"
            style={{ background: surface, border: "1px solid #3a1f10" }}
          >
            <p className="text-[11px] tracking-[3px] text-[#c9a84c] uppercase text-center mb-5">مراجعة الطلب</p>

            {selectedItems.map(item => {
              const p = products.find(p => p.id === item.productId)!
              return (
                <div key={item.productId} className="flex justify-between py-2.5" style={{ borderBottom: `0.5px solid ${surfaceBorder}` }}>
                  <span className="text-[13px]" style={{ color: textPrimary }}>{p.name_ar} × {item.quantity}</span>
                  <span className="text-[13px] text-[#c9a84c]">{(p.price * item.quantity).toLocaleString("ar-IQ")} د.ع</span>
                </div>
              )
            })}

            <div className="flex justify-between py-3.5 mt-1 mb-4" style={{ borderTop: `1px solid ${surfaceBorder}` }}>
              <span className="text-[15px] font-semibold" style={{ color: textPrimary }}>الإجمالي</span>
              <span className="text-[15px] font-semibold text-[#c9a84c]">{total.toLocaleString("ar-IQ")} د.ع</span>
            </div>

            <div
              className="rounded-lg px-4 py-3 mb-5 text-[13px] leading-loose"
              style={{ background: darkMode ? "#251208" : "#f9f5f0", color: textMuted }}
            >
              <p>👤 {name}</p>
              <p>📱 {phone}</p>
              {notes.trim() && <p>📝 {notes}</p>}
            </div>

            <div className="flex gap-2.5">
              <button
                onClick={() => setShowPreview(false)}
                className="flex-1 py-3 bg-transparent rounded-lg text-[13px] cursor-pointer transition-colors hover:border-[#c9a84c]"
                style={{ border: `0.5px solid ${surfaceBorder}`, color: textMuted }}
              >
                تعديل
              </button>
              <button
                onClick={confirmOrder}
                className="flex-[2] py-3 bg-[#1a0a05] text-[#c9a84c] border border-[#c9a84c] rounded-lg text-[13px] font-medium cursor-pointer flex items-center justify-center gap-2 hover:bg-[#c9a84c] hover:text-[#1a0a05] transition-colors"
              >
                <WhatsAppIcon /> تأكيد وإرسال
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
