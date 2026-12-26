"use client";

import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  Truck,
  Award,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Play,
  Pause,
  Sparkles,
  CheckCircle2,
  X,
  Maximize2,
  Image as ImageIcon,
  ArrowLeft,
  Check,
  HelpCircle,
  Volume2,
  VolumeX,
  Loader2,
} from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CertificationBar from "@/components/landing/CertificationBar";
import RingsRecentlyViewed from "@/components/rings/RingsRecentlyViewed";
import LuxurySelect from "@/components/ui/LuxurySelect";
import { ProductJsonLd, BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { useCurrency } from "@/context/CurrencyContext";
import { useAuth } from "@/context/AuthContext";
import { productsApi } from "@/lib/api/products";
import { cartApi } from "@/lib/api/orders";
import { resolveMediaUrl } from "@/lib/api/client";
import { toast } from "sonner";
import GamaVideoPlayer from "@/components/ui/GamaVideoPlayer";
import { getVideoPosterUrl } from "@/lib/cloudinaryVideo";

interface ProductDetailProps {
  productId: string;
}

interface ProductData {
  id: string;
  title: string;
  category: string;
  price: number;
  sku: string;
  metal: string;
  carat: string;
  shape: string;
  clarity: string;
  color: string;
  certification: string;
  diamond_origin: string;
  diamond_origin_label: string;
  diamond_origin_spec: string;
  certificate_number?: string;
  certificate_url?: string;
  badge: string;
  video_url: string | null;
  video_poster_url?: string | null;
  video_hls_url?: string | null;
  description: string;
  images: string[];
}

const AVAILABLE_METALS = [
  "18ct Yellow Gold",
  "18ct White Gold",
  "18ct Rose Gold",
  "Platinum",
  "Silver",
];

const UK_RING_SIZES = [
  "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"
];

export default function ProductDetailContent({ productId }: ProductDetailProps) {
  const { formatPrice } = useCurrency();
  const { isAuthenticated } = useAuth();

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [product, setProduct] = useState<ProductData | null>(null);
  const [numericId, setNumericId] = useState<number | null>(
    !isNaN(Number(productId)) ? Number(productId) : null
  );

  // Component States
  const [variants, setVariants] = useState<any[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<any | null>(null);
  const [isAutoplayPaused, setIsAutoplayPaused] = useState(false);

  const [selectedSize, setSelectedSize] = useState("M");
  const [selectedMetal, setSelectedMetal] = useState("18ct Yellow Gold");
  const [quantity, setQuantity] = useState(1);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [selectedSlide, setSelectedSlide] = useState(0);
  const [slideDirection, setSlideDirection] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const autoPlayTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [activeTab, setActiveTab] = useState<"details" | "spec" | "shipping">("details");

  // Fetch real backend product data
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setSelectedSlide(0);

    productsApi
      .getProduct(productId)
      .then((res) => {
        if (cancelled) return;
        if (!res.data) {
          setNotFound(true);
          setLoading(false);
          return;
        }

        const p = res.data;
        setNumericId(p.id);
        const imagesList = (p.images?.map((img: { url: string }) => resolveMediaUrl(img.url)) || []).filter(Boolean);

        const pVars = (p.variants || []) as any[];
        setVariants(pVars);
        const initialVar = pVars.find((v: any) => v.is_default || v.isDefault) || pVars[0] || null;
        setSelectedVariant(initialVar);

        let initialMetal = "18ct Yellow Gold";
        if (initialVar) {
          const mType = (initialVar.metal_type || initialVar.metalType || "").replace("-", " ").replace(/\b\w/g, (l: string) => l.toUpperCase());
          const mKarat = initialVar.metal_karat || initialVar.metalKarat || "";
          initialMetal = [mKarat, mType].filter(Boolean).join(" ");
          if (!initialMetal && mType) initialMetal = mType;
          if (!initialMetal) initialMetal = "18ct Yellow Gold";
          const sVal = initialVar.size || initialVar.length || initialVar.bangle_size || initialVar.bangleSize;
          if (sVal) setSelectedSize(sVal);
        } else if (p.metal_type) {
          const mType = (p.metal_type || "").replace("-", " ").replace(/\b\w/g, (l: string) => l.toUpperCase());
          const mKarat = p.metal_karat || "";
          initialMetal = [mKarat, mType].filter(Boolean).join(" ") || "18ct Yellow Gold";
        }
        setSelectedMetal(initialMetal);

        const isPlainProduct = p.diamond_cut === "plain" || (
          !p.diamond_type &&
          !parseFloat(String(p.diamond_spec?.total_carat_weight || 0)) &&
          !parseFloat(String(p.diamond_spec?.carat_weight || 0))
        );

        const rawOrigin = isPlainProduct ? "" : (
          p.diamond_spec?.diamond_origin ||
          p.diamond_spec?.diamondOrigin ||
          p.diamond_origin ||
          (p.diamondTypeDetail?.name?.toLowerCase().includes("natural") ? "natural" : "") ||
          (p.diamondTypeDetail?.name?.toLowerCase().includes("lab") ? "lab_grown" : "") ||
          "lab_grown"
        ).toLowerCase();
        const isNatural = rawOrigin === "natural";
        const diamondOriginLabel = isPlainProduct ? "Pure Metal Jewellery" : (isNatural ? "Certified Natural Diamond" : "Certified Lab Diamond");
        const diamondOriginSpec = isPlainProduct ? "Plain Metal" : (isNatural ? "Natural Diamond" : "Lab Grown Diamond");

        const certLab = isPlainProduct ? "" : String(p.diamond_spec?.certification_lab || p.diamond_spec?.certificationLab || "GIA").toUpperCase();
        const certDisplay = isPlainProduct ? "" : (certLab && certLab !== "NONE" ? `${certLab} Certified` : "Certified");

        const loadedProduct: ProductData = {
          id: String(p.id),
          title: p.name,
          category: p.category || "Engagement Ring",
          price: typeof p.base_price === "number" ? p.base_price : parseFloat(String(p.base_price || 0)),
          sku: initialVar?.sku || p.sku || `GD-${p.id}`,
          metal: initialMetal,
          carat: isPlainProduct ? "" : (p.diamond_spec?.total_carat_weight
            ? `${p.diamond_spec.total_carat_weight}ct`
            : p.diamond_spec?.carat_weight
            ? `${p.diamond_spec.carat_weight}ct`
            : "0.50ct"),
          shape: isPlainProduct ? "Plain" : (p.diamond_cut || p.diamond_spec?.diamond_shape || "Round Cut"),
          clarity: isPlainProduct ? "" : String(p.diamond_spec?.clarity_grade || p.diamond_spec?.clarityGrade || "VS1"),
          color: isPlainProduct ? "" : String(p.diamond_spec?.colour_grade || p.diamond_spec?.colourGrade || "F"),
          certification: certDisplay,
          diamond_origin: rawOrigin,
          diamond_origin_label: diamondOriginLabel,
          diamond_origin_spec: diamondOriginSpec,
          certificate_number: p.diamond_spec?.certificate_number || p.diamond_spec?.certificateNumber || "",
          certificate_url: p.diamond_spec?.certificate_url || p.diamond_spec?.certificateUrl || "",
          badge: p.is_featured ? "FEATURED" : "SIGNATURE",
          description: p.description || (isPlainProduct
            ? "Expertly crafted from the finest precious metals by master goldsmiths. Designed for timeless elegance."
            : "Meticulously crafted by master goldsmiths, featuring hand-selected certified diamonds handset into solid precious metal. Designed for everlasting brilliance."),
          video_url: p.video_url || p.videoUrl || null,
          video_poster_url: p.video_poster_url || null,
          video_hls_url: p.video_hls_url || null,
          images: imagesList,
        };

        setProduct(loadedProduct);
        setLoading(false);

        // Track in Recently Viewed
        try {
          const mainImg = imagesList[0] || p.thumbnail || p.images?.[0]?.url || "/shopbycategory/engement_ring.png";
          const itemToStore = {
            title: p.name,
            rawPrice: typeof p.base_price === "number" ? p.base_price : parseFloat(String(p.base_price || 0)),
            hasPrefix: false,
            href: `/product/${p.id || p.slug || productId}`,
            badge: p.is_featured ? "FEATURED" : null,
            image: mainImg,
          };
          const existing = JSON.parse(localStorage.getItem("gama_recently_viewed") || "[]");
          const filtered = Array.isArray(existing) ? existing.filter((item: any) => item.href !== itemToStore.href) : [];
          filtered.unshift(itemToStore);
          localStorage.setItem("gama_recently_viewed", JSON.stringify(filtered.slice(0, 8)));
        } catch {}
      })
      .catch(() => {
        if (cancelled) return;
        setNotFound(true);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productId]);

  // Handle manual variant selection
  const handleSelectVariant = (varId: number) => {
    const found = variants.find((v) => v.id === varId);
    if (found) {
      setSelectedVariant(found);
      const mType = (found.metal_type || found.metalType || "").replace("-", " ").replace(/\b\w/g, (l: string) => l.toUpperCase());
      const mKarat = found.metal_karat || found.metalKarat || "";
      const metalStr = [mKarat, mType].filter(Boolean).join(" ");
      if (metalStr) {
        setSelectedMetal(metalStr);
      }
      const sVal = found.size || found.length || found.bangle_size || found.bangleSize;
      if (sVal) setSelectedSize(sVal);

      setIsAutoplayPaused(true);
      setSlideDirection(1);
      setSelectedSlide(0);
    }
  };

  const selectedVariantPrice = selectedVariant
    ? typeof selectedVariant.price === "number"
      ? selectedVariant.price
      : parseFloat(String(selectedVariant.price || 0))
    : null;

  const dynamicPrice = selectedVariantPrice ?? (product?.price || 0);

  // Exactly ONE image per unique metal group (never duplicate images per size variant)
  const metalImages = useMemo(() => {
    const list: { metalKey: string; metalLabel: string; url: string; variantId: number }[] = [];
    const seenMetals = new Set<string>();
    const seenUrls = new Set<string>();

    (variants || []).forEach((v) => {
      const mType = (v.metal_type || (v as any).metalType || "").toLowerCase();
      const mKarat = (v.metal_karat || (v as any).metalKarat || "").trim();
      const metalKey = `${mType}__${mKarat}`;
      const img = v.images?.find((i: any) => i.isPrimary || i.is_primary)?.url || v.images?.[0]?.url;
      const cleanImg = resolveMediaUrl(img);

      if (cleanImg && !seenMetals.has(metalKey) && !seenUrls.has(cleanImg)) {
        seenMetals.add(metalKey);
        seenUrls.add(cleanImg);
        const metalLabel = [mKarat, mType.replace("-", " ").replace(/\b\w/g, (l: string) => l.toUpperCase())].filter(Boolean).join(" ");
        list.push({
          metalKey,
          metalLabel: metalLabel || "Precious Metal",
          url: cleanImg,
          variantId: v.id,
        });
      }
    });

    return list;
  }, [variants]);

  const selectedMetalType = (selectedVariant?.metal_type || (selectedVariant as any)?.metalType || "").toLowerCase();
  const selectedMetalKarat = (selectedVariant?.metal_karat || (selectedVariant as any)?.metalKarat || "").trim();
  const currentMetalKey = `${selectedMetalType}__${selectedMetalKarat}`;
  const currentMetalEntry = metalImages.find((m) => m.metalKey === currentMetalKey) || metalImages[0];
  const currentMetalImage = currentMetalEntry?.url;

  // General non-variant product images
  const generalProductImages = useMemo(() => {
    const metalUrls = new Set(metalImages.map((m) => m.url));
    const seen = new Set<string>();
    const list: string[] = [];
    (product?.images || []).forEach((img) => {
      const clean = resolveMediaUrl(img);
      if (clean && !metalUrls.has(clean) && !seen.has(clean)) {
        seen.add(clean);
        list.push(clean);
      }
    });
    return list;
  }, [product?.images, metalImages]);

  // Gallery images: ONLY ONE image per metal, plus unique general product photos. Never one image per size variant!
  const galleryImages = useMemo(() => {
    const result: string[] = [];
    const seen = new Set<string>();

    // 1. Current selected metal image comes first
    if (currentMetalImage) {
      seen.add(currentMetalImage);
      result.push(currentMetalImage);
    }

    // 2. Exactly one image for each other unique metal
    metalImages.forEach((m) => {
      if (!seen.has(m.url)) {
        seen.add(m.url);
        result.push(m.url);
      }
    });

    // 3. General non-variant product images
    generalProductImages.forEach((url) => {
      if (!seen.has(url)) {
        seen.add(url);
        result.push(url);
      }
    });

    // Fallback if empty
    if (result.length === 0 && (product?.images || []).length > 0) {
      return Array.from(new Set(product!.images));
    }

    return result;
  }, [currentMetalImage, metalImages, generalProductImages, product?.images]);

  const handleAddToCart = async () => {
    if (!product) return;
    try {
      const variantId = selectedVariant?.id;
      const mType = (selectedVariant?.metal_type || selectedVariant?.metalType || "").replace("-", " ").replace(/\b\w/g, (l: string) => l.toUpperCase());
      const mKarat = selectedVariant?.metal_karat || selectedVariant?.metalKarat || "";
      const currentMetal = [mKarat, mType].filter(Boolean).join(" ") || selectedMetal;

      if (isAuthenticated && numericId) {
        await cartApi.addItem(numericId, selectedSize, quantity, variantId);
      }

      const existingCart = JSON.parse(localStorage.getItem("gama_cart") || "[]");
      existingCart.push({
        id: numericId || product.id,
        variant_id: variantId,
        title: product.title,
        price: dynamicPrice,
        metal: currentMetal,
        size: selectedSize,
        quantity,
        image: galleryImages[0] || undefined,
      });
      localStorage.setItem("gama_cart", JSON.stringify(existingCart));
      window.dispatchEvent(new Event("cartUpdated"));
      toast.success(`${product.title} added to bag!`);
    } catch {
      toast.error("Failed to add to bag");
    }
  };

  // Build Media Items safely with useMemo to prevent unnecessary re-renders
  const mediaItems: { type: "image" | "video"; src?: string; poster?: string; alt: string; metalKey?: string; variantId?: number; isFallback?: boolean }[] = useMemo(() => {

    const items: { type: "image" | "video"; src?: string; poster?: string; alt: string; metalKey?: string; variantId?: number; isFallback?: boolean }[] = [
      ...galleryImages.map((img, i) => {
        const matchingMetal = metalImages.find((m) => m.url === img);
        return {
          type: "image" as const,
          src: resolveMediaUrl(img, { width: 1200, type: "image" }),
          alt: matchingMetal ? `${product?.title || "Product"} — ${matchingMetal.metalLabel}` : `${product?.title || "Product"} view ${i + 1}`,
          metalKey: matchingMetal?.metalKey,
          variantId: matchingMetal?.variantId,
        };
      }),
    ];

    if (product?.video_url) {
      const resolvedVideo = resolveMediaUrl(product.video_url);
      const generatedPoster =
        product.video_poster_url ||
        getVideoPosterUrl(product.video_url, { width: 720 }) ||
        galleryImages[0] ||
        "";
      items.push({
        type: "video" as const,
        src: resolvedVideo,
        poster: generatedPoster,
        alt: "360° Showcase",
      });
    }

    if (items.length === 0) {
      items.push({
        type: "image" as const,
        alt: product?.title || "Product Image",
        isFallback: true,
      });
    }

    return items;
  }, [galleryImages, metalImages, product?.video_url, product?.video_poster_url, product?.title]);

  const totalSlides = mediaItems.length;

  const goToSlide = useCallback(
    (index: number, dir?: number) => {
      setSlideDirection(dir !== undefined ? dir : index > selectedSlide ? 1 : -1);
      setSelectedSlide(index);
      if (index !== totalSlides - 1) setIsPlayingVideo(false);
    },
    [selectedSlide, totalSlides]
  );

  const nextSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    goToSlide((selectedSlide + 1) % totalSlides, 1);
  }, [selectedSlide, totalSlides, goToSlide]);

  const prevSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    goToSlide((selectedSlide - 1 + totalSlides) % totalSlides, -1);
  }, [selectedSlide, totalSlides, goToSlide]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") nextSlide();
      if (e.key === "ArrowLeft") prevSlide();
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextSlide, prevSlide]);

  // Auto-play (only if more than 1 slide)
  useEffect(() => {
    if (totalSlides <= 1 || isHovering || isPlayingVideo || isFullscreen || isAutoplayPaused) {
      if (autoPlayTimer.current) {
        clearInterval(autoPlayTimer.current);
        autoPlayTimer.current = null;
      }
      return;
    }
    autoPlayTimer.current = setInterval(() => {
      setSlideDirection(1);
      setSelectedSlide((prev) => (prev + 1) % totalSlides);
    }, 4500);
    return () => {
      if (autoPlayTimer.current) clearInterval(autoPlayTimer.current);
    };
  }, [isHovering, isPlayingVideo, isFullscreen, isAutoplayPaused, totalSlides]);

  // Auto-play video whenever the video slide is in front
  useEffect(() => {
    const isCurrentVideo = mediaItems[selectedSlide]?.type === "video";
    if (isCurrentVideo) {
      setIsPlayingVideo(true);
      const vid = videoRef.current;
      if (vid) {
        vid.muted = isVideoMuted;
        vid.playsInline = true;
        const playPromise = vid.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setIsVideoPlaying(true);
            })
            .catch(() => {
              // If browser strictly requires muted on first play
              if (vid) {
                vid.muted = true;
                setIsVideoMuted(true);
                vid.play().then(() => setIsVideoPlaying(true)).catch(() => {
                  setIsVideoPlaying(false);
                });
              }
            });
        }
      }
    } else {
      setIsPlayingVideo(false);
      if (videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause();
      }
    }
  }, [selectedSlide]);

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? "100%" : "-100%",
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction > 0 ? "-100%" : "100%",
      opacity: 0,
    }),
  };

  const isRing = product?.category
    ? !product.category.toLowerCase().includes("earring") &&
      !product.category.toLowerCase().includes("necklace") &&
      !product.category.toLowerCase().includes("bracelet")
    : true;

  // ── 1. LOADING SKELETON ──
  if (loading) {
    return (
      <div className="page-bg" style={{ backgroundColor: "#000000", color: "#ffffff", minHeight: "100vh" }}>
        <Header />
        <main style={{ maxWidth: "1360°px", margin: "0 auto", padding: "44px 28px 80px" }}>
          {/* Skeleton 2-Column */}
          <div style={{ display: "grid", gridTemplateColumns: "1.18fr 0.82fr", gap: "44px", alignItems: "start" }}>
            {/* Left Media Skeleton */}
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", width: "100%" }}>
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "440px",
                  maxHeight: "calc(100vh - 210px)",
                  backgroundColor: "#080808",
                  border: "1px solid rgba(198, 164, 95, 0.2)",
                  borderRadius: "4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(90deg, transparent, rgba(198, 164, 95, 0.06), transparent)",
                    animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                  }}
                />
                <Sparkles size={34} color="rgba(198, 164, 95, 0.3)" />
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    style={{
                      width: "40px",
                      height: "40px",
                      backgroundColor: "#0d0d0d",
                      border: "1px solid rgba(255, 255, 255, 0.06)",
                      borderRadius: "2px",
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Right Details Skeleton */}
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <div style={{ width: "90px", height: "12px", backgroundColor: "rgba(198,164,95,0.3)", borderRadius: "2px" }} />
              <div style={{ width: "85%", height: "28px", backgroundColor: "rgba(255,255,255,0.08)", borderRadius: "2px" }} />
              <div style={{ width: "130px", height: "12px", backgroundColor: "rgba(255,255,255,0.05)", borderRadius: "2px" }} />
              <div style={{ width: "100%", height: "70px", backgroundColor: "#0a0a0a", border: "1px solid rgba(198,164,95,0.15)", borderRadius: "4px" }} />
              <div style={{ width: "100%", height: "44px", backgroundColor: "#0d0d0d", border: "1px solid rgba(198,164,95,0.2)", borderRadius: "4px" }} />
              <div style={{ width: "100%", height: "50px", backgroundColor: "rgba(198, 164, 95, 0.3)", borderRadius: "4px" }} />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // ── 2. NOT FOUND STATE ──
  if (notFound || !product) {
    return (
      <div className="page-bg" style={{ backgroundColor: "#000000", color: "#ffffff", minHeight: "100vh" }}>
        <Header />
        <main style={{ maxWidth: "800px", margin: "80px auto", padding: "0 24px", textAlign: "center" }}>
          <Sparkles size={48} color="#c6a45f" style={{ margin: "0 auto 20px" }} />
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "32px", marginBottom: "16px", color: "#ffffff" }}>
            Piece Not Found
          </h1>
          <p style={{ color: "#888888", fontSize: "14px", lineHeight: "1.6", marginBottom: "32px" }}>
            The fine jewellery piece you are looking for may have been archived or is temporarily unavailable in our vault.
          </p>
          <Link
            href="/engagement-rings"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              backgroundColor: "#c6a45f",
              color: "#000000",
              padding: "14px 28px",
              fontSize: "12px",
              fontWeight: "700",
              letterSpacing: "2px",
              textTransform: "uppercase",
              textDecoration: "none",
              borderRadius: "2px",
            }}
          >
            <ArrowLeft size={16} /> Explore All Collections
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const currentMedia = mediaItems[selectedSlide] || mediaItems[0];

  // ── 3. LOADED PRODUCT STATE ──
  return (
    <div className="page-bg" style={{ backgroundColor: "#000000", color: "#ffffff", minHeight: "100vh" }}>
      {/* SEO: Product Structured Data */}
      <ProductJsonLd
        name={product.title}
        description={product.description}
        image={galleryImages.filter(Boolean) as string[]}
        sku={product.sku}
        price={dynamicPrice}
        currency="GBP"
        category={product.category}
        url={`https://www.gamajewels.com/product/${productId}`}
        availability="InStock"
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", href: "/" },
          { name: product.category || "Jewellery", href: `/${(product.category || "rings").toLowerCase().replace(/\s+/g, "-")}` },
          { name: product.title, href: `/product/${productId}` },
        ]}
      />
      <Header />

      {/* Main Container with Ample Breathing Room Below Navbar */}
      <main style={{ maxWidth: "1360°px", margin: "0 auto", padding: "44px 28px 80px" }}>
        
        {/* 2-Column Luxury Layout: Responsive 1-col on mobile/tablet, 1.18fr / 0.82fr on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.18fr_0.82fr] gap-8 lg:gap-12 items-start">
          
          {/* ── LEFT: PROMINENT MEDIA SHOWCASE ── */}
          <div
            style={{ display: "flex", flexDirection: "column", gap: "10px", width: "100%" }}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
          >
            {/* Main Image Slider Viewport */}
            <div
              className="relative w-full h-[320px] sm:h-[400px] lg:h-[450px] max-h-[calc(100vh-210px)] bg-[#060606] border border-[#c6a45f]/25 rounded-[4px] overflow-hidden flex items-center justify-center shadow-[0_12px_40px_rgba(0,0,0,0.7)]"
            >
              {/* Badge */}
              {product.badge && (
                <span
                  style={{
                    position: "absolute",
                    top: "14px",
                    left: "14px",
                    zIndex: 10,
                    backgroundColor: "#c6a45f",
                    color: "#000000",
                    fontSize: "8.5px",
                    fontWeight: "700",
                    letterSpacing: "1.2px",
                    padding: "3px 8px",
                    textTransform: "uppercase",
                    borderRadius: "2px",
                  }}
                >
                  {product.badge}
                </span>
              )}

              {/* Slide Counter */}
              {totalSlides > 1 && (
                <div
                  style={{
                    position: "absolute",
                    top: "14px",
                    right: "14px",
                    zIndex: 10,
                    backgroundColor: "rgba(0, 0, 0, 0.65)",
                    backdropFilter: "blur(6px)",
                    padding: "3px 8px",
                    fontSize: "9.5px",
                    letterSpacing: "1px",
                    color: "#aaaaaa",
                    borderRadius: "2px",
                  }}
                >
                  {selectedSlide + 1} / {totalSlides}
                </div>
              )}

              {/* Fullscreen Button */}
              {currentMedia.src && (
                <button
                  onClick={() => setIsFullscreen(true)}
                  style={{
                    position: "absolute",
                    bottom: "14px",
                    right: "14px",
                    zIndex: 10,
                    backgroundColor: "rgba(0, 0, 0, 0.5)",
                    backdropFilter: "blur(6px)",
                    border: "1px solid rgba(255, 255, 255, 0.15)",
                    width: "32px",
                    height: "32px",
                    borderRadius: "2px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    color: "#ffffff",
                    transition: "all 0.2s ease",
                  }}
                  aria-label="View fullscreen"
                >
                  <Maximize2 size={13} />
                </button>
              )}

              {/* Nav Arrows */}
              {totalSlides > 1 && (
                <>
                  <button
                    onClick={prevSlide}
                    style={{
                      position: "absolute",
                      left: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      zIndex: 10,
                      width: "36px",
                      height: "36px",
                      backgroundColor: "rgba(0, 0, 0, 0.55)",
                      backdropFilter: "blur(6px)",
                      border: "1px solid rgba(198, 164, 95, 0.3)",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      color: "#ffffff",
                      transition: "all 0.2s ease",
                    }}
                    aria-label="Previous"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  <button
                    onClick={nextSlide}
                    style={{
                      position: "absolute",
                      right: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      zIndex: 10,
                      width: "36px",
                      height: "36px",
                      backgroundColor: "rgba(0, 0, 0, 0.55)",
                      backdropFilter: "blur(6px)",
                      border: "1px solid rgba(198, 164, 95, 0.3)",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      color: "#ffffff",
                      transition: "all 0.2s ease",
                    }}
                    aria-label="Next"
                  >
                    <ChevronRight size={16} />
                  </button>
                </>
              )}

              {/* Animated Slides */}
              <AnimatePresence initial={false} custom={slideDirection} mode="popLayout">
                <motion.div
                  key={`${selectedSlide}-${currentMetalImage || 'default'}`}
                  custom={slideDirection}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}
                >
                  {currentMedia.type === "image" ? (
                    currentMedia.isFallback ? (
                      <div
                        style={{
                          width: "100%",
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "10px",
                          backgroundColor: "#080808",
                        }}
                      >
                        <ImageIcon size={40} color="rgba(198, 164, 95, 0.4)" />
                        <span style={{ fontSize: "11px", color: "#777777", letterSpacing: "1px", textTransform: "uppercase" }}>
                          Image Coming Soon
                        </span>
                      </div>
                    ) : (
                      <img
                        src={currentMedia.src}
                        alt={currentMedia.alt}
                        loading="eager"
                        decoding="async"
                        style={{ width: "100%", height: "100%", objectFit: "contain", padding: "8px" }}
                        draggable={false}
                      />
                    )
                  ) : (
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: "#000000",
                        overflow: "hidden",
                      }}
                    >
                      <GamaVideoPlayer
                        src={currentMedia.src || ""}
                        poster={currentMedia.poster || getVideoPosterUrl(currentMedia.src || "", { width: 720 }) || galleryImages[0] || undefined}
                        alt={`${product?.title || "Product"} 360 Showcase`}
                        width={720}
                        autoPlay={true}
                        muted={true}
                        loop={true}
                        showBadge={true}
                        badgeText="360° View"
                        showCustomControls={true}
                        pauseWhenOutOfView={true}
                        onFullscreen={() => setIsFullscreen(true)}
                        style={{ width: "100%", height: "100%" }}
                      />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Thumbnail Strip: Compact, Clean Wrap, NO Scrollbar */}
            {totalSlides > 1 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", width: "100%", justifyContent: "flex-start", overflow: "hidden" }}>
                {mediaItems.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      goToSlide(idx);
                      if (item.variantId) {
                        handleSelectVariant(item.variantId);
                      }
                    }}
                    style={{
                      flexShrink: 0,
                      width: "40px",
                      height: "40px",
                      border: selectedSlide === idx ? "2px solid #c6a45f" : "1px solid rgba(255, 255, 255, 0.12)",
                      backgroundColor: "#0d0d0d",
                      cursor: "pointer",
                      overflow: "hidden",
                      opacity: selectedSlide === idx ? 1 : 0.5,
                      transition: "all 0.2s ease",
                      padding: 0,
                      position: "relative",
                      borderRadius: "2px",
                    }}
                  >
                    {item.type === "video" ? (
                      <div style={{ width: "100%", height: "100%", position: "relative", backgroundColor: "#0e0e0e" }}>
                        <img
                          src={
                            item.poster ||
                            getVideoPosterUrl(item.src || "", { width: 80, height: 80, crop: "fill" }) ||
                            galleryImages[0] ||
                            "/shopbycategory/engement_ring.png"
                          }
                          alt="Video thumbnail"
                          loading="lazy"
                          decoding="async"
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          onError={(e) => {
                            if (galleryImages[0] && (e.currentTarget as HTMLImageElement).src !== galleryImages[0]) {
                              (e.currentTarget as HTMLImageElement).src = galleryImages[0];
                            }
                          }}
                        />
                        <div
                          style={{
                            position: "absolute",
                            inset: 0,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor: "rgba(0, 0, 0, 0.45)",
                            gap: "2px",
                          }}
                        >
                          <Play size={10} fill="#c6a45f" color="#c6a45f" />
                          <span style={{ fontSize: "7px", letterSpacing: "0.5px", color: "#c6a45f", fontWeight: 700 }}>360°</span>
                        </div>
                      </div>
                    ) : item.src ? (
                      <img src={item.src} alt={item.alt} loading="lazy" decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <ImageIcon size={14} color="#777777" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── RIGHT: INTACT, CLEAN & USER-FRIENDLY TEXT & PURCHASING SECTION ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            
            {/* Header: Category & Title & SKU */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                <span style={{ fontSize: "10.5px", letterSpacing: "2px", color: "#c6a45f", textTransform: "uppercase", fontWeight: "700" }}>
                  {product.category}
                </span>
                <span style={{ fontSize: "10px", color: "#555555" }}>•</span>
                <span style={{ fontSize: "10px", color: "#888888", letterSpacing: "1px", textTransform: "uppercase" }}>
                  {product.diamond_origin_label}
                </span>
              </div>
              <h1
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "24px",
                  fontWeight: "600",
                  letterSpacing: "0.4px",
                  color: "#ffffff",
                  lineHeight: "1.3",
                  marginBottom: "8px",
                }}
              >
                {product.title}
              </h1>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "11px", color: "#666666" }}>
                <span>SKU: <strong style={{ color: "#999999", fontWeight: "500" }}>{selectedVariant?.sku || product.sku}</strong></span>
              </div>
            </div>

            {/* Luxury Pricing Card */}
            <div
              style={{
                backgroundColor: "#0a0a0a",
                border: "1px solid rgba(198, 164, 95, 0.2)",
                borderRadius: "4px",
                padding: "14px 18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "12px",
              }}
            >
              <div>
                <div style={{ fontSize: "9.5px", letterSpacing: "1px", color: "#888888", textTransform: "uppercase", marginBottom: "2px" }}>
                  Total Price (Inc. Taxes)
                </div>
                <div
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: "28px",
                    fontWeight: "700",
                    color: "#c6a45f",
                    letterSpacing: "0.5px",
                    lineHeight: "1.1",
                  }}
                >
                  {formatPrice(dynamicPrice)}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px" }}>
                <span style={{ fontSize: "11px", color: "#e0e0e0", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <CheckCircle2 size={13} color="#c6a45f" /> Fully Insured Express Delivery
                </span>
                <span style={{ fontSize: "10px", color: "#777777" }}>Dispatched in discreet luxury packaging</span>
              </div>
            </div>

            {(() => {
              const breakdown = (selectedVariant as any)?.price_breakdown || (selectedVariant as any)?.priceBreakdown;
              if (!breakdown || !breakdown.is_dynamic) return null;
              return (
                <div
                  style={{
                    marginTop: "-8px",
                    marginBottom: "14px",
                    padding: "10px 12px",
                    backgroundColor: "rgba(198, 164, 95, 0.06)",
                    border: "1px solid rgba(198, 164, 95, 0.22)",
                    borderRadius: "4px",
                    fontSize: "11px",
                    color: "#cccccc",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                  }}
                >
                  <span style={{ color: "#c6a45f", fontWeight: 600, letterSpacing: "0.5px", textTransform: "uppercase", fontSize: "10px" }}>
                    ✦ Live Gold Pricing
                  </span>
                  <span style={{ color: "#b5b5b5" }}>
                    Metal ({breakdown.metal_weight_grams}g × {formatPrice(breakdown.rate_per_gram)}/g): <strong style={{ color: "#fff" }}>{formatPrice(breakdown.metal_cost)}</strong>
                    {breakdown.stone_price > 0 && (
                      <> • Diamond/Stone: <strong style={{ color: "#fff" }}>{formatPrice(breakdown.stone_price)}</strong></>
                    )}
                    {breakdown.making_charge > 0 && (
                      <> • Making: <strong style={{ color: "#fff" }}>{formatPrice(breakdown.making_charge)}</strong></>
                    )}
                  </span>
                </div>
              );
            })()}

            {/* Variants / Metal Selection */}
            {variants.length > 0 ? (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <label style={{ fontSize: "11px", fontWeight: "600", color: "#aaaaaa", textTransform: "uppercase", letterSpacing: "1.2px" }}>
                    Selected Specification
                  </label>
                  <span style={{ fontSize: "10px", color: "#c6a45f" }}>{variants.length} options available</span>
                </div>
                <LuxurySelect
                  value={selectedVariant?.id || ""}
                  onChange={(val) => handleSelectVariant(Number(val))}
                  options={variants.map((v) => {
                    const metalLabel = (v.metal_type || v.metalType || "").replace("-", " ").replace(/\b\w/g, (l: string) => l.toUpperCase());
                    const karatLabel = v.metal_karat || v.metalKarat || "";
                    const dimLabel = v.size ? `Size ${v.size}` : v.length ? v.length : v.bangle_size || v.bangleSize || "";
                    const vPrice = typeof v.price === "number" ? v.price : parseFloat(String(v.price || 0));
                    const detailsStr = [metalLabel, karatLabel, dimLabel].filter(Boolean).join(" · ");
                    return {
                      value: v.id,
                      label: `${detailsStr || v.sku} — ${formatPrice(vPrice)}`,
                    };
                  })}
                />
              </div>
            ) : (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <label style={{ fontSize: "11px", fontWeight: "600", color: "#aaaaaa", textTransform: "uppercase", letterSpacing: "1.2px" }}>
                    Precious Metal: <span style={{ color: "#ffffff", fontWeight: "700" }}>{selectedMetal}</span>
                  </label>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "8px" }}>
                  {AVAILABLE_METALS.map((m) => {
                    const isSelected = selectedMetal === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setSelectedMetal(m);
                          const found = variants.find((v) => {
                            const mType = (v.metal_type || v.metalType || "").replace("-", " ").replace(/\b\w/g, (l: string) => l.toUpperCase());
                            const mKarat = v.metal_karat || v.metalKarat || "";
                            const mName = [mKarat, mType].filter(Boolean).join(" ");
                            return mName.toLowerCase() === m.toLowerCase() || mType.toLowerCase() === m.toLowerCase();
                          });
                          if (found) {
                            setSelectedVariant(found);
                            const mKey = `${(found.metal_type || (found as any).metalType || "").toLowerCase()}__${((found.metal_karat || (found as any).metalKarat || "")).trim()}`;
                            const targetIdx = mediaItems.findIndex((it) => it.metalKey === mKey);
                            if (targetIdx >= 0) {
                              goToSlide(targetIdx);
                            }
                          }
                        }}
                        style={{
                          padding: "10px 12px",
                          fontSize: "11px",
                          letterSpacing: "0.5px",
                          backgroundColor: isSelected ? "#16140e" : "#0a0a0a",
                          color: isSelected ? "#c6a45f" : "#888888",
                          border: isSelected ? "1px solid #c6a45f" : "1px solid rgba(255, 255, 255, 0.08)",
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                          borderRadius: "3px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <span>{m}</span>
                        {isSelected && <Check size={13} color="#c6a45f" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selector (If ring or applicable) */}
            {isRing && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <label style={{ fontSize: "11px", fontWeight: "600", color: "#aaaaaa", textTransform: "uppercase", letterSpacing: "1.2px" }}>
                    Ring Size
                  </label>
                  <span style={{ fontSize: "10.5px", color: "#888888", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <HelpCircle size={12} color="#c6a45f" /> Complimentary Resizing within 15 Days
                  </span>
                </div>
                <LuxurySelect
                  value={selectedSize}
                  onChange={(val) => setSelectedSize(String(val))}
                  options={UK_RING_SIZES.map((size) => ({
                    value: size,
                    label: `UK Size ${size}${size === "M" ? " (Standard Medium)" : ""}`,
                  }))}
                />
              </div>
            )}

            {/* Add to Bag CTA & Custom Design Link */}
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "2px" }}>
              <button
                onClick={handleAddToCart}
                style={{
                  width: "100%",
                  height: "50px",
                  backgroundColor: "#c6a45f",
                  color: "#000000",
                  border: "none",
                  fontSize: "12px",
                  fontWeight: "700",
                  letterSpacing: "2px",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                  boxShadow: "0 4px 20px rgba(198, 164, 95, 0.3)",
                  transition: "all 0.2s ease",
                  borderRadius: "3px",
                }}
              >
                <ShoppingBag size={16} /> ADD TO SHOPPING BAG • {formatPrice(dynamicPrice)}
              </button>

              <Link
                href="/bespoke"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  border: "1px solid rgba(198, 164, 95, 0.35)",
                  color: "#c6a45f",
                  padding: "11px",
                  fontSize: "10.5px",
                  fontWeight: "600",
                  letterSpacing: "1.2px",
                  textTransform: "uppercase",
                  textDecoration: "none",
                  transition: "all 0.2s ease",
                  borderRadius: "3px",
                  backgroundColor: "#070707",
                }}
              >
                <Sparkles size={13} color="#c6a45f" /> Request Custom Diamond or Metal
              </Link>
            </div>

            {/* Trust Badges Enclosed Card */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px",
                padding: "14px 16px",
                backgroundColor: "#080808",
                border: "1px solid rgba(255, 255, 255, 0.06)",
                borderRadius: "4px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "10.5px", color: "#999999" }}>
                <Shield size={14} color="#c6a45f" /> 6-Month Warranty
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "10.5px", color: "#999999" }}>
                <Truck size={14} color="#c6a45f" /> Insured Delivery
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "10.5px", color: "#999999" }}>
                <Award size={14} color="#c6a45f" /> Certified Diamonds
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "10.5px", color: "#999999" }}>
                <RefreshCw size={14} color="#c6a45f" /> 14-Day Exchange
              </div>
            </div>

            {/* Tabbed Product Information */}
            <div style={{ marginTop: "4px" }}>
              {/* Tab Navigation */}
              <div style={{ display: "flex", gap: "20px", borderBottom: "1px solid rgba(255, 255, 255, 0.1)", marginBottom: "14px" }}>
                {(["details", "spec", "shipping"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    style={{
                      background: "none",
                      border: "none",
                      borderBottom: activeTab === tab ? "2px solid #c6a45f" : "2px solid transparent",
                      color: activeTab === tab ? "#c6a45f" : "#777777",
                      paddingBottom: "8px",
                      fontSize: "11px",
                      fontWeight: "600",
                      letterSpacing: "1.2px",
                      textTransform: "uppercase",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {tab === "details" ? "Overview" : tab === "spec" ? "Specifications" : "Delivery & Care"}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              {activeTab === "details" && (
                <div style={{ fontSize: "11.5px", lineHeight: "1.7", color: "#a5a5a5" }}>
                  <p style={{ marginBottom: "10px" }}>
                    {product.description || "Each piece is meticulously crafted with the finest attention to detail, balancing timeless elegance with modern luxury craftsmanship."}
                  </p>
                  <ul style={{ paddingLeft: "14px", display: "flex", flexDirection: "column", gap: "4px", color: "#8e8e8e" }}>
                    {product.diamond_origin_spec !== "Plain Metal" && (
                      <li>
                        Handset {product.diamond_origin === "natural" ? "certified natural diamonds" : "certified lab-grown diamonds"} for maximum brilliance
                      </li>
                    )}
                    <li>Solid precious metal composition</li>
                    <li>Includes signature presentation box {product.certification ? "and certificate" : ""}</li>
                  </ul>
                </div>
              )}

              {activeTab === "spec" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", fontSize: "11px", color: "#a5a5a5" }}>
                  <div style={{ padding: "6px 8px", backgroundColor: "#090909", borderRadius: "2px" }}>
                    <span style={{ color: "#777777", display: "block", fontSize: "9.5px", textTransform: "uppercase" }}>Metal</span>
                    <strong style={{ color: "#ffffff" }}>{selectedMetal}</strong>
                  </div>
                  <div style={{ padding: "6px 8px", backgroundColor: "#090909", borderRadius: "2px" }}>
                    <span style={{ color: "#777777", display: "block", fontSize: "9.5px", textTransform: "uppercase" }}>Product Type</span>
                    <strong style={{ color: "#ffffff" }}>{product.diamond_origin_spec}</strong>
                  </div>
                  {product.diamond_origin_spec !== "Plain Metal" ? (
                    <>
                      <div style={{ padding: "6px 8px", backgroundColor: "#090909", borderRadius: "2px" }}>
                        <span style={{ color: "#777777", display: "block", fontSize: "9.5px", textTransform: "uppercase" }}>Diamond Cut</span>
                        <strong style={{ color: "#ffffff" }}>{product.shape}</strong>
                      </div>
                      <div style={{ padding: "6px 8px", backgroundColor: "#090909", borderRadius: "2px" }}>
                        <span style={{ color: "#777777", display: "block", fontSize: "9.5px", textTransform: "uppercase" }}>Carat Weight</span>
                        <strong style={{ color: "#ffffff" }}>{product.carat}</strong>
                      </div>
                      {product.clarity && (
                        <div style={{ padding: "6px 8px", backgroundColor: "#090909", borderRadius: "2px" }}>
                          <span style={{ color: "#777777", display: "block", fontSize: "9.5px", textTransform: "uppercase" }}>Clarity</span>
                          <strong style={{ color: "#ffffff" }}>{product.clarity}</strong>
                        </div>
                      )}
                      {product.color && (
                        <div style={{ padding: "6px 8px", backgroundColor: "#090909", borderRadius: "2px" }}>
                          <span style={{ color: "#777777", display: "block", fontSize: "9.5px", textTransform: "uppercase" }}>Colour Grade</span>
                          <strong style={{ color: "#ffffff" }}>{product.color}</strong>
                        </div>
                      )}
                      {product.certification && (
                        <div style={{ padding: "6px 8px", backgroundColor: "#090909", borderRadius: "2px" }}>
                          <span style={{ color: "#777777", display: "block", fontSize: "9.5px", textTransform: "uppercase" }}>Certification</span>
                          <strong style={{ color: "#ffffff" }}>{product.certification}</strong>
                        </div>
                      )}
                      {product.certificate_number && (
                        <div style={{ padding: "6px 8px", backgroundColor: "#090909", borderRadius: "2px" }}>
                          <span style={{ color: "#777777", display: "block", fontSize: "9.5px", textTransform: "uppercase" }}>Certificate No.</span>
                          <strong style={{ color: "#ffffff" }}>{product.certificate_number}</strong>
                        </div>
                      )}
                    </>
                  ) : (
                    <div style={{ padding: "6px 8px", backgroundColor: "#090909", borderRadius: "2px" }}>
                      <span style={{ color: "#777777", display: "block", fontSize: "9.5px", textTransform: "uppercase" }}>Design Style</span>
                      <strong style={{ color: "#ffffff" }}>Plain Precious Metal Band</strong>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "shipping" && (
                <div style={{ fontSize: "11.5px", lineHeight: "1.7", color: "#a5a5a5" }}>
                  <p style={{ marginBottom: "6px" }}>
                    <strong style={{ color: "#ffffff" }}>Complimentary Insured Delivery:</strong> Free insured domestic delivery across India. International shipping via UPS. Delivered within 12 working days in discreet, high-security packaging.
                  </p>
                  <p style={{ marginBottom: "6px" }}>
                    <strong style={{ color: "#ffffff" }}>14-Day Return & Exchange:</strong> Exchange at 100% full value (no making charge deductions) within 14 days of delivery. Returns accepted for manufacturing defects with full refund within 10 business days.
                  </p>
                  <p>
                    <strong style={{ color: "#ffffff" }}>6-Month Warranty:</strong> Every piece includes 6-month warranty coverage with complimentary cleaning, inspection, and dedicated customer support. Complimentary resizing is available within 15 days of delivery.
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>
      </main>

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {isFullscreen && currentMedia.src && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 9999,
              backgroundColor: "rgba(0, 0, 0, 0.95)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            onClick={() => setIsFullscreen(false)}
          >
            <button
              onClick={() => setIsFullscreen(false)}
              style={{
                position: "absolute",
                top: "24px",
                right: "24px",
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                border: "none",
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <X size={18} />
            </button>
            {currentMedia.type === "video" ? (
              <div
                style={{ width: "85vw", height: "85vh", maxWidth: "1080px", maxHeight: "800px", position: "relative" }}
                onClick={(e) => e.stopPropagation()}
              >
                <GamaVideoPlayer
                  src={currentMedia.src}
                  alt={currentMedia.alt || "Fullscreen Video"}
                  width={1080}
                  autoPlay={true}
                  muted={false}
                  showCustomControls={true}
                  showBadge={true}
                  badgeText="360° View"
                  style={{ width: "100%", height: "100%" }}
                />
              </div>
            ) : (
              <img
                src={currentMedia.src}
                alt={currentMedia.alt}
                style={{ maxWidth: "85vw", maxHeight: "85vh", objectFit: "contain" }}
                onClick={(e) => e.stopPropagation()}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Recently Viewed */}
      <RingsRecentlyViewed
        category={product.category}
        shape={product.shape}
        currentProductId={productId}
      />

      {/* Certification Strip */}
      <CertificationBar />

      {/* Footer */}
      <Footer />
    </div>
  );
}
