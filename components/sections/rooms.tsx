"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import useEmblaCarousel from "embla-carousel-react"
import {
  Bed,
  Bath,
  Sparkles,
  Crown,
  ChevronLeft,
  ChevronRight,
  Trees,
  Landmark,
  CookingPot,
  Sofa,
  MicVocal,
  CircleDot,
  Waves,
  Play,
  Film,
  Volume2,
} from "lucide-react"

type RoomVariant = "bedroom" | "kitchen" | "living" | "rooftop"

type RoomListing = {
  name: string
  nameTh: string
  floor: string
  variant?: RoomVariant
  beds?: string
  bedsTh?: string
  /** Kitchen / living main description (shown instead of beds) */
  summaryEn?: string
  summaryTh?: string
  features: string[]
  images: string[]
  isMaster?: boolean
}
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const rooms: RoomListing[] = [
  {
    name: "Bedroom 1",
    nameTh: "ห้องนอน 1",
    floor: "1st Floor · ชั้น 1",
    beds: "1 King Bed (6 ft.)",
    bedsTh: "เตียง 6 ฟุต 1 เตียง",
    features: ["En-suite Bathroom", "ห้องน้ำในตัว"],
    images: [
      "https://img2.pic.in.th/S__11059205_0.jpg",
      "https://img1.pic.in.th/images/S__11059204_0.jpg",
      "https://img2.pic.in.th/S__11059206_0.jpg",
      "https://img2.pic.in.th/S__11059207_0.jpg",
      "https://img1.pic.in.th/images/S__11059208_0.jpg",
    ],
    isMaster: false,
  },
  {
    name: "Bedroom 2",
    nameTh: "ห้องนอน 2",
    floor: "2nd Floor · ชั้น 2",
    beds: "1 King Bed (6 ft.)",
    bedsTh: "เตียง 6 ฟุต 1 เตียง",
    features: ["En-suite Bathroom", "ห้องน้ำในตัว", "Garden View"],
    images: [
      "https://img2.pic.in.th/S__11059212_0.jpg",
      "https://img2.pic.in.th/S__11059211_0.jpg",
      "https://img1.pic.in.th/images/S__11059213_0.jpg",
      "https://img1.pic.in.th/images/S__11059214_0.jpg",
    ],
    isMaster: false,
  },
  {
    name: "Master Bedroom",
    nameTh: "มาสเตอร์เบดรูม",
    floor: "2nd Floor · ชั้น 2",
    beds: "1 King Bed (6 ft.)",
    bedsTh: "เตียง 6 ฟุต 1 เตียง",
    features: ["En-suite Bathroom", "Bathtub", "ห้องน้ำในตัว", "อ่างอาบน้ำ"],
    images: [
      "https://img1.pic.in.th/images/S__11059217_0.jpg",
      "https://img2.pic.in.th/S__11059218_0.jpg",
      "https://img2.pic.in.th/S__11059219_0.jpg",
      "https://img2.pic.in.th/S__11059220_0.jpg",
      "https://img1.pic.in.th/images/S__11059221_0.jpg",
      "https://img2.pic.in.th/S__11059222_0.jpg",
      "https://img1.pic.in.th/images/S__11059223_0.jpg",
    ],
    isMaster: true,
  },
  {
    name: "Family Room",
    nameTh: "แฟมมิลี่รูม",
    floor: "2nd Floor · ชั้น 2",
    beds: "4 Beds (5 ft. each)",
    bedsTh: "เตียง 5 ฟุต 4 เตียง",
    features: ["En-suite Bathroom", "ห้องน้ำในตัว"],
    images: [
      "https://img2.pic.in.th/S__11059226_0.jpg",
      "https://img1.pic.in.th/images/S__11059227_0.jpg",
      "https://img2.pic.in.th/S__11059228_0.jpg",
      "https://img2.pic.in.th/S__11059229_0.jpg",
      "https://img2.pic.in.th/S__11059230_0.jpg",
      "https://img1.pic.in.th/images/S__11059231_0.jpg",
      "https://img1.pic.in.th/images/S__11059232_0.jpg",
    ],
    isMaster: false,
  },
  {
    name: "Bedroom 5",
    nameTh: "ห้องนอน 5",
    floor: "3rd Floor · ชั้น 3",
    beds: "1 King Bed (6 ft.)",
    bedsTh: "เตียง 6 ฟุต 1 เตียง",
    features: ["En-suite Bathroom", "ห้องน้ำในตัว"],
    images: [
      "https://img2.pic.in.th/S__15802483.jpg",
      "https://img1.pic.in.th/images/S__15802484.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_-BK1_260502_25.jpg",
      
    ],
    isMaster: false,
  },
  {
    name: "Rooftop & Swimming Pool",
    nameTh: "รูฟท็อปและสระว่ายน้ำ",
    floor: "1st Floor & 3rd Floor · ชั้น 1 & 3",
    variant: "rooftop",
    summaryEn: "Rooftop & Swimming Pool",
    summaryTh: "รูฟท็อปและสระว่ายน้ำ",
    features: ["Shared Bathroom", "ห้องน้ำส่วนรวม"],
    images: [
      "https://img1.pic.in.th/images/LINE_ALBUM_final-pic_260502_11.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_final-pic_260502_15.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_final-pic_260502_17.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_final-pic_260502_18.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_final-pic_260502_35.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_new-bkluxury_260331_7.jpg",
    ],
    isMaster: false,
  },
  {
    name: "Kitchen",
    nameTh: "ห้องครัว",
    floor: "1st Floor · ชั้น 1",
    variant: "kitchen",
    summaryEn: "Fully equipped kitchen",
    summaryTh: "อุปกรณ์เครื่องครัวครบครัน",
    features: ["ภาชนะและอุปกรณ์พร้อมใช้งาน"],
    images: [
      "https://img2.pic.in.th/LINE_ALBUM_final-pic_260502_44.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_set-up-_260503_50.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_set-up-_260503_53.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_set-up-_260503_56.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_set-up-_260503_59.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_set-up-_260503_60.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_set-up-_260503_70.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_set-up-_260503_74.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_set-up-_260503_75.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_set-up-_260503_76.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_set-up-_260503_77.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_set-up-_260503_78.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_set-up-_260503_79.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_set-up-_260503_81.jpg",

    ],
    isMaster: false,
  },
  {
    name: "Living Room",
    nameTh: "ห้องนั่งเล่น",
    floor: "1st Floor · ชั้น 1",
    variant: "living",
    summaryEn: "Pool table & karaoke",
    summaryTh: "โต๊ะพูล · เครื่องเสียงคาราโอเกะ",
    features: ["โต๊ะพูล", "เครื่องเสียงคาราโอเกะ"],
    images: [
      "https://img1.pic.in.th/images/LINE_ALBUM_final-pic_260502_22.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_final-pic_260502_19.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_final-pic_260502_33.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_For-OTA_260406_13.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_For-OTA_260406_17.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_new-bkluxury_260331_54.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_new-bkluxury_260331_55.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_new-bkluxury_260331_56.jpg",
    ],
    isMaster: false,
  },
]

