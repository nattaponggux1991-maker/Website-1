"use client"

import { useCallback, useEffect, useState } from "react"
import useEmblaCarousel from "embla-carousel-react"
import { X, ChevronLeft, ChevronRight } from "lucide-react"
import { useTranslations } from "next-intl"

import { GALLERY_IMAGES } from "@/lib/content/gallery-media"

function GalleryLightbox({
  selectedIndex,
  onClose,
}: {
  selectedIndex: number | null
  onClose: () => void
}) {
  const t = useTranslations("gallery.lightbox")
  const open = selectedIndex !== null
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
    startIndex: selectedIndex ?? 0,
  })

  useEffect(() => {
    if (!emblaApi || selectedIndex === null || !open) return
    const frame = window.requestAnimationFrame(() => {
      emblaApi.scrollTo(selectedIndex, false)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [selectedIndex, emblaApi, open])

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowLeft") emblaApi?.scrollPrev()
      if (e.key === "ArrowRight") emblaApi?.scrollNext()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open, onClose, emblaApi])

  const goPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
  const goNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/95 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t("ariaLabel")}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onClose()
        }}
        className="absolute top-4 right-4 z-20 p-2 text-card transition-colors hover:text-primary"
        aria-label={t("close")}
      >
        <X className="h-8 w-8" />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          goPrev()
        }}
        className="absolute left-2 top-1/2 z-20 -translate-y-1/2 p-2 text-card transition-colors hover:text-primary sm:left-4"
        aria-label={t("prev")}
      >
        <ChevronLeft className="h-10 w-10" />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          goNext()
        }}
        className="absolute right-2 top-1/2 z-20 -translate-y-1/2 p-2 text-card transition-colors hover:text-primary sm:right-4"
        aria-label={t("next")}
      >
        <ChevronRight className="h-10 w-10" />
      </button>

      <div
        ref={emblaRef}
        className="relative z-10 w-full max-w-5xl touch-pan-y overflow-hidden px-12 sm:px-16"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex touch-pan-x">
          {GALLERY_IMAGES.map((image, i) => (
            <div key={i} className="min-w-0 shrink-0 grow-0 basis-full">
              <div className="flex max-h-[min(85vh,900px)] min-h-[50vh] items-center justify-center">
                <img
                  src={image}
                  alt=""
                  className="max-h-[min(85vh,900px)] w-full object-contain"
                  draggable={false}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function GallerySection() {
  const t = useTranslations("gallery")
  const [selectedImage, setSelectedImage] = useState<number | null>(null)

  return (
    <section id="gallery" className="py-20 md:py-32 bg-secondary/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4">
            {t("badge")}
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4">{t("title")}</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{t("description")}</p>
        </div>

        <div className="columns-2 gap-x-3 sm:gap-x-4 md:columns-3 md:gap-x-5 [column-fill:balance]">
          {GALLERY_IMAGES.map((image, index) => (
            <div
              key={index}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedImage(index)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  setSelectedImage(index)
                }
              }}
              aria-label={t("lightbox.tileAria", { index: index + 1 })}
              className="group mb-3 cursor-pointer break-inside-avoid outline-none sm:mb-4 md:mb-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <img
                src={image}
                alt=""
                className="block h-auto w-full transition-[transform,opacity] duration-300 group-hover:opacity-[0.97] group-active:scale-[0.995]"
                draggable={false}
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>

      <GalleryLightbox selectedIndex={selectedImage} onClose={() => setSelectedImage(null)} />
    </section>
  )
}
