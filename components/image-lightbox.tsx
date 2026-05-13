"use client"

import { useEffect } from "react"
import { Product } from "@/lib/types"
import { ClockIcon } from "./icons"

interface ImageLightboxProps {
  product: Product | null
  onClose: () => void
  darkMode: boolean
}

export function ImageLightbox({ product, onClose, darkMode }: ImageLightboxProps) {
  useEffect(() => {
    if (!product) return
    
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", handleEscape)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", handleEscape)
      document.body.style.overflow = ""
    }
  }, [product, onClose])

  if (!product) return null

  const surface = darkMode ? "#1a0a05" : "#fff"
  const surfaceBorder = darkMode ? "#3a1f10" : "#ddd5c8"
  const textPrimary = darkMode ? "#f5efe6" : "#1a0a05"
  const textMuted = darkMode ? "#8a7060" : "#9a8878"

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[200] p-4 sm:p-6"
      style={{ animation: "fadeIn 0.2s ease" }}
    >
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from { transform: scale(0.9); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
      
      <div
        className="relative max-w-2xl w-full rounded-2xl overflow-hidden"
        style={{ 
          background: surface, 
          border: `1px solid ${surfaceBorder}`,
          animation: "scaleIn 0.3s ease"
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 z-10 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/70 transition-colors"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        {/* Badge */}
        {product.badge && (
          <div className="absolute top-4 right-4 bg-[#c9a84c] text-[#1a0a05] text-xs font-semibold tracking-wide px-3 py-1 rounded-full z-10">
            {product.badge}
          </div>
        )}

        {/* Image */}
        <div className="relative w-full aspect-square sm:aspect-[4/3] bg-black/20">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-contain"
          />
        </div>

        {/* Product Details */}
        <div className="p-6 text-right" dir="rtl">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 
                className="text-xl font-semibold mb-1"
                style={{ color: textPrimary }}
              >
                {product.name}
              </h2>
              <p className="text-sm" style={{ color: textMuted }}>{product.name_ar}</p>
            </div>
            <p className="text-2xl font-bold text-[#c9a84c] whitespace-nowrap">
              {product.price.toLocaleString("ar-IQ")} د.ع
            </p>
          </div>

          <p 
            className="text-sm leading-relaxed mb-4"
            style={{ color: textMuted }}
          >
            {product.description}
          </p>

          <div
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5"
            style={{ background: darkMode ? "#251208" : "#f4f0ea", border: `0.5px solid ${surfaceBorder}` }}
          >
            <ClockIcon className="text-[#9a8878]" />
            <span className="text-xs" style={{ color: textMuted }}>
              مدة التسليم: {product.delivery_days}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