/** [YouTube — Pool Villa tour](https://youtu.be/5PRN2WujoGw) */
const ROOM_TOUR_YOUTUBE_ID = "5PRN2WujoGw"

function buildYouTubeEmbedSrc(opts: {
  videoId: string
  autoplay: boolean
  loop: boolean
  /** false หลังผู้ใช้แตะ “เปิดเสียง” — ไม่ส่ง mute=1 (อาศัย user gesture) */
  muteForAutoplay: boolean
}) {
  const base = `https://www.youtube-nocookie.com/embed/${opts.videoId}`
  const params = new URLSearchParams({
    playsinline: "1",
    rel: "0",
    modestbranding: "1",
  })
  if (typeof window !== "undefined") {
    params.set("origin", window.location.origin)
  }
  if (opts.loop) {
    params.set("loop", "1")
    params.set("playlist", opts.videoId)
  }
  if (opts.autoplay) {
    params.set("autoplay", "1")
    if (opts.muteForAutoplay) {
      params.set("mute", "1")
    }
  }
  return `${base}?${params.toString()}`
}

function RoomTourYouTubeVideo() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  const [iframeLoaded, setIframeLoaded] = useState(false)
  const [soundUnlocked, setSoundUnlocked] = useState(false)

  useEffect(() => {
    const root = wrapRef.current
    if (!root) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setActive(true)
        observer.disconnect()
      },
      {
        root: null,
        rootMargin: "96px 0px 260px 0px",
        threshold: [0.1, 0.25],
      }
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches

  const autoplayOn = active && !reducedMotion
  const iframeSrc = active
    ? buildYouTubeEmbedSrc({
        videoId: ROOM_TOUR_YOUTUBE_ID,
        autoplay: autoplayOn,
        loop: true,
        muteForAutoplay: autoplayOn ? !soundUnlocked : false,
      })
    : undefined

  const showUnmute = autoplayOn && iframeLoaded && !soundUnlocked

  return (
    <div
      ref={wrapRef}
      className="relative mx-auto mb-14 max-w-5xl md:mb-20"
      aria-label="วิดีโอทัวร์พื้นที่ภายใน"
    >
      <div className="absolute -inset-px rounded-[1.35rem] bg-gradient-to-br from-primary/55 via-primary/15 to-muted-foreground/20 blur-[1px]" />
      <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_24px_70px_-28px_rgba(0,0,0,0.35)] ring-1 ring-black/[0.04] dark:ring-white/[0.06]">
        <div className="flex items-center justify-between gap-3 border-b border-border/70 bg-muted/40 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Film className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 text-left">
              <p className="truncate text-sm font-semibold text-foreground sm:text-base">
                BK Luxury Pool Villa · Home tour
              </p>
            </div>
          </div>
          {!iframeLoaded && active && (
            <span className="hidden shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-medium text-primary sm:inline-block">
              กำลังโหลด…
            </span>
          )}
        </div>

        <div className="relative aspect-video w-full bg-zinc-950">
          {!active && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-b from-zinc-900 via-zinc-950 to-black p-6 text-center">
              <div className="flex size-16 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white shadow-lg backdrop-blur-sm sm:size-[4.5rem]">
                <Play className="ml-1 size-8 fill-current opacity-95 sm:size-9" aria-hidden />
              </div>
              <p className="max-w-sm text-sm text-zinc-400">
                เลื่อนมาที่บล็อกนี้ วิดีโอเล่นอัตโนมัติ — แตะปุ่ม “เปิดเสียง” ใต้คลิปหรือไอคอนลำโพงในตัวเล่น
              </p>
            </div>
          )}

          {active && iframeSrc && (
            <iframe
              key={soundUnlocked ? "with-sound" : "muted-autoplay"}
              title="The Pool Villa Space — tour (YouTube)"
              src={iframeSrc}
              className={cn(
                "absolute inset-0 size-full border-0 transition-opacity duration-500",
                iframeLoaded ? "opacity-100" : "opacity-0"
              )}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={() => setIframeLoaded(true)}
            />
          )}

          {showUnmute && (
            <div className="absolute inset-x-0 bottom-0 z-20 flex justify-center p-3 sm:p-4">
              <button
                type="button"
                onClick={() => {
                  setSoundUnlocked(true)
                  setIframeLoaded(false)
                }}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-zinc-950/85 px-4 py-2.5 text-sm font-semibold text-white shadow-lg backdrop-blur-md transition-colors hover:bg-zinc-900/95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Volume2 className="size-4 shrink-0" aria-hidden />
                เปิดเสียง
              </button>
            </div>
          )}

          {active && !iframeLoaded && (
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center bg-zinc-950"
              aria-hidden
            >
              <div className="size-10 animate-pulse rounded-full border-2 border-primary/30 border-t-primary" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function RoomGalleryLightbox({
  open,
  onOpenChange,
  images,
  roomName,
  nameTh,
  startIndex,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  images: string[]
  roomName: string
  nameTh: string
  startIndex: number
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "center" })
  const [selected, setSelected] = useState(0)

  useEffect(() => {
    if (!emblaApi) return
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap())
    setSelected(emblaApi.selectedScrollSnap())
    emblaApi.on("select", onSelect)
    return () => {
      emblaApi.off("select", onSelect)
    }
  }, [emblaApi])

  useEffect(() => {
    if (!open || !emblaApi) return
    const t = window.setTimeout(() => {
      emblaApi.scrollTo(startIndex, false)
    }, 0)
    return () => window.clearTimeout(t)
  }, [open, startIndex, emblaApi])

  const scrollTo = useCallback((i: number) => emblaApi?.scrollTo(i), [emblaApi])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className={cn(
          "flex max-h-[min(94vh,920px)] w-[min(96vw,1200px)] max-w-none flex-col gap-0 overflow-hidden border-zinc-800 bg-zinc-950 p-0 text-zinc-50 sm:max-w-none",
          "[&>[data-slot=dialog-close]]:top-4 [&>[data-slot=dialog-close]]:right-4 [&>[data-slot=dialog-close]]:rounded-md [&>[data-slot=dialog-close]]:text-zinc-100 [&>[data-slot=dialog-close]]:opacity-90 hover:[&>[data-slot=dialog-close]]:opacity-100 focus-visible:[&>[data-slot=dialog-close]]:ring-zinc-500"
        )}
      >
        <DialogHeader className="shrink-0 space-y-0 pt-6 pr-16 pb-4 pl-6 text-left">
          <DialogTitle className="text-lg font-semibold text-zinc-50">
            {roomName}
          </DialogTitle>
          <DialogDescription className="text-sm text-zinc-400">{nameTh}</DialogDescription>
        </DialogHeader>

        <div className="relative min-h-[min(62vh,640px)] flex-1 px-4">
          <div
            ref={emblaRef}
            className="h-full overflow-hidden rounded-lg bg-zinc-900/90"
            aria-label="สไลด์ดูภาพขยาย"
          >
            <div className="flex h-full touch-pan-y">
              {images.map((src, i) => (
                <div
                  key={`lb-${src}-${i}`}
                  className="flex min-h-[min(62vh,640px)] w-full shrink-0 grow-0 basis-full flex-col justify-center px-1"
                >
                  <img
                    src={src}
                    alt={`${roomName} — รูป ${i + 1}`}
                    className="max-h-[min(62vh,640px)] w-full object-contain"
                    draggable={false}
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              emblaApi?.scrollPrev()
            }}
            className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/10 bg-black/55 p-2.5 text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            aria-label="ภาพก่อนหน้า"
          >
            <ChevronLeft className="size-7" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              emblaApi?.scrollNext()
            }}
            className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/10 bg-black/55 p-2.5 text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            aria-label="ภาพถัดไป"
          >
            <ChevronRight className="size-7" />
          </button>
        </div>

        <div className="flex shrink-0 items-center justify-center gap-2 border-t border-zinc-800 bg-zinc-950 py-3 text-sm text-zinc-400">
          <span className="tabular-nums">
            {selected + 1} / {images.length}
          </span>
        </div>

        <div className="flex max-h-[22vh] gap-2 overflow-x-auto border-t border-zinc-800 bg-zinc-900/80 px-4 py-3">
          {images.map((src, i) => (
            <button
              key={`lb-thumb-${src}-${i}`}
              type="button"
              onClick={() => scrollTo(i)}
              className={cn(
                "shrink-0 overflow-hidden rounded-md ring-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                selected === i
                  ? "ring-primary ring-offset-2 ring-offset-zinc-950"
                  : "ring-transparent opacity-70 hover:opacity-100"
              )}
              aria-label={`ไปที่รูป ${i + 1}`}
              aria-current={selected === i ? "true" : undefined}
            >
              <img
                src={src}
                alt=""
                className="h-14 w-[5.25rem] object-cover sm:h-16 sm:w-28"
                draggable={false}
              />
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function RoomImageCarousel({
  images,
  roomName,
  nameTh,
  floor,
  isMaster,
}: {
  images: string[]
  roomName: string
  nameTh: string
  floor: string
  isMaster: boolean
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start" })
  const [selected, setSelected] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxStart, setLightboxStart] = useState(0)

  useEffect(() => {
    if (!emblaApi) return
    setSelected(emblaApi.selectedScrollSnap())
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap())
    emblaApi.on("select", onSelect)
    return () => {
      emblaApi.off("select", onSelect)
    }
  }, [emblaApi])

  const scrollTo = useCallback((i: number) => emblaApi?.scrollTo(i), [emblaApi])
  const openLightboxFromIndex = useCallback(
    (index: number) => {
      setLightboxStart(index)
      setLightboxOpen(true)
    },
    []
  )

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-[16/11] max-h-[14.5rem] sm:aspect-[16/10] sm:max-h-[16rem] md:max-h-[17.5rem]">
        <div
          ref={emblaRef}
          className="absolute inset-0 cursor-pointer overflow-hidden bg-muted outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
          onClick={() => openLightboxFromIndex(emblaApi?.selectedScrollSnap() ?? 0)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              openLightboxFromIndex(emblaApi?.selectedScrollSnap() ?? 0)
            }
          }}
          tabIndex={0}
          role="button"
          aria-label={`ขยายดูรูป${roomName}`}
        >
          <div className="flex h-full touch-pan-y">
            {images.map((src, i) => (
              <div
                key={`${src}-${i}`}
                className="min-w-0 shrink-0 grow-0 basis-full relative h-full flex items-center justify-center bg-muted"
              >
                <img
                  src={src}
                  alt={`${roomName} — รูป ${i + 1}`}
                  className="max-h-full max-w-full object-contain pointer-events-none select-none"
                  draggable={false}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1]">
          <div className="bg-gradient-to-t from-black/88 via-black/42 via-[40%] to-transparent px-5 pb-5 pt-[4.75rem] sm:px-6 sm:pb-6 sm:pt-[5.5rem] md:via-[46%]">
            <div className="max-w-xl">
              <h3 className="text-xl font-bold leading-tight tracking-tight text-white drop-shadow md:text-[1.35rem] md:leading-snug">
                {roomName}
              </h3>
              <p className="mt-0.5 text-sm font-medium text-white/92 md:text-[0.9375rem] drop-shadow-sm">
                {nameTh}
              </p>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute left-4 top-4 z-10 px-3 py-1.5 bg-card/90 backdrop-blur-sm rounded-full text-xs font-medium text-foreground">
          {floor}
        </div>

        {isMaster && (
          <div className="pointer-events-none absolute right-4 top-4 z-10 flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5">
            <Crown className="w-3.5 h-3.5 text-primary-foreground" />
            <span className="text-xs font-semibold text-primary-foreground">Master</span>
          </div>
        )}
      </div>

      <div className="flex gap-2 p-3 bg-muted/50 border-t border-border/60 overflow-x-auto shrink-0">
        {images.map((src, i) => (
          <button
            key={`thumb-${src}-${i}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              scrollTo(i)
            }}
            className={cn(
              "relative shrink-0 rounded-lg overflow-hidden ring-2 transition-all bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
              selected === i
                ? "ring-primary opacity-100"
                : "ring-transparent opacity-80 hover:opacity-100"
            )}
            aria-label={`ไปที่รูป ${i + 1}`}
            aria-current={selected === i ? "true" : undefined}
          >
            <img
              src={src}
              alt=""
              className="h-14 w-[5.25rem] sm:h-16 sm:w-24 object-contain"
              draggable={false}
            />
          </button>
        ))}
      </div>

      <RoomGalleryLightbox
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        images={images}
        roomName={roomName}
        nameTh={nameTh}
        startIndex={lightboxStart}
      />
    </div>
  )
}

export function RoomsSection() {
  return (
    <section id="rooms" className="py-20 md:py-32 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4">
            ห้องพักและพื้นที่ภายใน · Accommodation
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
            ข้อมูลห้องและพื้นที่ภายใน
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            ข้อมูลห้องนอน ห้องครัว และห้องนั่งเล่น · คลิกที่รูปเพื่อเปิดดูแบบขยายและสไลด์ หรือเลื่อนดูจากแถบรูปย่อ
          </p>
        </div>

        <RoomTourYouTubeVideo />

        {/* Rooms Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {rooms.map((room) => (
            <div
              key={room.name}
              className={`group bg-card rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 border border-border hover:border-primary/30 ${
                room.isMaster ? "md:col-span-2 lg:col-span-1" : ""
              }`}
            >
              <RoomImageCarousel
                images={room.images}
                roomName={room.name}
                nameTh={room.nameTh}
                floor={room.floor}
                isMaster={room.isMaster ?? false}
              />

              {/* Content */}
              <div className="p-6">
                {(room.variant === "kitchen" ||
                  room.variant === "living" ||
                  room.variant === "rooftop") &&
                room.summaryEn &&
                room.summaryTh ? (
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0 gap-0.5">
                      {room.variant === "kitchen" ? (
                        <CookingPot className="w-5 h-5 text-primary" />
                      ) : room.variant === "living" ? (
                        <Sofa className="w-5 h-5 text-primary" />
                      ) : (
                        <>
                          <Landmark className="w-4 h-4 text-primary" aria-hidden />
                          <Waves className="w-4 h-4 text-primary" aria-hidden />
                        </>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{room.summaryEn}</p>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {room.summaryTh}
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    {(room.variant ?? "bedroom") === "bedroom" &&
                      room.beds &&
                      room.bedsTh && (
                        <div className="flex items-start gap-3 mb-4">
                          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Bed className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{room.beds}</p>
                            <p className="text-sm text-muted-foreground">{room.bedsTh}</p>
                          </div>
                        </div>
                      )}
                  </>
                )}

                {/* Features */}
                <div className="flex flex-wrap gap-2">
                  {room.features.map((feature, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-secondary rounded-full text-xs font-medium text-secondary-foreground"
                    >
                      {(room.variant !== "rooftop" ||
                        feature.includes("Bathroom") ||
                        feature.includes("ห้องน้ำ")) &&
                        (feature.includes("Bathroom") || feature.includes("ห้องน้ำ") ? (
                          <Bath className="w-3 h-3 shrink-0" />
                        ) : room.variant !== "rooftop" &&
                          (feature.includes("Bathtub") || feature.includes("อ่าง")) ? (
                          <Sparkles className="w-3 h-3 shrink-0" />
                        ) : room.variant !== "rooftop" &&
                          (feature.includes("Garden") || feature.includes("สวน")) ? (
                          <Trees className="w-3 h-3 shrink-0 text-secondary-foreground/90" />
                        ) : room.variant !== "rooftop" &&
                          (feature.includes("Rooftop") ||
                          feature.includes("ดาดฟ้า") ||
                          feature.includes("rooftop")) ? (
                          <Landmark className="w-3 h-3 shrink-0 opacity-90" />
                        ) : room.variant !== "rooftop" &&
                          feature.includes("โต๊ะพูล") ? (
                          <CircleDot className="w-3 h-3 shrink-0 opacity-90" aria-hidden />
                        ) : room.variant !== "rooftop" &&
                          (feature.includes("คาราโอเกีย") ||
                            feature.includes("คาราโอเกะ")) ? (
                          <MicVocal className="w-3 h-3 shrink-0" />
                        ) : room.variant !== "rooftop" &&
                          (feature.includes("ครัว") ||
                            feature.includes("เตา") ||
                            feature.includes("ภาชนะ") ||
                            feature.includes("ไฟฟ้า")) ? (
                          <CookingPot className="w-3 h-3 shrink-0 opacity-90" />
                        ) : null)}
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
