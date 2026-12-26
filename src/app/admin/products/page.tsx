"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Package,
  X,
  Sparkles,
  RefreshCw,
  Image as ImageIcon,
  Upload,
  Film,
  Gem,
  Tag,
  Check,
  ChevronRight,
  ChevronLeft,
  SlidersHorizontal,
  Info,
  Layers,
  Truck,
  Globe,
  Settings,
  Download,
  UploadCloud,
  FileSpreadsheet,
} from "lucide-react";
import { toast } from "sonner";
import LuxurySelect from "@/components/ui/LuxurySelect";
import GamaVideoPlayer from "@/components/ui/GamaVideoPlayer";
import { getVideoPosterUrl } from "@/lib/cloudinaryVideo";
import { adminApi, AdminProduct, AdminCategory, AdminSubcategory, AdminTaxonomyItem } from "@/lib/api/admin";
import { resolveMediaUrl } from "@/lib/api/client";
import BulkImportModal from "@/components/admin/BulkImportModal";

const METAL_VARIANT_OPTIONS = [
  { code: "SL925", label: "Silver", metal_type: "silver", metal_karat: "925Ag", defaultWeight: "1.70" },
  { code: "YG9", label: "9K Yellow Gold", metal_type: "yellow-gold", metal_karat: "9K", defaultWeight: "1.90" },
  { code: "YG10", label: "10K Yellow Gold", metal_type: "yellow-gold", metal_karat: "10K", defaultWeight: "2.00" },
  { code: "YG14", label: "14K Yellow Gold", metal_type: "yellow-gold", metal_karat: "14K", defaultWeight: "2.30" },
  { code: "YG18", label: "18K Yellow Gold", metal_type: "yellow-gold", metal_karat: "18K", defaultWeight: "2.65" },
  { code: "WG18", label: "18K White Gold", metal_type: "white-gold", metal_karat: "18K", defaultWeight: "2.65" },
  { code: "RG18", label: "18K Rose Gold", metal_type: "rose-gold", metal_karat: "18K", defaultWeight: "2.65" },
  { code: "PT950", label: "Platinum", metal_type: "platinum", metal_karat: "950Pt", defaultWeight: "3.68" },
];

const RING_SIZE_OPTIONS = ["5", "5.5", "6", "6.5", "7", "7.5", "8", "8.5", "9"];
const CHAIN_LENGTH_OPTIONS = ['16"', '18"', '20"', '22"', '24"'];
const BRACELET_LENGTH_OPTIONS = ['6.5"', '7"', '7.5"', '8"'];
const BANGLE_SIZE_OPTIONS = ["2.2", "2.4", "2.6", "2.8"];

const CUT_GRADE_OPTIONS = ["excellent", "very_good", "good", "fair"];
const COLOUR_GRADE_OPTIONS = ["D", "E", "F", "G", "H", "I", "J", "K", "L", "M"];
const CLARITY_GRADE_OPTIONS = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2", "I1", "I2"];
const CERT_LAB_OPTIONS = ["GIA", "IGI", "HRD", "EGL", "none"];
const DIAMOND_SHAPE_OPTIONS = [
  { value: "plain", label: "Plain / No Diamond" },
  { value: "round", label: "Round Brilliant" },
  { value: "princess", label: "Princess" },
  { value: "cushion", label: "Cushion" },
  { value: "oval", label: "Oval" },
  { value: "pear", label: "Pear" },
  { value: "emerald-cut", label: "Emerald Cut" },
  { value: "radiant", label: "Radiant" },
  { value: "marquise", label: "Marquise" },
  { value: "asscher", label: "Asscher" },
  { value: "heart", label: "Heart" },
];

const CATEGORY_DROPDOWN_MENU_ITEMS: Record<string, { name: string; slug: string; section: string }[]> = {
  "engagement-rings": [
    { name: "Solitaire", slug: "solitaire", section: "Shop By Style" },
    { name: "Halo", slug: "halo", section: "Shop By Style" },
    { name: "Under Halo", slug: "under-halo", section: "Shop By Style" },
    { name: "Diamond Shoulder", slug: "diamond-shoulder", section: "Shop By Style" },
    { name: "Trilogy Three Stone", slug: "three-stone", section: "Shop By Style" },
    { name: "Matching Set", slug: "matching-set", section: "Shop By Style" },
  ],
  "wedding-rings": [
    { name: "Women's Plain", slug: "womens-plain", section: "Women Collection" },
    { name: "Eternity Rings", slug: "eternity-rings", section: "Women Collection" },
    { name: "Men's Plain", slug: "mens-plain", section: "Men's Collection" },
    { name: "Men's Diamond", slug: "mens-diamond", section: "Men's Collection" },
    { name: "Men's Pattern", slug: "mens-pattern", section: "Men's Collection" },
    { name: "Traditional Court", slug: "traditional-court", section: "Shop By Style" },
    { name: "Flat Court", slug: "flat-court", section: "Shop By Style" },
    { name: "Soft Court", slug: "soft-court", section: "Shop By Style" },
  ],
  "jewellery": [
    { name: "Earrings", slug: "earrings", section: "All Precious Jewellery" },
    { name: "Necklace", slug: "necklace", section: "All Precious Jewellery" },
    { name: "Statement Rings", slug: "statement-rings", section: "All Precious Jewellery" },
    { name: "Pendants", slug: "pendants", section: "All Precious Jewellery" },
    { name: "Bracelets & Bangles", slug: "bracelets-bangles", section: "All Precious Jewellery" },
    { name: "Tennis Bracelets", slug: "tennis-bracelets", section: "The Classics" },
    { name: "Solitaire Studs", slug: "solitaire-studs", section: "The Classics" },
    { name: "Heart Pendants", slug: "heart-pendants", section: "The Classics" },
    { name: "Cross Pendants", slug: "cross-pendants", section: "The Classics" },
    { name: "Hoop Earrings", slug: "hoop-earrings", section: "The Classics" },
    { name: "Hot Diamonds", slug: "hot-diamonds", section: "Brands" },
  ],
  "eternity-rings": [
    { name: "Full Eternity", slug: "full-eternity", section: "Eternity Styles" },
    { name: "Half Eternity", slug: "half-eternity", section: "Eternity Styles" },
    { name: "Seven Stone", slug: "seven-stone", section: "Eternity Styles" },
    { name: "Micro-Pave", slug: "micro-pave", section: "Eternity Styles" },
  ],
  "earrings": [
    { name: "Solitaire Studs", slug: "solitaire-studs", section: "Earring Types" },
    { name: "Hoop Earrings", slug: "hoop-earrings", section: "Earring Types" },
    { name: "Drop Earrings", slug: "drop-earrings", section: "Earring Types" },
    { name: "Halo Earrings", slug: "halo-earrings", section: "Earring Types" },
    { name: "Chandelier Earrings", slug: "chandelier-earrings", section: "Earring Types" },
  ],
  "necklaces": [
    { name: "Pendants", slug: "pendants", section: "Necklace Types" },
    { name: "Heart Pendants", slug: "heart-pendants", section: "Necklace Types" },
    { name: "Cross Pendants", slug: "cross-pendants", section: "Necklace Types" },
    { name: "Tennis Necklaces", slug: "tennis-necklaces", section: "Necklace Types" },
    { name: "Chains", slug: "chains", section: "Necklace Types" },
  ],
  "bracelets": [
    { name: "Tennis Bracelets", slug: "tennis-bracelets", section: "Bracelet Types" },
    { name: "Bangles", slug: "bangles", section: "Bracelet Types" },
    { name: "Cuff Bracelets", slug: "cuff-bracelets", section: "Bracelet Types" },
    { name: "Chain Bracelets", slug: "chain-bracelets", section: "Bracelet Types" },
  ],
};

function normalizeCategorySlug(slug?: string): string {
  const cat = (slug || "").toLowerCase().trim();
  if (cat === "rings" || cat === "engagement" || cat === "engagement-rings") return "engagement-rings";
  if (cat === "wedding" || cat === "wedding-bands" || cat === "wedding-rings") return "wedding-rings";
  if (cat === "eternity" || cat === "eternity-bands" || cat === "eternity-rings") return "eternity-rings";
  if (cat === "necklace" || cat === "necklaces") return "necklaces";
  if (cat === "earrings" || cat === "earring") return "earrings";
  if (cat === "bracelets" || cat === "bracelet" || cat === "bracelets-bangles") return "bracelets";
  if (cat === "jewellery" || cat === "fine-jewellery") return "jewellery";
  return cat;
}

type ProductApiResponse = AdminProduct | { data?: AdminProduct };

function getProductFromResponse(response: ProductApiResponse): AdminProduct | null {
  if (Object.prototype.hasOwnProperty.call(response, "data")) {
    return (response as { data?: AdminProduct }).data ?? null;
  }
  return response as AdminProduct;
}

function getProductList(response: unknown): AdminProduct[] {
  if (Array.isArray(response)) return response as AdminProduct[];
  if (response && typeof response === "object") {
    const record = response as { data?: unknown; results?: unknown };
    if (Array.isArray(record.data)) return record.data as AdminProduct[];
    if (Array.isArray(record.results)) return record.results as AdminProduct[];
  }
  return [];
}

type ModalTab = "basic" | "specs" | "diamonds" | "variants" | "media" | "extra";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [subcategories, setSubcategories] = useState<AdminSubcategory[]>([]);
  const [stylesList, setStylesList] = useState<AdminTaxonomyItem[]>([]);
  const [diamondTypesList, setDiamondTypesList] = useState<AdminTaxonomyItem[]>([]);
  const [brandsList, setBrandsList] = useState<AdminTaxonomyItem[]>([]);
  const [collectionsList, setCollectionsList] = useState<AdminTaxonomyItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [activeTab, setActiveTab] = useState<ModalTab>("basic");
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoExplicitlyRemoved, setVideoExplicitlyRemoved] = useState(false);
  const [variantUploadingIdx, setVariantUploadingIdx] = useState<number | null>(null);
  const [metalUploadingKey, setMetalUploadingKey] = useState<string | null>(null);

  // Variant Matrix Generator Selection (starts empty so only user-chosen variants are generated)
  const [selectedVariantMetals, setSelectedVariantMetals] = useState<string[]>([]);
  const [selectedVariantSizes, setSelectedVariantSizes] = useState<string[]>([]);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<AdminProduct>>({
    name: "",
    slug: "",
    sku: "",
    product_code: "",
    internal_reference: "",
    description: "",
    category: "engagement-rings",
    subcategory: "",
    base_price: 1500,
    discount_price: null,
    total_stock: 10,
    metal_type: "yellow-gold",
    metal_karat: "18K",
    diamond_cut: "round",
    diamond_type: null,
    brand: null,
    styles: [],
    collections: [],
    related_products: [],
    ring_type: "Engagement Ring",
    ring_style: "Solitaire",
    ring_shape: "Round Brilliant",
    band_style: "Classic",
    band_fit: "comfort",
    band_width: "2.0mm",
    ring_profile: "High Set",
    ring_finish: "Polished",
    ring_thickness: "1.8mm",
    resizable: "yes",
    earring_type: "studs",
    earring_style: "Classic Stud",
    closure_type: "Push Back",
    drop_length: "",
    earring_width: "",
    earring_height: "",
    necklace_type: "pendant",
    necklace_style: "pendant",
    chain_type: "Box Chain",
    chain_length: '18"',
    pendant_included: "yes",
    pendant_type: "Solitaire",
    pendant_shape: "Round",
    pendant_height: "",
    pendant_width: "",
    pendant_depth: "",
    chain_included: "yes",
    clasp_type: "Lobster",
    bracelet_type: "tennis",
    bracelet_style: "Tennis Bracelet",
    bracelet_length: '7"',
    bracelet_width: "",
    bracelet_thickness: "",
    bangle_type: "Solid",
    inner_diameter: "",
    bangle_width: "",
    bangle_thickness: "",
    opening_type: "Hinged",
    bangle_size: "2.4",
    adjustable: "no",
    gemstone_included: "no",
    gemstone_type: "",
    gemstone_shape: "",
    gemstone_colour: "",
    gemstone_carat_weight: null,
    gemstone_count: null,
    gemstone_origin: "",
    height: "",
    width: "",
    length: "",
    depth: "",
    thickness: "",
    weight: null,
    finish: "Polished",
    customisation_available: "no",
    engraving_available: "no",
    engraving_character_limit: 25,
    engraving_instructions: "",
    personalisation_available: "no",
    delivery_type: "Standard Secure Shipping",
    estimated_delivery_time: "14-15 Days",
    next_day_delivery_available: "no",
    made_to_order: "no",
    production_time: "",
    shipping_weight: null,
    gender: "women",
    occasion: "Engagement",
    seo_title: "",
    seo_description: "",
    seo_keywords: "",
    canonical_url: "",
    og_title: "",
    og_description: "",
    og_image: "",
    tax_percentage: 0,
    low_stock_threshold: 5,
    is_active: true,
    is_featured: false,
    diamond_spec: {
      diamond_origin: "lab_grown",
      diamond_shape: "round",
      carat_weight: "1.00",
      center_carat_weight: "0.00",
      side_carat_weight: "0.55",
      total_carat_weight: "0.55",
      number_of_diamonds: 1,
      diamond_value: "52.65",
      cut_grade: "excellent",
      colour_grade: "F",
      clarity_grade: "VS1",
      polish: "Excellent",
      symmetry: "Excellent",
      fluorescence: "None",
      certification_lab: "GIA",
      certificate_number: "",
      certificate_url: "",
    },
    images: [],
    variants: [],
    video_url: "",
  });

  const generateAutoSku = (catSlug?: string, prodName?: string) => {
    const catCode = (catSlug || formData.category || "JWL").substring(0, 3).toUpperCase();
    const namePrefix = prodName ? prodName.replace(/[^a-zA-Z]/g, "").substring(0, 3).toUpperCase() : "";
    const randNum = Math.floor(1000 + Math.random() * 9000);
    return `GAMA-${catCode}${namePrefix ? "-" + namePrefix : ""}-${randNum}`;
  };

  async function loadData() {
    setLoading(true);
    try {
      const [prodRes, catRes, subRes, stylesRes, dtRes, brandsRes, collectionsRes] = await Promise.allSettled([
        adminApi.getProducts({
          category: categoryFilter || undefined,
          status: statusFilter || undefined,
          search: searchQuery || undefined,
          limit: 100,
        }),
        adminApi.getCategories(),
        adminApi.getSubcategories(),
        adminApi.getStyles(),
        adminApi.getDiamondTypes(),
        adminApi.getBrands(),
        adminApi.getCollections(),
      ]);

      if (prodRes.status === "fulfilled") setProducts(getProductList(prodRes.value.data));
      if (catRes.status === "fulfilled") setCategories(Array.isArray(catRes.value.data) ? catRes.value.data : []);
      if (subRes.status === "fulfilled") setSubcategories(Array.isArray(subRes.value.data) ? subRes.value.data : []);
      if (stylesRes.status === "fulfilled") setStylesList(Array.isArray(stylesRes.value.data) ? stylesRes.value.data : []);
      if (dtRes.status === "fulfilled") setDiamondTypesList(Array.isArray(dtRes.value.data) ? dtRes.value.data : []);
      if (brandsRes.status === "fulfilled") setBrandsList(Array.isArray(brandsRes.value.data) ? brandsRes.value.data : []);
      if (collectionsRes.status === "fulfilled") setCollectionsList(Array.isArray(collectionsRes.value.data) ? collectionsRes.value.data : []);
    } catch (err) {
      toast.error("Failed to load products catalog");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadData();
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryFilter, statusFilter]);

  const handleImageUpload = async (files: FileList | File[]) => {
    setUploadingImages(true);
    try {
      const fileArr = Array.from(files).filter((f) => f.type.startsWith("image/"));
      if (fileArr.length === 0) {
        toast.error("Select valid image files");
        return;
      }
      for (const file of fileArr) {
        const localBlob = URL.createObjectURL(file);
        setFormData((prev) => ({
          ...prev,
          images: [...(prev.images || []), { url: localBlob, isPrimary: (prev.images || []).length === 0 }],
        }));

        try {
          const res = await adminApi.uploadMedia(file);
          const uploadedUrl = res.data.url;
          setFormData((prev) => ({
            ...prev,
            images: (prev.images || []).map((im) => im.url === localBlob ? { ...im, url: uploadedUrl } : im),
          }));
          toast.success(`Uploaded ${file.name}`);
        } catch (uploadErr) {
          setFormData((prev) => ({
            ...prev,
            images: (prev.images || []).filter((im) => im.url !== localBlob),
          }));
          toast.error(`Upload failed for ${file.name}`);
        }
      }
    } catch (err) {
      toast.error("Image upload failed");
    } finally {
      setUploadingImages(false);
    }
  };

  const handleMetalGroupImageUpload = async (
    files: FileList | File[],
    metalType: string,
    metalKarat: string
  ) => {
    const groupKey = `${metalType}__${metalKarat}`;
    setMetalUploadingKey(groupKey);
    try {
      const fileArr = Array.from(files).filter((f) => f.type.startsWith("image/"));
      if (fileArr.length === 0) {
        toast.error("Select valid image files");
        return;
      }
      const file = fileArr[0];
      const localBlob = URL.createObjectURL(file);

      // Optimistically update: attach image only to the FIRST variant of this metal group
      setFormData((prev) => {
        let assignedFirst = false;
        const updatedVariants = (prev.variants || []).map((v) => {
          const vType = v.metal_type || "yellow-gold";
          const vKarat = v.metal_karat || "18K";
          if (vType === metalType && (vKarat === metalKarat || !metalKarat)) {
            if (!assignedFirst) {
              assignedFirst = true;
              return {
                ...v,
                images: [{ url: localBlob, isPrimary: true }],
              };
            }
            return {
              ...v,
              images: [],
            };
          }
          return v;
        });
        return { ...prev, variants: updatedVariants };
      });

      const res = await adminApi.uploadMedia(file);
      const uploadedUrl = res.data.url;

      // Store only ONE image per metal: save on the first variant, clear from secondary sizes to save storage
      setFormData((prev) => {
        let assignedFirst = false;
        const updatedVariants = (prev.variants || []).map((v) => {
          const vType = v.metal_type || "yellow-gold";
          const vKarat = v.metal_karat || "18K";
          if (vType === metalType && (vKarat === metalKarat || !metalKarat)) {
            if (!assignedFirst) {
              assignedFirst = true;
              return {
                ...v,
                images: [{ url: uploadedUrl, isPrimary: true }],
              };
            }
            return {
              ...v,
              images: [],
            };
          }
          return v;
        });
        return { ...prev, variants: updatedVariants };
      });

      const metalMatch = METAL_VARIANT_OPTIONS.find((m) => m.metal_type === metalType && m.metal_karat === metalKarat);
      const metalLabel = metalMatch?.label || metalType;
      toast.success(`Image applied to all ${metalLabel} sizes`);
    } catch (err) {
      toast.error("Metal image upload failed");
    } finally {
      setMetalUploadingKey(null);
    }
  };

  const handleRemoveMetalGroupImage = (metalType: string, metalKarat: string) => {
    setFormData((prev) => {
      const updatedVariants = (prev.variants || []).map((v) => {
        const vType = v.metal_type || "yellow-gold";
        const vKarat = v.metal_karat || "18K";
        if (vType === metalType && (vKarat === metalKarat || !metalKarat)) {
          return {
            ...v,
            images: [],
          };
        }
        return v;
      });
      return { ...prev, variants: updatedVariants };
    });
    toast.success("Image removed from all sizes of this metal");
  };

  const handleSyncVariantImageToSameMetal = (variantIdx: number) => {
    const targetVariant = (formData.variants || [])[variantIdx];
    if (!targetVariant) return;
    const targetImg = targetVariant.images && targetVariant.images.length > 0 ? targetVariant.images[0] : null;
    if (!targetImg || !targetImg.url) {
      toast.error("No image to sync for this variant");
      return;
    }
    const targetMetal = targetVariant.metal_type || "yellow-gold";
    const targetKarat = targetVariant.metal_karat || "18K";

    setFormData((prev) => {
      const updatedVariants = (prev.variants || []).map((v) => {
        const vType = v.metal_type || "yellow-gold";
        const vKarat = v.metal_karat || "18K";
        if (vType === targetMetal && vKarat === targetKarat) {
          return {
            ...v,
            images: [{ ...targetImg }],
          };
        }
        return v;
      });
      return { ...prev, variants: updatedVariants };
    });
    toast.success("Image synced across all sizes of this metal");
  };

  const handleVariantImageUpload = async (files: FileList | File[], variantIdx: number) => {
    setVariantUploadingIdx(variantIdx);
    try {
      const fileArr = Array.from(files).filter((f) => f.type.startsWith("image/"));
      if (fileArr.length === 0) {
        toast.error("Select valid image files");
        return;
      }
      for (const file of fileArr) {
        const localBlob = URL.createObjectURL(file);
        const targetVariant = (formData.variants || [])[variantIdx];
        const targetMetal = targetVariant?.metal_type || "yellow-gold";
        const targetKarat = targetVariant?.metal_karat || "18K";

        setFormData((prev) => {
          const updatedVariants = (prev.variants || []).map((v, i) => {
            const vType = v.metal_type || "yellow-gold";
            const vKarat = v.metal_karat || "18K";
            if (i === variantIdx || (vType === targetMetal && vKarat === targetKarat)) {
              return {
                ...v,
                images: [{ url: localBlob, isPrimary: true }],
              };
            }
            return v;
          });
          return { ...prev, variants: updatedVariants };
        });

        try {
          const res = await adminApi.uploadMedia(file);
          const uploadedUrl = res.data.url;
          setFormData((prev) => {
            const updatedVariants = (prev.variants || []).map((v, i) => {
              const vType = v.metal_type || "yellow-gold";
              const vKarat = v.metal_karat || "18K";
              if (i === variantIdx || (vType === targetMetal && vKarat === targetKarat)) {
                return {
                  ...v,
                  images: [{ url: uploadedUrl, isPrimary: true }],
                };
              }
              return v;
            });
            return { ...prev, variants: updatedVariants };
          });
          toast.success(`Image uploaded and synced to all ${targetMetal.replace("-", " ")} sizes`);
        } catch (uploadErr) {
          toast.error("Variant image upload failed");
        }
      }
    } catch (err) {
      toast.error("Variant image upload failed");
    } finally {
      setVariantUploadingIdx(null);
    }
  };

  const handleVideoUpload = async (files: FileList | File[]) => {
    setUploadingVideo(true);
    try {
      const file = Array.from(files).find((f) => f.type.startsWith("video/"));
      if (!file) {
        toast.error("Select a valid video file");
        return;
      }
      const res = await adminApi.uploadMedia(file);
      setVideoExplicitlyRemoved(false);
      setFormData((prev) => ({ ...prev, video_url: res.data.url }));
      toast.success(`Video uploaded successfully`);
    } catch (err) {
      toast.error("Video upload failed");
    } finally {
      setUploadingVideo(false);
    }
  };

  const MAIN_CATEGORY_ORDER = [
    "engagement-rings",
    "wedding-rings",
    "eternity-rings",
    "earrings",
    "necklaces",
    "bracelets",
    "jewellery",
  ];

  const selectedCategory = normalizeCategorySlug(
    formData.category || (categories.find((c) => c.id === Number(formData.category_ref))?.slug || "engagement-rings")
  );
  const currentSubLower = String(formData.subcategory || "").toLowerCase();

  const isRingCategory =
    ["engagement-rings", "wedding-rings", "eternity-rings"].includes(selectedCategory) ||
    (selectedCategory === "jewellery" && (currentSubLower.includes("ring") || currentSubLower.includes("court") || currentSubLower.includes("eternity")));

  const isEarringCategory =
    selectedCategory === "earrings" ||
    (selectedCategory === "jewellery" && (currentSubLower.includes("earring") || currentSubLower.includes("stud")));

  const isNecklaceCategory =
    selectedCategory === "necklaces" ||
    (selectedCategory === "jewellery" && (currentSubLower.includes("necklace") || currentSubLower.includes("pendant") || currentSubLower.includes("chain")));

  const isBraceletCategory =
    selectedCategory === "bracelets" ||
    (selectedCategory === "jewellery" && (currentSubLower.includes("bracelet") || currentSubLower.includes("bangle")));

  const isBangleCategory =
    (selectedCategory === "bracelets" && currentSubLower.includes("bangle")) ||
    (selectedCategory === "jewellery" && currentSubLower.includes("bangle"));

  const getDimensionOptions = () => {
    if (isNecklaceCategory) return CHAIN_LENGTH_OPTIONS;
    if (isBangleCategory) return BANGLE_SIZE_OPTIONS;
    if (isBraceletCategory) return BRACELET_LENGTH_OPTIONS;
    if (isRingCategory) return RING_SIZE_OPTIONS;
    return [""];
  };

  const uniqueMetalGroups = useMemo(() => {
    const map = new Map<
      string,
      {
        metal_type: string;
        metal_karat: string;
        label: string;
        count: number;
        sizes: string[];
        sampleImageUrl: string | null;
        hasImage: boolean;
      }
    >();

    (formData.variants || []).forEach((v, idx) => {
      const mType = v.metal_type || "yellow-gold";
      const mKarat = v.metal_karat || "18K";
      const key = `${mType}__${mKarat}`;
      const sizeVal = v.size || v.length || v.bangle_size || `V${idx + 1}`;
      const imgUrl = v.images && v.images.length > 0 ? v.images[0].url : null;

      if (!map.has(key)) {
        const metalMatch = METAL_VARIANT_OPTIONS.find(
          (m) => m.metal_type === mType && m.metal_karat === mKarat
        );
        const label = metalMatch ? metalMatch.label : `${mKarat} ${mType.replace("-", " ")}`;
        map.set(key, {
          metal_type: mType,
          metal_karat: mKarat,
          label,
          count: 0,
          sizes: [],
          sampleImageUrl: imgUrl,
          hasImage: Boolean(imgUrl),
        });
      }

      const grp = map.get(key)!;
      grp.count += 1;
      if (sizeVal && !grp.sizes.includes(sizeVal)) {
        grp.sizes.push(sizeVal);
      }
      if (!grp.sampleImageUrl && imgUrl) {
        grp.sampleImageUrl = imgUrl;
        grp.hasImage = true;
      }
    });

    return Array.from(map.values());
  }, [formData.variants]);

  const bulkGenerateVariants = () => {
    const baseSku = formData.sku || generateAutoSku(formData.category, formData.name);
    const metals = METAL_VARIANT_OPTIONS.filter((metal) => selectedVariantMetals.includes(metal.code));
    const dimensions = isEarringCategory ? [""] : selectedVariantSizes;

    if (metals.length === 0) {
      toast.error("Please choose at least one metal option");
      return;
    }
    if (!isEarringCategory && dimensions.length === 0) {
      toast.error("Please choose at least one size/length option");
      return;
    }

    const generated = metals.flatMap((metal) => {
      const existingMetalImg = (formData.variants || []).find(
        (v) => (v.metal_type || "yellow-gold") === metal.metal_type && (v.metal_karat || "18K") === metal.metal_karat && v.images && v.images.length > 0
      )?.images;

      return dimensions.map((dim, dimIndex) => {
        const dimClean = dim.replace(/[^a-zA-Z0-9]/g, "");
        const variantIndex = dimIndex + 1;
        const sku = `${baseSku}-${metal.code}${dimClean ? `-${dimClean}` : ""}-${String(variantIndex).padStart(2, "0")}`;
        return {
          sku,
          metal_type: metal.metal_type,
          metal_karat: metal.metal_karat,
          metal_weight_grams: metal.defaultWeight || "2.00",
          size: isRingCategory ? dim : "",
          length: isNecklaceCategory || isBraceletCategory ? dim : "",
          bangle_size: isBangleCategory ? dim : "",
          price: formData.base_price || 0,
          compare_at_price: formData.discount_price || null,
          cost_price: null,
          stock: 10,
          is_active: true,
          is_default: false,
          images: existingMetalImg ? [...existingMetalImg] : [],
        };
      });
    }).map((v, idx) => ({ ...v, is_default: idx === 0 }));

    setFormData((prev) => ({
      ...prev,
      sku: baseSku,
      variants: generated,
    }));
    toast.success(`Generated ${generated.length} unique variants`);
  };

  const openAddModal = () => {
    setEditingProduct(null);
    const defaultCategory = categories.find((category) => normalizeCategorySlug(category.slug) === "engagement-rings") || categories[0];
    const catSlug = normalizeCategorySlug(defaultCategory?.slug || "engagement-rings");
    const dropdownList = CATEGORY_DROPDOWN_MENU_ITEMS[catSlug] || [];
    const catSubcategories = subcategories.filter((s) => s.category === defaultCategory?.id);
    const firstDropdownItem = dropdownList[0];
    const matchedSubcategory = firstDropdownItem
      ? catSubcategories.find((s) => s.slug === firstDropdownItem.slug || s.name.toLowerCase() === firstDropdownItem.name.toLowerCase())
      : catSubcategories[0];
    const initialSubName = firstDropdownItem ? firstDropdownItem.name : (matchedSubcategory?.name || "Solitaire");
    const initialSubId = matchedSubcategory ? matchedSubcategory.id : null;
    const defaultSku = generateAutoSku(defaultCategory?.slug || "engagement-rings", initialSubName);

    setFormData({
      name: "",
      slug: "",
      sku: defaultSku,
      product_code: "",
      internal_reference: "",
      description: "",
      category: defaultCategory?.slug || "engagement-rings",
      category_ref: defaultCategory?.id ?? null,
      subcategory: initialSubName,
      subcategory_ref: initialSubId,
      base_price: 1500,
      discount_price: null,
      total_stock: 10,
      metal_type: "yellow-gold",
      metal_karat: "18K",
      diamond_cut: "round",
      diamond_type: null,
      brand: null,
      styles: [],
      collections: [],
      related_products: [],
      ring_type: "Engagement Ring",
      ring_style: "Solitaire",
      ring_shape: "Round Brilliant",
      band_style: "Classic",
      band_fit: "comfort",
      band_width: "2.0mm",
      ring_profile: "High Set",
      ring_finish: "Polished",
      ring_thickness: "1.8mm",
      resizable: "yes",
      earring_type: "studs",
      earring_style: "Classic Stud",
      closure_type: "Push Back",
      drop_length: "",
      earring_width: "",
      earring_height: "",
      necklace_type: "pendant",
      necklace_style: "pendant",
      chain_type: "Box Chain",
      chain_length: '18"',
      pendant_included: "yes",
      pendant_type: "Solitaire",
      pendant_shape: "Round",
      pendant_height: "",
      pendant_width: "",
      pendant_depth: "",
      chain_included: "yes",
      clasp_type: "Lobster",
      bracelet_type: "tennis",
      bracelet_style: "Tennis Bracelet",
      bracelet_length: '7"',
      bracelet_width: "",
      bracelet_thickness: "",
      bangle_type: "Solid",
      inner_diameter: "",
      bangle_width: "",
      bangle_thickness: "",
      opening_type: "Hinged",
      bangle_size: "2.4",
      adjustable: "no",
      gemstone_included: "no",
      gemstone_type: "",
      gemstone_shape: "",
      gemstone_colour: "",
      gemstone_carat_weight: null,
      gemstone_count: null,
      gemstone_origin: "",
      height: "",
      width: "",
      length: "",
      depth: "",
      thickness: "",
      weight: null,
      finish: "Polished",
      customisation_available: "no",
      engraving_available: "no",
      engraving_character_limit: 25,
      engraving_instructions: "",
      personalisation_available: "no",
      delivery_type: "Standard Secure Shipping",
      estimated_delivery_time: "14-15 Days",
      next_day_delivery_available: "no",
      made_to_order: "no",
      production_time: "",
      shipping_weight: null,
      gender: "women",
      occasion: "Engagement",
      seo_title: "",
      seo_description: "",
      seo_keywords: "",
      canonical_url: "",
      og_title: "",
      og_description: "",
      og_image: "",
      tax_percentage: 0,
      low_stock_threshold: 5,
      is_active: true,
      is_featured: false,
      diamond_spec: {
        diamond_origin: "lab_grown",
        diamond_shape: "round",
        carat_weight: "1.00",
        center_carat_weight: "0.00",
        side_carat_weight: "0.55",
        total_carat_weight: "0.55",
        number_of_diamonds: 1,
        diamond_value: "52.65",
        cut_grade: "excellent",
        colour_grade: "F",
        clarity_grade: "VS1",
        polish: "Excellent",
        symmetry: "Excellent",
        fluorescence: "None",
        certification_lab: "GIA",
        certificate_number: "",
        certificate_url: "",
      },
      images: [],
      variants: [
        {
          sku: `${defaultSku}-YG18-06`,
          metal_type: "yellow-gold",
          metal_karat: "18K",
          metal_weight_grams: "2.65",
          size: "6",
          length: "",
          bangle_size: "",
          price: 1500,
          cost_price: null,
          stock: 10,
          is_active: true,
          is_default: true,
          images: [],
        },
      ],
      video_url: "",
    });
    setSelectedVariantMetals([]);
    setSelectedVariantSizes([]);
    setVideoExplicitlyRemoved(false);
    setActiveTab("basic");
    setIsModalOpen(true);
  };

  const openEditModal = (prod: AdminProduct) => {
    setEditingProduct(prod);
    const primaryVar = prod.variants?.find((v) => v.is_default || v.isDefault) || prod.variants?.[0];
    const initialPrice = prod.base_price ?? prod.basePrice ?? primaryVar?.price ?? (typeof prod.price === "object" ? prod.price?.min : prod.price) ?? 0;
    const initialStock = prod.total_stock ?? prod.totalStock ?? prod.inventory?.totalStock ?? (prod.variants?.reduce((s, v) => s + (v.stock || 0), 0)) ?? 0;

    const mapId = (val: unknown): number | null => {
      if (typeof val === "number") return val;
      if (typeof val === "string" && val.trim() !== "" && !isNaN(Number(val))) return parseInt(val);
      if (val && typeof val === "object" && "id" in val) return (val as { id: number }).id;
      return null;
    };
    const mapIdArray = (vals: unknown): number[] => {
      if (!Array.isArray(vals)) return [];
      return vals.map(mapId).filter((id): id is number => id !== null);
    };

    const foundCat = categories.find((c) => c.id === prod.category_ref) ||
      categories.find((c) => normalizeCategorySlug(c.slug) === normalizeCategorySlug(prod.category));
    const foundSub = subcategories.find((s) => s.id === prod.subcategory_ref) ||
      subcategories.find((s) => s.category === foundCat?.id && (s.name.toLowerCase() === String(prod.subcategory || "").toLowerCase() || s.slug === String(prod.subcategory || "").toLowerCase()));

    setFormData({
      ...prod,
      category: foundCat?.slug || prod.category || "engagement-rings",
      category_ref: foundCat?.id ?? prod.category_ref ?? null,
      subcategory: foundSub?.name || prod.subcategory || "",
      subcategory_ref: foundSub?.id ?? prod.subcategory_ref ?? null,
      base_price: typeof initialPrice === "number" ? initialPrice : parseFloat(String(initialPrice || 0)) || 0,
      discount_price: prod.discount_price ?? prod.discountPrice ?? null,
      total_stock: typeof initialStock === "number" ? initialStock : parseInt(String(initialStock || 0)) || 0,
      diamond_type: mapId(prod.diamond_type) ?? prod.diamondTypeDetail?.id ?? null,
      brand: mapId(prod.brand) ?? prod.brandDetail?.id ?? null,
      styles: mapIdArray(prod.styles).length > 0 ? mapIdArray(prod.styles) : (prod.stylesDetail?.map((s) => s.id) || []),
      collections: mapIdArray(prod.collections).length > 0 ? mapIdArray(prod.collections) : (prod.collectionsDetail?.map((c) => c.id) || []),
      diamond_spec: {
        diamond_origin: prod.diamond_spec?.diamond_origin || (prod.diamondTypeDetail?.name?.toLowerCase().includes("natural") ? "natural" : "lab_grown"),
        diamond_shape: prod.diamond_spec?.diamond_shape || prod.diamond_cut || "round",
        carat_weight: prod.diamond_spec?.carat_weight || prod.diamond_spec?.total_carat_weight || "1.00",
        center_carat_weight: prod.diamond_spec?.center_carat_weight || "0.00",
        side_carat_weight: prod.diamond_spec?.side_carat_weight || "0.00",
        total_carat_weight: prod.diamond_spec?.total_carat_weight || prod.diamond_spec?.carat_weight || "1.00",
        number_of_diamonds: prod.diamond_spec?.number_of_diamonds || 1,
        cut_grade: prod.diamond_spec?.cut_grade || "excellent",
        colour_grade: prod.diamond_spec?.colour_grade || "F",
        clarity_grade: prod.diamond_spec?.clarity_grade || "VS1",
        polish: prod.diamond_spec?.polish || "",
        symmetry: prod.diamond_spec?.symmetry || "",
        fluorescence: prod.diamond_spec?.fluorescence || "",
        certification_lab: prod.diamond_spec?.certification_lab || "GIA",
        certificate_number: prod.diamond_spec?.certificate_number || "",
        certificate_url: prod.diamond_spec?.certificate_url || "",
        ...(prod.diamond_spec || {}),
      },
      images: prod.images || [],
      variants:
        prod.variants && prod.variants.length > 0
          ? prod.variants
          : [
              {
                sku: prod.sku || "",
                metal_type: prod.metal_type || "yellow-gold",
                metal_karat: prod.metal_karat || "18K",
                size: "",
                length: "",
                bangle_size: "",
                price: typeof initialPrice === "number" ? initialPrice : 0,
                stock: typeof initialStock === "number" ? initialStock : 10,
                is_default: true,
                is_active: true,
                images: [],
              },
            ],
      video_url: prod.video_url || prod.videoUrl || "",
      adjustable: prod.adjustable || "no",
      resizable: prod.resizable || "yes",
      pendant_included: prod.pendant_included || "no",
      chain_included: prod.chain_included || "no",
      gemstone_included: prod.gemstone_included || "no",
      customisation_available: prod.customisation_available || "no",
      engraving_available: prod.engraving_available || "no",
      personalisation_available: prod.personalisation_available || "no",
      next_day_delivery_available: prod.next_day_delivery_available || "no",
      made_to_order: prod.made_to_order || "no",
      gender: prod.gender || "women",
      estimated_delivery_time: (!prod.estimated_delivery_time || String(prod.estimated_delivery_time).includes("3-5"))
        ? "14-15 Days"
        : prod.estimated_delivery_time,
    });
    setSelectedVariantMetals([]);
    setSelectedVariantSizes([]);
    setVideoExplicitlyRemoved(false);
    setActiveTab("basic");
    setIsModalOpen(true);

    // Fetch full fresh product details to guarantee video_url is preserved even if list was cached
    if (prod.id) {
      adminApi
        .getProduct(prod.id)
        .then((res) => {
          const fullProd = (res as any)?.data?.data || (res as any)?.data || res;
          const freshVideo = fullProd?.video_url || fullProd?.videoUrl || "";
          const freshDelivery = fullProd?.estimated_delivery_time;
          setFormData((prev) => ({
            ...prev,
            ...(freshVideo ? { video_url: prev.video_url || freshVideo } : {}),
            estimated_delivery_time: (!freshDelivery || String(freshDelivery).includes("3-5"))
              ? "14-15 Days"
              : freshDelivery,
          }));
        })
        .catch(() => {});
    }
  };

  const handleExportCatalog = async () => {
    try {
      setIsExporting(true);
      toast.info("Preparing Excel export...");
      const data = await adminApi.exportProductsExcel();
      const blob = new Blob([data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const today = new Date().toISOString().split("T")[0];
      link.download = `gama_diamonds_catalog_${today}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Catalog exported successfully!");
    } catch (err: any) {
      toast.error(err?.message || "Failed to export catalog");
    } finally {
      setIsExporting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await adminApi.deleteProduct(id);
      toast.success("Product deleted successfully");
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      toast.error("Failed to delete product");
    }
  };

  const parseNumOrNull = (val: unknown): number | null => {
    if (val === null || val === undefined) return null;
    if (typeof val === "number") return isNaN(val) ? null : val;
    const str = String(val).trim();
    if (!str) return null;
    const num = parseFloat(str);
    return isNaN(num) ? null : num;
  };

  const mapId = (val: unknown): number | null => {
    if (typeof val === "number") return val;
    if (typeof val === "string" && val.trim() !== "" && !isNaN(Number(val))) return parseInt(val);
    if (val && typeof val === "object" && "id" in val) return (val as { id: number }).id;
    return null;
  };

  const mapIdArray = (vals: unknown): number[] => {
    if (!Array.isArray(vals)) return [];
    return vals.map(mapId).filter((id): id is number => id !== null);
  };

  const executeSave = async (targetNextTab?: ModalTab | null): Promise<boolean> => {
    setSaving(true);
    try {
      const rawSpec = formData.diamond_spec || {};
      const centerCarat = parseNumOrNull(rawSpec.center_carat_weight);
      const sideCarat = parseNumOrNull(rawSpec.side_carat_weight);
      const isPlain = formData.diamond_cut === "plain" || (!formData.diamond_type && !parseFloat(String(rawSpec.total_carat_weight || 0)) && !parseFloat(String(rawSpec.carat_weight || 0)));
      const parsedCarat = parseNumOrNull(rawSpec.total_carat_weight) ?? parseNumOrNull(rawSpec.carat_weight);
      const totalCarat = isPlain ? 0.0 : (parsedCarat ?? 1.0);
      const diamondValue = parseNumOrNull(rawSpec.diamond_value);

      const cleanedDiamondSpec = {
        diamond_origin: isPlain ? "lab_grown" : (rawSpec.diamond_origin || "lab_grown"),
        diamond_shape: isPlain ? "plain" : (rawSpec.diamond_shape || formData.diamond_cut || "round"),
        carat_weight: totalCarat,
        center_carat_weight: isPlain ? null : centerCarat,
        side_carat_weight: isPlain ? null : sideCarat,
        total_carat_weight: totalCarat,
        diamond_value: diamondValue,
        number_of_diamonds: isPlain ? 0 : (rawSpec.number_of_diamonds ? parseInt(String(rawSpec.number_of_diamonds)) : 1),
        cut_grade: isPlain ? null : (rawSpec.cut_grade || "excellent"),
        colour_grade: isPlain ? null : ((rawSpec.colour_grade || "F").replace(/\s+color/i, "").trim().toUpperCase() || "F"),
        clarity_grade: isPlain ? null : (rawSpec.clarity_grade || "VS1"),
        polish: isPlain ? "" : (rawSpec.polish || ""),
        symmetry: isPlain ? "" : (rawSpec.symmetry || ""),
        fluorescence: isPlain ? "" : (rawSpec.fluorescence || ""),
        certification_lab: isPlain ? "none" : (rawSpec.certification_lab || "GIA"),
        certificate_number: isPlain ? "" : (rawSpec.certificate_number || ""),
        certificate_url: isPlain ? "" : (rawSpec.certificate_url || ""),
      };

      const targetStock = formData.total_stock !== undefined ? parseInt(String(formData.total_stock)) || 0 : 10;
      const targetPrice = typeof formData.base_price === "number" ? formData.base_price : parseFloat(String(formData.base_price || 0)) || 0;

      let rawVariants = formData.variants || [];
      if (rawVariants.length === 0) {
        rawVariants = [{
          sku: formData.sku || generateAutoSku(formData.category, formData.name),
          metal_type: formData.metal_type || "yellow-gold",
          metal_karat: formData.metal_karat || "18K",
          size: "",
          price: targetPrice,
          stock: targetStock,
          is_default: true,
          is_active: formData.is_active ?? true,
          images: [],
        }];
      } else if (rawVariants.length === 1) {
        rawVariants = [{
          ...rawVariants[0],
          metal_type: rawVariants[0].metal_type || formData.metal_type || "yellow-gold",
          metal_karat: rawVariants[0].metal_karat || formData.metal_karat || "18K",
          price: typeof rawVariants[0].price === "number" ? rawVariants[0].price : targetPrice,
          stock: typeof rawVariants[0].stock === "number" ? rawVariants[0].stock : targetStock,
          is_default: true,
        }];
      }

      const defaultVar = rawVariants.find((v) => v.is_default) || rawVariants[0];
      const targetMetalType = defaultVar?.metal_type || formData.metal_type || "yellow-gold";
      const targetMetalKarat = defaultVar?.metal_karat || formData.metal_karat || "18K";
      const targetBasePrice = defaultVar?.price !== undefined ? (typeof defaultVar.price === "number" ? defaultVar.price : parseFloat(String(defaultVar.price || 0))) : targetPrice;

      // Strictly ONE image per metal group: find each metal's image and assign to the first variant only.
      // Secondary sizes do NOT store or send duplicate images, saving database and storage consumption.
      const metalImagesMap = new Map<string, any[]>();
      rawVariants.forEach((v) => {
        const mKey = `${v.metal_type || targetMetalType}__${v.metal_karat || targetMetalKarat}`;
        if (!metalImagesMap.has(mKey) && v.images && v.images.length > 0) {
          metalImagesMap.set(mKey, v.images);
        }
      });

      const assignedMetalImageKeys = new Set<string>();
      const cleanedVariants = rawVariants.map((v, i) => {
        // Destructure out ALL camelCase aliases that DRF maps to snake_case sources
        const {
          metalType: _mt, metalKarat: _mk, metalWeightGrams: _mwg,
          compareAtPrice: _cap, costPrice: _cp, bangleSize: _bs,
          trackInventory: _ti, allowBackorder: _ab,
          isActive: _ia, isDefault: _id2,
          // Also strip read-only / computed fields the API returns
          created_at: _ca, updated_at: _ua, display_price: _dp,
          ...rest
        } = v as Record<string, unknown>;

        const mKey = `${v.metal_type || (v as any).metalType || targetMetalType}__${v.metal_karat || (v as any).metalKarat || targetMetalKarat}`;
        let singleImagePayload: any[] = [];
        if (!assignedMetalImageKeys.has(mKey) && metalImagesMap.has(mKey)) {
          singleImagePayload = metalImagesMap.get(mKey)!;
          assignedMetalImageKeys.add(mKey);
        }

        return {
          ...rest,
          id: v.id,
          sku: v.sku || `${formData.sku || "PROD"}-${v.metal_karat || i + 1}`,
          metal_type: v.metal_type || (v as any).metalType || targetMetalType,
          metal_karat: v.metal_karat || (v as any).metalKarat || targetMetalKarat,
          metal_weight_grams: parseNumOrNull(v.metal_weight_grams ?? (v as any).metalWeightGrams),
          use_dynamic_pricing: Boolean(v.use_dynamic_pricing ?? (v as any).useDynamicPricing ?? false),
          stone_price: parseNumOrNull(v.stone_price ?? (v as any).stonePrice) ?? 0,
          making_charge: parseNumOrNull(v.making_charge ?? (v as any).makingCharge) ?? 0,
          margin_percent: parseNumOrNull(v.margin_percent ?? (v as any).marginPercent) ?? 0,
          size: v.size || "",
          length: v.length || "",
          bangle_size: v.bangle_size || (v as any).bangleSize || "",
          price: typeof v.price === "number" ? v.price : parseFloat(String(v.price || 0)) || targetPrice,
          compare_at_price: parseNumOrNull(v.compare_at_price ?? (v as any).compareAtPrice),
          cost_price: parseNumOrNull(v.cost_price ?? (v as any).costPrice),
          stock: v.stock !== undefined ? parseInt(String(v.stock)) || 0 : targetStock,
          track_inventory: v.track_inventory ?? (v as any).trackInventory ?? true,
          allow_backorder: v.allow_backorder ?? (v as any).allowBackorder ?? false,
          is_active: v.is_active ?? (v as any).isActive ?? true,
          is_default: v.is_default ?? (v as any).isDefault ?? (i === 0),
          images: singleImagePayload,
        };
      });

      // Strip camelCase aliases from top-level payload to prevent same override issue
      const {
        metalType: _p_mt, metalKarat: _p_mk, diamondCut: _p_dc,
        basePrice: _p_bp, discountPrice: _p_dp, totalStock: _p_ts,
        isActive: _p_ia, isFeatured: _p_if,
        earringType: _p_et, necklaceStyle: _p_ns, braceletType: _p_bt,
        bandFit: _p_bf, customisationAvailable: _p_ca, engravingAvailable: _p_ea,
        videoUrl: _p_vu, seoTitle: _p_st, seoDescription: _p_sd, seoKeywords: _p_sk,
        // Strip computed / read-only fields from API responses
        thumbnail: _p_th, secondaryImage: _p_si, price: _p_pr, pricing: _p_pri,
        inventory: _p_inv, available: _p_av, options: _p_opt,
        diamondTypeDetail: _p_dtd, brandDetail: _p_bd,
        stylesDetail: _p_sld, collectionsDetail: _p_cld,
        diamondSpec: _p_ds, created_at: _p_cra, updated_at: _p_upa,
        ...cleanFormData
      } = formData as Record<string, unknown>;

      // Resolve category_ref and subcategory_ref automatically if missing
      const resolvedCategoryRef =
        formData.category_ref ??
        categories.find((c) => c.slug === formData.category || normalizeCategorySlug(c.slug) === normalizeCategorySlug(formData.category))?.id ??
        null;

      const subNameLower = String(formData.subcategory || "").toLowerCase().trim();
      const resolvedSubcategoryRef =
        formData.subcategory_ref ??
        subcategories.find((s) => s.category === resolvedCategoryRef && (s.slug === subNameLower || s.name.toLowerCase() === subNameLower))?.id ??
        subcategories.find((s) => s.slug === subNameLower || s.name.toLowerCase() === subNameLower)?.id ??
        null;

      const catSlugNorm = normalizeCategorySlug(formData.category);
      const isEarringDomain = catSlugNorm === "earrings" || (catSlugNorm === "jewellery" && (subNameLower.includes("earring") || subNameLower.includes("hoop") || subNameLower.includes("stud") || subNameLower.includes("drop")));
      const isNecklaceDomain = catSlugNorm === "necklaces" || (catSlugNorm === "jewellery" && (subNameLower.includes("necklace") || subNameLower.includes("pendant") || subNameLower.includes("chain")));
      const isBraceletDomain = catSlugNorm === "bracelets" || (catSlugNorm === "jewellery" && (subNameLower.includes("bracelet") || subNameLower.includes("bangle") || subNameLower.includes("tennis")));
      const isRingDomain = /ring|wedding|eternity/.test(catSlugNorm) || (catSlugNorm === "jewellery" && subNameLower.includes("ring"));

      // Cleanly calculate type classifications: reset inapplicable ones to null / empty string
      let autoEarringType: string | null = null;
      if (isEarringDomain) {
        if (subNameLower.includes("hoop")) autoEarringType = "hoops";
        else if (subNameLower.includes("drop") || subNameLower.includes("chandelier")) autoEarringType = "drops";
        else if (subNameLower.includes("stud")) autoEarringType = "studs";
        else autoEarringType = formData.earring_type || "studs";
      }

      let autoNecklaceStyle: string | null = null;
      let autoPendantShape = "";
      if (isNecklaceDomain) {
        if (subNameLower.includes("chain")) autoNecklaceStyle = "chain";
        else if (subNameLower.includes("tennis")) autoNecklaceStyle = "tennis";
        else autoNecklaceStyle = formData.necklace_style || "pendant";

        if (subNameLower.includes("heart")) autoPendantShape = "heart";
        else if (subNameLower.includes("cross")) autoPendantShape = "cross";
        else autoPendantShape = formData.pendant_shape || "";
      }

      let autoBraceletType: string | null = null;
      if (isBraceletDomain) {
        if (subNameLower.includes("tennis")) autoBraceletType = "tennis";
        else if (subNameLower.includes("bangle")) autoBraceletType = "bangle";
        else if (subNameLower.includes("cuff")) autoBraceletType = "cuff";
        else if (subNameLower.includes("chain")) autoBraceletType = "chain";
        else autoBraceletType = formData.bracelet_type || "tennis";
      }

      const autoRingType = isRingDomain ? (formData.ring_type || formData.subcategory || "") : "";
      const autoRingStyle = isRingDomain ? (formData.ring_style || formData.subcategory || "") : "";
      const autoRingProfile = isRingDomain ? (formData.ring_profile || "") : "";

      const payload: Partial<AdminProduct> = {
        ...cleanFormData,
        sku: formData.sku || generateAutoSku(formData.category, formData.name),
        category_ref: resolvedCategoryRef,
        subcategory_ref: resolvedSubcategoryRef,
        earring_type: autoEarringType,
        necklace_style: autoNecklaceStyle,
        bracelet_type: autoBraceletType,
        pendant_shape: autoPendantShape || "",
        pendant_type: isNecklaceDomain ? (formData.pendant_type || "") : "",
        pendant_height: isNecklaceDomain ? (formData.pendant_height || "") : "",
        pendant_width: isNecklaceDomain ? (formData.pendant_width || "") : "",
        pendant_depth: isNecklaceDomain ? (formData.pendant_depth || "") : "",
        pendant_included: isNecklaceDomain ? (formData.pendant_included || "no") : "no",
        chain_included: isNecklaceDomain ? (formData.chain_included || "no") : "no",
        chain_type: isNecklaceDomain ? (formData.chain_type || "") : "",
        chain_length: isNecklaceDomain ? (formData.chain_length || "") : "",
        clasp_type: isNecklaceDomain ? (formData.clasp_type || "") : "",
        ring_type: autoRingType,
        ring_style: autoRingStyle,
        ring_profile: autoRingProfile,
        ring_shape: isRingDomain ? (formData.ring_shape || "") : "",
        band_style: isRingDomain ? (formData.band_style || "") : "",
        band_width: isRingDomain ? (formData.band_width || "") : "",
        ring_finish: isRingDomain ? (formData.ring_finish || "") : "",
        ring_thickness: isRingDomain ? (formData.ring_thickness || "") : "",
        adjustable: formData.adjustable || "no",
        resizable: formData.resizable || "yes",
        gemstone_included: formData.gemstone_included || "no",
        customisation_available: formData.customisation_available || "no",
        engraving_available: formData.engraving_available || "no",
        personalisation_available: formData.personalisation_available || "no",
        next_day_delivery_available: formData.next_day_delivery_available || "no",
        made_to_order: formData.made_to_order || "no",
        gender: formData.gender || "women",
        closure_type: isEarringDomain ? (formData.closure_type || "") : "",
        drop_length: isEarringDomain ? (formData.drop_length || "") : "",
        earring_width: isEarringDomain ? (formData.earring_width || "") : "",
        earring_height: isEarringDomain ? (formData.earring_height || "") : "",
        metal_type: targetMetalType,
        metal_karat: targetMetalKarat,
        base_price: targetBasePrice,
        total_stock: targetStock,
        tax_percentage: parseNumOrNull(formData.tax_percentage) || 0,
        low_stock_threshold: formData.low_stock_threshold ?? 5,
        styles: mapIdArray(formData.styles),
        collections: mapIdArray(formData.collections),
        related_products: mapIdArray(formData.related_products),
        diamond_type: isPlain ? null : mapId(formData.diamond_type),
        brand: mapId(formData.brand),
        diamond_cut: isPlain ? "plain" : (formData.diamond_cut || null),
        diamond_spec: cleanedDiamondSpec,
        variants: cleanedVariants,
      } as Partial<AdminProduct>;

      // Safeguard: Preserve existing product video unless the user explicitly clicked "Remove Video"
      const existingVideo = editingProduct?.video_url || editingProduct?.videoUrl || "";
      const finalVideoUrl = formData.video_url
        ? formData.video_url
        : videoExplicitlyRemoved
        ? ""
        : existingVideo;

      payload.video_url = finalVideoUrl;
      if (videoExplicitlyRemoved) {
        (payload as Record<string, unknown>).remove_video = true;
      }

      if (!payload.estimated_delivery_time || String(payload.estimated_delivery_time).includes("3-5")) {
        payload.estimated_delivery_time = "14-15 Days";
      }

      // Ensure availability choice fields always have valid choices ("yes", "no", "on_request")
      const availabilityKeys = [
        "adjustable", "resizable", "pendant_included", "chain_included",
        "gemstone_included", "customisation_available", "engraving_available",
        "personalisation_available", "next_day_delivery_available", "made_to_order"
      ];
      for (const k of availabilityKeys) {
        const rawVal = (payload as Record<string, unknown>)[k];
        if (!rawVal || typeof rawVal !== "string" || !["yes", "no", "on_request"].includes(rawVal.toLowerCase())) {
          (payload as Record<string, unknown>)[k] = k === "resizable" ? "yes" : "no";
        } else {
          (payload as Record<string, unknown>)[k] = rawVal.toLowerCase();
        }
      }

      // Ensure pure CharFields that must never be null are sanitized to empty strings
      const stringKeysToSanitize = [
        "pendant_shape", "pendant_type", "pendant_height", "pendant_width", "pendant_depth",
        "chain_type", "chain_length", "necklace_type", "clasp_type",
        "ring_type", "ring_style", "ring_shape", "band_style", "band_width",
        "ring_profile", "ring_finish", "ring_thickness", "earring_style", "closure_type",
        "drop_length", "earring_width", "earring_height", "bracelet_style", "bracelet_length",
        "bracelet_width", "bracelet_thickness", "bangle_type", "inner_diameter", "bangle_width",
        "bangle_thickness", "opening_type", "bangle_size"
      ];
      for (const k of stringKeysToSanitize) {
        if ((payload as Record<string, unknown>)[k] === null || (payload as Record<string, unknown>)[k] === undefined) {
          (payload as Record<string, unknown>)[k] = "";
        }
      }

      if (editingProduct) {
        const res = await adminApi.updateProduct(editingProduct.id, payload);
        const savedItem = getProductFromResponse(res.data as ProductApiResponse) || ({ ...editingProduct, ...payload } as AdminProduct);
        setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? { ...p, ...savedItem } : p)));
        setEditingProduct(savedItem);
        setFormData((prev) => ({ ...prev, ...savedItem }));
        toast.success(targetNextTab ? "Changes saved — moved to next section" : "Product updated successfully");
      } else {
        const res = await adminApi.createProduct(payload);
        const savedItem = getProductFromResponse(res.data as ProductApiResponse);
        if (savedItem && (savedItem.id || savedItem.slug)) {
          setProducts((prev) => [savedItem, ...prev]);
          setEditingProduct(savedItem);
          setFormData((prev) => ({ ...prev, ...savedItem }));
        }
        toast.success(targetNextTab ? "Product created & progress saved" : "Product published successfully");
      }

      if (targetNextTab) {
        setActiveTab(targetNextTab);
      } else {
        setIsModalOpen(false);
      }
      await loadData();
      return true;
    } catch (err: unknown) {
      const responseData = err && typeof err === "object" && "response" in err ? (err.response as { data?: unknown }).data : null;
      let msg = "Failed to save product";
      if (responseData && typeof responseData === "object") {
        const respMap = responseData as Record<string, unknown>;
        const errObj = respMap.error && typeof respMap.error === "object" ? (respMap.error as Record<string, unknown>) : null;
        const details = respMap.details || (errObj ? errObj.details || errObj : null) || responseData;
        const errors: string[] = [];
        const extractErrors = (obj: unknown, prefix = ""): void => {
          if (typeof obj === "string") { errors.push(prefix ? `${prefix}: ${obj}` : obj); return; }
          if (Array.isArray(obj)) {
            obj.forEach((item) => {
              if (typeof item === "string") errors.push(prefix ? `${prefix}: ${item}` : item);
              else if (typeof item === "object" && item) extractErrors(item, prefix);
            });
            return;
          }
          if (typeof obj === "object" && obj) {
            for (const [key, val] of Object.entries(obj as Record<string, unknown>)) {
              if (["code", "message", "status", "statusText"].includes(key)) continue;
              const label = key.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/\b\w/g, (c) => c.toUpperCase());
              extractErrors(val, prefix ? `${prefix} → ${label}` : label);
            }
          }
        };
        extractErrors(details);
        if (errors.length > 0) {
          msg = errors.slice(0, 5).join("\n");
          if (errors.length > 5) msg += `\n...and ${errors.length - 5} more`;
        } else {
          const fallback = (responseData as Record<string, unknown>).message;
          if (typeof fallback === "string") msg = fallback;
        }
      }
      toast.error(msg);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeSave(null);
  };

  const updateVariant = (idx: number, patch: Partial<NonNullable<AdminProduct["variants"]>[number]>) => {
    const updated = [...(formData.variants || [])];
    const target = { ...updated[idx], ...patch };

    // Auto-inherit image of the metal if metal was changed
    if (patch.metal_type || patch.metal_karat) {
      const mType = target.metal_type || "yellow-gold";
      const mKarat = target.metal_karat || "18K";
      const matchingWithImg = updated.find(
        (v, i) => i !== idx && (v.metal_type || "yellow-gold") === mType && (v.metal_karat || "18K") === mKarat && v.images && v.images.length > 0
      );
      if (matchingWithImg && matchingWithImg.images) {
        target.images = [...matchingWithImg.images];
      }
    }

    updated[idx] = target;
    const totalStock = updated.reduce((sum, v) => sum + (v.stock || 0), 0);
    const isDef = updated[idx]?.is_default || idx === 0 || updated.length === 1;
    const syncedPatch: Partial<AdminProduct> = {
      variants: updated,
      total_stock: totalStock,
    };
    if (isDef) {
      if (patch.metal_type) syncedPatch.metal_type = patch.metal_type;
      if (patch.metal_karat) syncedPatch.metal_karat = patch.metal_karat;
      if (patch.price !== undefined && patch.price !== null) syncedPatch.base_price = patch.price;
    }
    setFormData((prev) => ({ ...prev, ...syncedPatch }));
  };

  const addManualVariant = () => {
    const current = formData.variants || [];
    const baseSku = formData.sku || generateAutoSku(formData.category, formData.name);
    const existingMetalImg = current.find(
      (v) => (v.metal_type || "yellow-gold") === "yellow-gold" && (v.metal_karat || "18K") === "18K" && v.images && v.images.length > 0
    )?.images;
    setFormData({
      ...formData,
      variants: [
        ...current,
        {
          sku: `${baseSku}-VAR-${current.length + 1}`,
          metal_type: "yellow-gold",
          metal_karat: "18K",
          metal_weight_grams: "2.65",
          size: isRingCategory ? "6" : "",
          length: isNecklaceCategory || isBraceletCategory ? '18"' : "",
          bangle_size: isBangleCategory ? "2.4" : "",
          price: formData.base_price || 0,
          cost_price: null,
          stock: 10,
          is_active: true,
          is_default: current.length === 0,
          images: existingMetalImg ? [...existingMetalImg] : [],
        },
      ],
    });
  };

  const toggleArrayItem = (id: number, currentList: number[] | undefined, setter: (items: number[]) => void) => {
    const list = currentList || [];
    setter(list.includes(id) ? list.filter((i) => i !== id) : [...list, id]);
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "9px 12px",
    backgroundColor: "#000000",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    borderRadius: "2px",
    color: "#ffffff",
    fontSize: "12px",
    fontFamily: "'Poppins', sans-serif",
    outline: "none",
    boxSizing: "border-box",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: "11px",
    fontWeight: 600,
    color: "#a0a0a0",
    textTransform: "uppercase",
    letterSpacing: "0.8px",
    marginBottom: "6px",
  };

  const fieldGroupStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    marginBottom: "12px",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px", width: "100%", fontFamily: "'Poppins', sans-serif" }}>
      {/* Page Header */}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px", paddingBottom: "14px", borderBottom: "1px solid rgba(255, 255, 255, 0.1)" }}>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", fontWeight: 600, color: "#ffffff", margin: 0 }}>
            Jewellery Catalog
          </h1>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            onClick={handleExportCatalog}
            disabled={isExporting}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              padding: "10px 16px",
              backgroundColor: "rgba(255, 255, 255, 0.05)",
              color: "#e0e0e0",
              border: "1px solid rgba(255, 255, 255, 0.15)",
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "0.5px",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
            title="Download full catalog to Excel"
          >
            {isExporting ? (
              <RefreshCw style={{ width: 14, height: 14, animation: "spin 1s linear infinite" }} />
            ) : (
              <Download style={{ width: 14, height: 14, color: "#c6a45f" }} />
            )}
            <span>Export to Excel</span>
          </button>

          <button
            onClick={() => setIsBulkModalOpen(true)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              padding: "10px 16px",
              backgroundColor: "rgba(198, 164, 95, 0.12)",
              color: "#c6a45f",
              border: "1px solid rgba(198, 164, 95, 0.35)",
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "0.5px",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
            title="Upload products in bulk via Excel or CSV"
          >
            <UploadCloud style={{ width: 14, height: 14 }} />
            <span>Bulk Import</span>
          </button>

          <button
            onClick={openAddModal}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              padding: "10px 20px",
              backgroundColor: "#c6a45f",
              color: "#000000",
              border: "none",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "1px",
              textTransform: "uppercase",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
          >
            <Plus style={{ width: 15, height: 15 }} />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "12px 16px", backgroundColor: "#0c0c0c", border: "1px solid rgba(255, 255, 255, 0.1)", borderRadius: "4px" }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadData();
          }}
          style={{ display: "flex", alignItems: "center", gap: "8px", flex: "1 1 280px" }}
        >
          <div style={{ position: "relative", flex: 1 }}>
            <Search style={{ width: 15, height: 15, color: "#666666", position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }} />
            <input
              type="text"
              placeholder="Search catalog..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ ...inputStyle, paddingLeft: "34px" }}
            />
          </div>
          <button
            type="submit"
            style={{
              padding: "8px 14px",
              backgroundColor: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.15)",
              color: "#e0e0e0",
              fontSize: "11px",
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            Search
          </button>
        </form>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ minWidth: "160px" }}>
            <LuxurySelect
              value={categoryFilter}
              onChange={(val) => setCategoryFilter(val)}
              size="sm"
              options={[
                { value: "", label: "All Categories" },
                ...categories.map((category) => ({ value: category.slug, label: category.name })),
              ]}
            />
          </div>

          <div style={{ minWidth: "130px" }}>
            <LuxurySelect
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
              size="sm"
              options={[
                { value: "", label: "All Status" },
                { value: "active", label: "Active" },
                { value: "inactive", label: "Disabled" },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Catalog Table */}
      <div style={{ backgroundColor: "#0c0c0c", border: "1px solid rgba(255, 255, 255, 0.1)", borderRadius: "4px", overflow: "hidden" }}>
        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "48px 0", color: "#a0a0a0", gap: "8px", fontSize: "12px" }}>
            <RefreshCw style={{ width: 16, height: 16, color: "#c6a45f", animation: "spin 1s linear infinite" }} />
            <span>Loading Catalog...</span>
          </div>
        ) : products.length === 0 ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "48px 0", color: "#666666", gap: "10px" }}>
            <Package style={{ width: 32, height: 32, strokeWidth: 1 }} />
            <p style={{ fontSize: "12px", margin: 0 }}>No products available.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "12px" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.1)", backgroundColor: "#050505", color: "#a0a0a0", textTransform: "uppercase", letterSpacing: "1px", fontSize: "10px" }}>
                  <th style={{ padding: "12px 14px", fontWeight: 600 }}>Item Name</th>
                  <th style={{ padding: "12px 14px", fontWeight: 600 }}>SKU</th>
                  <th style={{ padding: "12px 14px", fontWeight: 600 }}>Category</th>
                  <th style={{ padding: "12px 14px", fontWeight: 600 }}>Price</th>
                  <th style={{ padding: "12px 14px", fontWeight: 600 }}>Variants</th>
                  <th style={{ padding: "12px 14px", fontWeight: 600 }}>Stock</th>
                  <th style={{ padding: "12px 14px", fontWeight: 600 }}>Status</th>
                  <th style={{ padding: "12px 14px", fontWeight: 600, textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody style={{ color: "#dddddd" }}>
                {products.map((prod) => {
                  const img = resolveMediaUrl(prod.images?.[0]?.url || prod.thumbnail);
                  const defaultVar = prod.variants?.find((v) => v.is_default || v.isDefault) || prod.variants?.[0];
                  const rawPrice =
                    defaultVar?.price ??
                    prod.base_price ??
                    prod.basePrice ??
                    (typeof prod.price === "object" ? prod.price?.min : prod.price) ??
                    prod.pricing?.basePrice;
                  const priceNum = typeof rawPrice === "number" ? rawPrice : parseFloat(String(rawPrice || 0)) || 0;
                  const varCount = prod.variants?.length || 0;
                  const totalStockNum = varCount > 0
                    ? prod.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) ?? 0
                    : (prod.total_stock ?? prod.totalStock ?? prod.inventory?.totalStock ?? 0);

                  return (
                    <tr key={prod.id} style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)" }}>
                      <td style={{ padding: "12px 14px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          {img ? (
                            <img src={img} alt={prod.name} style={{ width: 36, height: 36, objectFit: "cover", border: "1px solid rgba(255, 255, 255, 0.1)" }} />
                          ) : (
                            <div style={{ width: 36, height: 36, backgroundColor: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#666666" }}>
                              <Package style={{ width: 16, height: 16 }} />
                            </div>
                          )}
                          <div>
                            <p style={{ fontWeight: 600, color: "#ffffff", margin: 0, fontSize: "12px" }}>{prod.name}</p>
                            <p style={{ fontSize: "10px", color: "#888888", margin: "2px 0 0", textTransform: "capitalize" }}>
                              {prod.diamond_cut && prod.diamond_cut !== "plain"
                                ? `${prod.diamond_cut} Cut`
                                : prod.diamond_cut === "plain"
                                ? "Plain Metal"
                                : prod.metal_type?.replace("-", " ") || "Custom Piece"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: "12px 14px", fontFamily: "monospace", color: "#aaaaaa" }}>{prod.sku}</td>

                      <td style={{ padding: "12px 14px", textTransform: "capitalize", color: "#aaaaaa" }}>
                        {categories.find((category) => category.id === prod.category_ref || category.slug === prod.category)?.name || prod.category}
                      </td>

                      <td style={{ padding: "12px 14px", fontWeight: 600, color: "#c6a45f" }}>
                        ${priceNum.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>

                      <td style={{ padding: "12px 14px", color: "#aaaaaa" }}>
                        {varCount > 0 ? (
                          <span style={{ padding: "3px 6px", backgroundColor: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.1)", fontSize: "10px" }}>
                            {varCount} {varCount === 1 ? "variant" : "variants"}
                          </span>
                        ) : (
                          <span style={{ color: "#555555" }}>—</span>
                        )}
                      </td>

                      <td style={{ padding: "12px 14px" }}>
                        <span style={{ color: totalStockNum > 0 ? "#4ade80" : "#f43f5e" }}>
                          {totalStockNum > 0 ? `${totalStockNum} in stock` : "Out of Stock"}
                        </span>
                      </td>

                      <td style={{ padding: "12px 14px" }}>
                        {prod.is_active ? (
                          <span style={{ padding: "2px 6px", backgroundColor: "rgba(74, 222, 128, 0.1)", color: "#4ade80", border: "1px solid rgba(74, 222, 128, 0.2)", fontSize: "10px", textTransform: "uppercase" }}>
                            Active
                          </span>
                        ) : (
                          <span style={{ padding: "2px 6px", backgroundColor: "rgba(255, 255, 255, 0.05)", color: "#888888", border: "1px solid rgba(255, 255, 255, 0.1)", fontSize: "10px", textTransform: "uppercase" }}>
                            Draft
                          </span>
                        )}
                      </td>

                      <td style={{ padding: "12px 14px", textAlign: "right" }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "6px" }}>
                          <button
                            onClick={() => openEditModal(prod)}
                            style={{ padding: "4px", backgroundColor: "transparent", border: "none", color: "#cccccc", cursor: "pointer" }}
                            title="Edit Product"
                          >
                            <Edit2 style={{ width: 14, height: 14 }} />
                          </button>
                          <button
                            onClick={() => handleDelete(prod.id)}
                            style={{ padding: "4px", backgroundColor: "transparent", border: "none", color: "#f43f5e", cursor: "pointer" }}
                            title="Delete Product"
                          >
                            <Trash2 style={{ width: 14, height: 14 }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* REDESIGNED UNIVERSAL PRODUCT EDITOR MODAL                                 */}
      {/* ========================================================================= */}
      {isModalOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px", backgroundColor: "rgba(0, 0, 0, 0.85)", backdropFilter: "blur(8px)" }}>
          <div style={{ backgroundColor: "#0f0f0f", border: "1px solid rgba(198, 164, 95, 0.35)", width: "100%", maxWidth: "1080px", maxHeight: "90vh", display: "flex", flexDirection: "column", borderRadius: "6px", boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.9)", overflow: "hidden" }}>
            
            {/* Modal Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", backgroundColor: "#050505", borderBottom: "1px solid rgba(255, 255, 255, 0.1)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{ padding: "6px", backgroundColor: "rgba(198, 164, 95, 0.1)", border: "1px solid rgba(198, 164, 95, 0.3)", color: "#c6a45f", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Gem style={{ width: 16, height: 16 }} />
                </div>
                <div>
                  <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "15px", fontWeight: 600, color: "#ffffff", margin: 0 }}>
                    {editingProduct ? editingProduct.name : "Product Editor"}
                  </h2>
                  <p style={{ fontSize: "10px", color: "#a0a0a0", margin: "1px 0 0" }}>
                    Category: <span style={{ color: "#c6a45f", textTransform: "capitalize", fontWeight: 600 }}>{selectedCategory.replace("-", " ")}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                style={{ padding: "4px", backgroundColor: "transparent", border: "none", color: "#aaaaaa", cursor: "pointer" }}
              >
                <X style={{ width: 18, height: 18 }} />
              </button>
            </div>

            {/* Modal Navigation Tabs */}
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px", padding: "6px 16px", backgroundColor: "#080808", borderBottom: "1px solid rgba(255, 255, 255, 0.1)" }}>
              {[
                { id: "basic", label: "1. Basic Details", icon: Info },
                { id: "specs", label: "2. Specifications", icon: Layers },
                { id: "diamonds", label: "3. Diamond & 4Cs", icon: Gem },
                { id: "variants", label: "4. Variant Matrix", icon: SlidersHorizontal },
                { id: "media", label: "5. Media Showcase", icon: ImageIcon },
                { id: "extra", label: "6. Delivery & SEO", icon: Globe },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as ModalTab)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "8px 12px",
                      borderBottom: active ? "2px solid #c6a45f" : "2px solid transparent",
                      color: active ? "#c6a45f" : "#aaaaaa",
                      backgroundColor: active ? "rgba(198, 164, 95, 0.08)" : "transparent",
                      fontSize: "11px",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      borderTop: "none",
                      borderLeft: "none",
                      borderRight: "none",
                    }}
                  >
                    <Icon style={{ width: 13, height: 13 }} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Modal Body / Form Content */}
            <form onSubmit={handleSaveProduct} style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "18px" }}>
              
              {/* TAB 1: BASIC INFORMATION */}
              {activeTab === "basic" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "14px" }}>
                    <div style={fieldGroupStyle}>
                      <label style={labelStyle}>Product Name *</label>
                      <input
                        type="text"
                        required
                        value={formData.name || ""}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Product Name"
                        style={inputStyle}
                      />
                    </div>

                    <div style={fieldGroupStyle}>
                      <label style={labelStyle}>SKU *</label>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <input
                          type="text"
                          required
                          value={formData.sku || ""}
                          onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                          placeholder="SKU Code"
                          style={{ ...inputStyle, fontFamily: "monospace" }}
                        />
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, sku: generateAutoSku(formData.category, formData.name) })}
                          style={{ padding: "6px 10px", backgroundColor: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(255, 255, 255, 0.15)", color: "#ffffff", fontSize: "10px", cursor: "pointer", whiteSpace: "nowrap" }}
                        >
                          Auto
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Category, Subcategory, Diamond Shape & Gender Classification */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px" }}>
                    {/* Category */}
                    <div style={fieldGroupStyle}>
                      <label style={labelStyle}>Category *</label>
                      <LuxurySelect
                        value={
                          categories.find((category) => category.id === Number(formData.category_ref))?.id.toString() ||
                          categories.find((category) => category.slug === formData.category)?.id.toString() ||
                          ""
                        }
                        onChange={(val) => {
                          const selectedCategory = categories.find((category) => category.id === Number(val));
                          const normalizedCat = normalizeCategorySlug(selectedCategory?.slug || "");

                          const dropdownConfig = CATEGORY_DROPDOWN_MENU_ITEMS[normalizedCat];
                          const catSubcategories = subcategories.filter((s) => s.category === selectedCategory?.id);

                          let firstSubName = "";
                          let firstSubId: number | null = null;
                          let firstSubSlug = "";

                          if (dropdownConfig && dropdownConfig.length > 0) {
                            firstSubName = dropdownConfig[0].name;
                            firstSubSlug = dropdownConfig[0].slug;
                            const matched = catSubcategories.find(
                              (s) => s.slug === firstSubSlug || s.name.toLowerCase() === firstSubName.toLowerCase()
                            );
                            firstSubId = matched ? matched.id : null;
                          } else if (catSubcategories.length > 0) {
                            firstSubName = catSubcategories[0].name;
                            firstSubSlug = catSubcategories[0].slug;
                            firstSubId = catSubcategories[0].id;
                          }

                          const categoryKey = `${selectedCategory?.slug || ""} ${selectedCategory?.name || ""}`.toLowerCase();
                          const isRingCategory = /ring|wedding|eternity/.test(categoryKey);
                          const earringType = ["Earrings", "Solitaire Studs", "Hoop Earrings"].includes(firstSubName)
                            ? firstSubName.toLowerCase().includes("hoop") ? "hoops" : "studs"
                            : categoryKey.includes("earring") ? "studs" : null;
                          const necklaceStyle = ["Necklace", "Pendants", "Heart Pendants", "Cross Pendants"].includes(firstSubName)
                            ? firstSubName.toLowerCase().includes("pendant") ? "pendant" : "chain"
                            : categoryKey.includes("necklace") ? "pendant" : null;
                          const braceletType = ["Bracelets & Bangles", "Tennis Bracelets"].includes(firstSubName)
                            ? firstSubName.toLowerCase().includes("tennis") ? "tennis" : "bangle"
                            : categoryKey.includes("bracelet") ? "tennis" : null;

                          let newGender = formData.gender;
                          if (categoryKey.includes("wedding")) {
                            if (firstSubName.startsWith("Men")) newGender = "men";
                            else if (firstSubName.startsWith("Women") || firstSubName === "Eternity Rings") newGender = "women";
                          }

                          const matchedStyle = stylesList.find(
                            (s) => s.slug === firstSubSlug || s.name.toLowerCase() === firstSubName.toLowerCase()
                          );

                          setFormData({
                            ...formData,
                            category: selectedCategory?.slug || "",
                            category_ref: selectedCategory?.id ?? null,
                            ring_type: isRingCategory ? firstSubName : "",
                            ring_style: isRingCategory ? firstSubName : "",
                            earring_type: earringType,
                            necklace_style: necklaceStyle,
                            pendant_shape: firstSubName.includes("Heart") ? "heart" : firstSubName.includes("Cross") ? "cross" : formData.pendant_shape,
                            bracelet_type: braceletType,
                            subcategory: firstSubName,
                            subcategory_ref: firstSubId,
                            gender: newGender ?? formData.gender,
                            styles: matchedStyle ? [matchedStyle.id] : [],
                          });
                        }}
                        size="sm"
                        options={[...categories]
                          .sort((a, b) => {
                            const normA = normalizeCategorySlug(a.slug);
                            const normB = normalizeCategorySlug(b.slug);
                            const idxA = MAIN_CATEGORY_ORDER.indexOf(normA);
                            const idxB = MAIN_CATEGORY_ORDER.indexOf(normB);
                            if (idxA !== -1 && idxB !== -1) return idxA - idxB;
                            if (idxA !== -1) return -1;
                            if (idxB !== -1) return 1;
                            return a.name.localeCompare(b.name);
                          })
                          .map((category) => ({ value: String(category.id), label: category.name }))}
                      />
                    </div>

                    {/* Subcategory Dropdown Items */}
                    {(() => {
                      const selectedCategory = categories.find((category) => category.id === Number(formData.category_ref)) ||
                        categories.find((category) => category.slug === formData.category);
                      const catKey = normalizeCategorySlug(selectedCategory?.slug || formData.category);
                      const dbSubcategories = subcategories.filter((s) => s.category === selectedCategory?.id);

                      const dropdownConfig = CATEGORY_DROPDOWN_MENU_ITEMS[catKey];

                      // Clean list of subcategory dropdown items without section headers
                      const options: { value: string; label: string }[] = [];

                      if (dropdownConfig && dropdownConfig.length > 0) {
                        dropdownConfig.forEach((item) => {
                          const matchedDbSub = dbSubcategories.find(
                            (s) => s.slug === item.slug || s.name.toLowerCase() === item.name.toLowerCase()
                          );
                          options.push({
                            value: matchedDbSub ? String(matchedDbSub.id) : item.slug,
                            label: item.name,
                          });
                        });
                      } else if (dbSubcategories.length > 0) {
                        options.push(
                          ...dbSubcategories.map((s) => ({
                            value: String(s.id),
                            label: s.name,
                          }))
                        );
                      }

                      if (options.length === 0) return null;

                      const currentSubVal = String(formData.subcategory_ref || "");
                      const currentSubName = String(formData.subcategory || "").toLowerCase();
                      const currentOption = options.find((opt) => opt.value === currentSubVal) ||
                        options.find((opt) => opt.label.toLowerCase() === currentSubName) ||
                        options[0];

                      return (
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Subcategory *</label>
                          <LuxurySelect
                            value={currentOption ? currentOption.value : ""}
                            onChange={(val) => {
                              const chosenOpt = options.find((opt) => String(opt.value) === String(val));
                              if (!chosenOpt) return;
                              const subcategoryName = chosenOpt.label;

                              const matchedDbSub =
                                dbSubcategories.find(
                                  (s) => String(s.id) === String(val) || s.slug === String(val) || s.name.toLowerCase() === subcategoryName.toLowerCase()
                                ) ||
                                subcategories.find(
                                  (s) => String(s.id) === String(val) || s.slug === String(val) || s.name.toLowerCase() === subcategoryName.toLowerCase()
                                );

                              let newGender = formData.gender;
                              let newProfile = formData.ring_profile;
                              if (catKey.includes("wedding")) {
                                if (subcategoryName.startsWith("Men")) newGender = "men";
                                else if (subcategoryName.startsWith("Women") || subcategoryName === "Eternity Rings") newGender = "women";
                                if (["Traditional Court", "Flat Court", "Soft Court"].includes(subcategoryName)) {
                                  newProfile = subcategoryName;
                                }
                              }
                              const isRingCategory = /ring|wedding|eternity/.test(catKey);

                              const matchedStyle = stylesList.find(
                                (s) => s.slug === (matchedDbSub?.slug || chosenOpt.value) || s.name.toLowerCase() === subcategoryName.toLowerCase()
                              );
                              const existingStyles = (formData.styles || []).map((s) => (typeof s === "object" ? (s as any).id : s));
                              const nextStyles = matchedStyle && !existingStyles.includes(matchedStyle.id)
                                ? [...existingStyles, matchedStyle.id]
                                : existingStyles;

                              const subLower = subcategoryName.toLowerCase();
                              let newEarringType = formData.earring_type;
                              if (subLower.includes("hoop")) newEarringType = "hoops";
                              else if (subLower.includes("drop") || subLower.includes("chandelier")) newEarringType = "drops";
                              else if (subLower.includes("stud") || subLower.includes("earring") || catKey === "earrings") newEarringType = "studs";

                              let newNecklaceStyle = formData.necklace_style;
                              if (subLower.includes("chain")) newNecklaceStyle = "chain";
                              else if (subLower.includes("tennis")) newNecklaceStyle = "tennis";
                              else if (subLower.includes("pendant") || subLower.includes("necklace") || catKey === "necklaces") newNecklaceStyle = "pendant";

                              let newBraceletType = formData.bracelet_type;
                              if (subLower.includes("bangle")) newBraceletType = "bangle";
                              else if (subLower.includes("cuff")) newBraceletType = "cuff";
                              else if (subLower.includes("chain")) newBraceletType = "chain";
                              else if (subLower.includes("tennis") || subLower.includes("bracelet") || catKey === "bracelets") newBraceletType = "tennis";

                              let newPendantShape = formData.pendant_shape;
                              if (subLower.includes("heart")) newPendantShape = "heart";
                              else if (subLower.includes("cross")) newPendantShape = "cross";

                              const updates: Partial<typeof formData> = {
                                subcategory: subcategoryName,
                                subcategory_ref: matchedDbSub ? matchedDbSub.id : null,
                                ring_type: isRingCategory ? subcategoryName : "",
                                ring_style: isRingCategory ? subcategoryName : "",
                                earring_type: newEarringType,
                                necklace_style: newNecklaceStyle,
                                pendant_shape: newPendantShape,
                                bracelet_type: newBraceletType,
                                gender: newGender ?? formData.gender,
                                ring_profile: newProfile,
                                styles: nextStyles,
                              };
                              setFormData({
                                ...formData,
                                ...updates,
                              });
                            }}
                            size="sm"
                            options={options}
                          />
                        </div>
                      );
                    })()}

                    {/* Diamond Shape / Size */}
                    {(() => {
                      const activeCat = formData.category || "engagement-rings";
                      const isEng = activeCat === "engagement-rings" || activeCat === "rings";
                      const isJewelleryCat = ["wedding-bands", "wedding", "wedding-rings", "jewellery", "earrings", "necklaces", "necklace", "bracelets", "eternity-rings", "eternity-bands"].includes(activeCat);

                      const currentShape = formData.diamond_cut || formData.diamond_spec?.diamond_shape || "round";

                      if (!isEng && !isJewelleryCat) return null;

                      return (
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>{isEng ? "Diamond Shape / Size *" : "Diamond Shape / Size"}</label>
                          <LuxurySelect
                            value={currentShape}
                            onChange={(val) => {
                              const isPlain = val === "plain" || val === "";
                              setFormData({
                                ...formData,
                                diamond_cut: isPlain ? "plain" : val,
                                diamond_type: isPlain ? null : formData.diamond_type || diamondTypesList[0]?.id || 1,
                                diamond_spec: {
                                  ...(formData.diamond_spec || {}),
                                  diamond_shape: isPlain ? "plain" : val,
                                  ...(isPlain
                                    ? {
                                        carat_weight: "0.00",
                                        total_carat_weight: "0.00",
                                        center_carat_weight: "0.00",
                                        side_carat_weight: "0.00",
                                        number_of_diamonds: 0,
                                      }
                                    : formData.diamond_spec?.carat_weight === "0.00"
                                    ? {
                                        carat_weight: "1.00",
                                        total_carat_weight: "1.00",
                                        number_of_diamonds: 1,
                                      }
                                    : {}),
                                },
                              });
                            }}
                            size="sm"
                            options={DIAMOND_SHAPE_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))}
                          />
                        </div>
                      );
                    })()}

                    {/* Target Gender / Collection */}
                    <div style={fieldGroupStyle}>
                      <label style={labelStyle}>Gender / Collection</label>
                      <LuxurySelect
                        value={formData.gender || "women"}
                        onChange={(val) => setFormData({ ...formData, gender: val })}
                        size="sm"
                        options={[
                          { value: "women", label: "Women's Collection" },
                          { value: "men", label: "Men's Collection" },
                          { value: "unisex", label: "Unisex / Universal" },
                        ]}
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                    <div style={fieldGroupStyle}>
                      <label style={labelStyle}>Base Price ($ USD) *</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={formData.base_price ?? 0}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value) || 0;
                          const currentVars = formData.variants || [];
                          const vars = currentVars.length <= 1
                            ? currentVars.map((v) => ({ ...v, price: val }))
                            : currentVars.map((v, i) => (v.is_default || i === 0 ? { ...v, price: val } : v));
                          setFormData({ ...formData, base_price: val, variants: vars });
                        }}
                        style={inputStyle}
                      />
                    </div>

                    <div style={fieldGroupStyle}>
                      <label style={labelStyle}>Discount Price ($ USD)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.discount_price ?? ""}
                        onChange={(e) => setFormData({ ...formData, discount_price: e.target.value ? parseFloat(e.target.value) : null })}
                        placeholder="Optional sale price"
                        style={inputStyle}
                      />
                    </div>

                    <div style={fieldGroupStyle}>
                      <label style={labelStyle}>Total Stock *</label>
                      <input
                        type="number"
                        required
                        value={formData.total_stock ?? 10}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 0;
                          const currentVars = formData.variants || [];
                          const vars = currentVars.length <= 1
                            ? currentVars.map((v) => ({ ...v, stock: val }))
                            : currentVars.map((v, i) => (v.is_default || i === 0 ? { ...v, stock: val } : v));
                          setFormData({ ...formData, total_stock: val, variants: vars });
                        }}
                        style={inputStyle}
                      />
                    </div>

                    <div style={fieldGroupStyle}>
                      <label style={labelStyle}>Brand</label>
                      <LuxurySelect
                        value={formData.brand || ""}
                        onChange={(val) => setFormData({ ...formData, brand: val ? parseInt(val) : null })}
                        size="sm"
                        options={[
                          { value: "", label: "Gama Diamonds" },
                          ...brandsList.map((b) => ({ value: b.id, label: b.name })),
                        ]}
                      />
                    </div>
                  </div>

                  <div style={fieldGroupStyle}>
                    <label style={labelStyle}>Description</label>
                    <textarea
                      rows={3}
                      value={formData.description || ""}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Product Description"
                      style={{ ...inputStyle, resize: "vertical" }}
                    />
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "24px", paddingTop: "6px" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "11px", color: "#dddddd", cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={formData.is_active ?? true}
                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                        style={{ accentColor: "#c6a45f", width: 15, height: 15 }}
                      />
                      <span>Active (Visible on Store)</span>
                    </label>

                    <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "11px", color: "#dddddd", cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={formData.is_featured ?? false}
                        onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                        style={{ accentColor: "#c6a45f", width: 15, height: 15 }}
                      />
                      <span>Featured (Homepage Showcase)</span>
                    </label>
                  </div>
                </div>
              )}

              {/* TAB 2: SPECIFICATIONS & PRODUCT DIMENSIONS */}
              {activeTab === "specs" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

                  {/* ═══════════════════ RING DIMENSIONS ═══════════════════ */}
                  {isRingCategory && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      <h3 style={{ fontSize: "11px", fontWeight: 600, color: "#ffffff", textTransform: "uppercase", letterSpacing: "1px", borderBottom: "1px solid rgba(255, 255, 255, 0.1)", paddingBottom: "6px", margin: 0 }}>Ring Dimensions & Attributes</h3>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Ring Size</label>
                          <input type="text" value={formData.ring_size || ""} onChange={(e) => setFormData({ ...formData, ring_size: e.target.value })} placeholder="e.g. US 6, UK M" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Inner Diameter (mm)</label>
                          <input type="text" value={formData.inner_diameter || ""} onChange={(e) => setFormData({ ...formData, inner_diameter: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Inner Circumference (mm)</label>
                          <input type="text" value={formData.inner_circumference || ""} onChange={(e) => setFormData({ ...formData, inner_circumference: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Band Width (mm)</label>
                          <input type="text" value={formData.band_width || ""} onChange={(e) => setFormData({ ...formData, band_width: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Band Thickness (mm)</label>
                          <input type="text" value={formData.ring_thickness || ""} onChange={(e) => setFormData({ ...formData, ring_thickness: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Top / Head Height (mm)</label>
                          <input type="text" value={formData.top_height || ""} onChange={(e) => setFormData({ ...formData, top_height: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Setting Height (mm)</label>
                          <input type="text" value={formData.setting_height || ""} onChange={(e) => setFormData({ ...formData, setting_height: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Band Fit</label>
                          <LuxurySelect value={formData.band_fit || "comfort"} onChange={(val) => setFormData({ ...formData, band_fit: val })} size="sm" options={[{ value: "comfort", label: "Comfort Fit" }, { value: "standard", label: "Standard Fit" }]} />
                        </div>
                      </div>

                      <h4 style={{ fontSize: "10px", fontWeight: 600, color: "#c6a45f", textTransform: "uppercase", letterSpacing: "0.8px", margin: "4px 0 0" }}>Center Stone Dimensions</h4>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Stone Length (mm)</label>
                          <input type="text" value={formData.center_stone_length || ""} onChange={(e) => setFormData({ ...formData, center_stone_length: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Stone Width (mm)</label>
                          <input type="text" value={formData.center_stone_width || ""} onChange={(e) => setFormData({ ...formData, center_stone_width: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Stone Depth (mm)</label>
                          <input type="text" value={formData.center_stone_depth || ""} onChange={(e) => setFormData({ ...formData, center_stone_depth: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Ring Profile</label>
                          <input type="text" value={formData.ring_profile || ""} onChange={(e) => setFormData({ ...formData, ring_profile: e.target.value })} placeholder="e.g. High Set, D-Shape" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Ring Finish</label>
                          <input type="text" value={formData.ring_finish || ""} onChange={(e) => setFormData({ ...formData, ring_finish: e.target.value })} placeholder="e.g. Polished, Brushed" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Resizable</label>
                          <LuxurySelect value={formData.resizable || "yes"} onChange={(val) => setFormData({ ...formData, resizable: val })} size="sm" options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }, { value: "on_request", label: "On Request" }]} />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ═══════════════════ EARRING DIMENSIONS ═══════════════════ */}
                  {isEarringCategory && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      <h3 style={{ fontSize: "11px", fontWeight: 600, color: "#ffffff", textTransform: "uppercase", letterSpacing: "1px", borderBottom: "1px solid rgba(255, 255, 255, 0.1)", paddingBottom: "6px", margin: 0 }}>Earring Dimensions & Attributes</h3>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Earring Type</label>
                          <LuxurySelect value={formData.earring_type || "studs"} onChange={(val) => setFormData({ ...formData, earring_type: val })} size="sm" options={[{ value: "studs", label: "Studs" }, { value: "hoops", label: "Hoops" }, { value: "drops", label: "Drops" }, { value: "huggies", label: "Huggies" }, { value: "climbers", label: "Climbers" }, { value: "chandelier", label: "Chandelier" }]} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Earring Style</label>
                          <input type="text" value={formData.earring_style || ""} onChange={(e) => setFormData({ ...formData, earring_style: e.target.value })} placeholder="e.g. Classic, Halo" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Closure Type</label>
                          <input type="text" value={formData.closure_type || ""} onChange={(e) => setFormData({ ...formData, closure_type: e.target.value })} placeholder="e.g. Push Back, Lever" style={inputStyle} />
                        </div>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Earring Height (mm)</label>
                          <input type="text" value={formData.earring_height || ""} onChange={(e) => setFormData({ ...formData, earring_height: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Drop Length (mm)</label>
                          <input type="text" value={formData.drop_length || ""} onChange={(e) => setFormData({ ...formData, drop_length: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Earring Width (mm)</label>
                          <input type="text" value={formData.earring_width || ""} onChange={(e) => setFormData({ ...formData, earring_width: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Depth / Thickness (mm)</label>
                          <input type="text" value={formData.earring_depth || ""} onChange={(e) => setFormData({ ...formData, earring_depth: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                      </div>

                      {/* Hoop-specific fields */}
                      {(formData.earring_type === "hoops" || formData.earring_type === "huggies") && (
                        <>
                          <h4 style={{ fontSize: "10px", fontWeight: 600, color: "#c6a45f", textTransform: "uppercase", letterSpacing: "0.8px", margin: "4px 0 0" }}>Hoop Dimensions</h4>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Outer Diameter (mm)</label>
                              <input type="text" value={formData.outer_diameter || ""} onChange={(e) => setFormData({ ...formData, outer_diameter: e.target.value })} placeholder="Optional" style={inputStyle} />
                            </div>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Inner Diameter (mm)</label>
                              <input type="text" value={formData.inner_diameter || ""} onChange={(e) => setFormData({ ...formData, inner_diameter: e.target.value })} placeholder="Optional" style={inputStyle} />
                            </div>
                          </div>
                        </>
                      )}

                      {/* Post-style fields */}
                      {(formData.earring_type === "studs" || formData.earring_type === "drops" || formData.earring_type === "climbers" || formData.earring_type === "chandelier") && (
                        <>
                          <h4 style={{ fontSize: "10px", fontWeight: 600, color: "#c6a45f", textTransform: "uppercase", letterSpacing: "0.8px", margin: "4px 0 0" }}>Post & Backing</h4>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Post Length (mm)</label>
                              <input type="text" value={formData.post_length || ""} onChange={(e) => setFormData({ ...formData, post_length: e.target.value })} placeholder="Optional" style={inputStyle} />
                            </div>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Post Thickness (mm)</label>
                              <input type="text" value={formData.post_thickness || ""} onChange={(e) => setFormData({ ...formData, post_thickness: e.target.value })} placeholder="Optional" style={inputStyle} />
                            </div>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Backing Dimensions (mm)</label>
                              <input type="text" value={formData.backing_dimensions || ""} onChange={(e) => setFormData({ ...formData, backing_dimensions: e.target.value })} placeholder="Optional" style={inputStyle} />
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* ═══════════════════ NECKLACE DIMENSIONS ═══════════════════ */}
                  {isNecklaceCategory && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      <h3 style={{ fontSize: "11px", fontWeight: 600, color: "#ffffff", textTransform: "uppercase", letterSpacing: "1px", borderBottom: "1px solid rgba(255, 255, 255, 0.1)", paddingBottom: "6px", margin: 0 }}>Necklace & Chain Dimensions</h3>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Necklace Style</label>
                          <LuxurySelect value={formData.necklace_style || "pendant"} onChange={(val) => setFormData({ ...formData, necklace_style: val })} size="sm" options={[{ value: "pendant", label: "Pendant" }, { value: "chain", label: "Chain" }, { value: "choker", label: "Choker" }, { value: "collar", label: "Collar" }, { value: "station", label: "Station" }, { value: "lariat", label: "Lariat" }, { value: "tennis", label: "Tennis" }]} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Chain Type</label>
                          <input type="text" value={formData.chain_type || ""} onChange={(e) => setFormData({ ...formData, chain_type: e.target.value })} placeholder="e.g. Box, Cable, Rope" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Chain Length (cm / in)</label>
                          <input type="text" value={formData.chain_length || ""} onChange={(e) => setFormData({ ...formData, chain_length: e.target.value })} placeholder={'e.g. 18"'} style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Chain Width (mm)</label>
                          <input type="text" value={formData.chain_width || ""} onChange={(e) => setFormData({ ...formData, chain_width: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Chain Thickness (mm)</label>
                          <input type="text" value={formData.chain_thickness || ""} onChange={(e) => setFormData({ ...formData, chain_thickness: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Extension Length (cm / in)</label>
                          <input type="text" value={formData.extension_length || ""} onChange={(e) => setFormData({ ...formData, extension_length: e.target.value })} placeholder="For adjustable necklaces" style={inputStyle} />
                        </div>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Pendant Included</label>
                          <LuxurySelect value={formData.pendant_included || "no"} onChange={(val) => setFormData({ ...formData, pendant_included: val })} size="sm" options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Chain Included</label>
                          <LuxurySelect value={formData.chain_included || "no"} onChange={(val) => setFormData({ ...formData, chain_included: val })} size="sm" options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Clasp Type</label>
                          <input type="text" value={formData.clasp_type || ""} onChange={(e) => setFormData({ ...formData, clasp_type: e.target.value })} placeholder="e.g. Lobster, Spring Ring" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Clasp Dimensions (mm)</label>
                          <input type="text" value={formData.clasp_dimensions || ""} onChange={(e) => setFormData({ ...formData, clasp_dimensions: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                      </div>

                      {/* Pendant Dimensions — shown only when pendant is included */}
                      {formData.pendant_included === "yes" && (
                        <>
                          <h4 style={{ fontSize: "10px", fontWeight: 600, color: "#c6a45f", textTransform: "uppercase", letterSpacing: "0.8px", margin: "4px 0 0" }}>Pendant Dimensions</h4>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Pendant Type</label>
                              <input type="text" value={formData.pendant_type || ""} onChange={(e) => setFormData({ ...formData, pendant_type: e.target.value })} placeholder="e.g. Solitaire, Heart" style={inputStyle} />
                            </div>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Pendant Shape</label>
                              <LuxurySelect value={formData.pendant_shape || ""} onChange={(val) => setFormData({ ...formData, pendant_shape: val })} size="sm" options={[{ value: "", label: "None" }, { value: "heart", label: "Heart" }, { value: "cross", label: "Cross" }, { value: "round", label: "Round" }, { value: "pear", label: "Pear" }, { value: "oval", label: "Oval" }, { value: "emerald", label: "Emerald" }, { value: "cushion", label: "Cushion" }]} />
                            </div>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Pendant Height (mm)</label>
                              <input type="text" value={formData.pendant_height || ""} onChange={(e) => setFormData({ ...formData, pendant_height: e.target.value })} placeholder="Optional" style={inputStyle} />
                            </div>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Pendant Width (mm)</label>
                              <input type="text" value={formData.pendant_width || ""} onChange={(e) => setFormData({ ...formData, pendant_width: e.target.value })} placeholder="Optional" style={inputStyle} />
                            </div>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Pendant Depth (mm)</label>
                              <input type="text" value={formData.pendant_depth || ""} onChange={(e) => setFormData({ ...formData, pendant_depth: e.target.value })} placeholder="Optional" style={inputStyle} />
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* ═══════════════════ BRACELET DIMENSIONS ═══════════════════ */}
                  {isBraceletCategory && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      <h3 style={{ fontSize: "11px", fontWeight: 600, color: "#ffffff", textTransform: "uppercase", letterSpacing: "1px", borderBottom: "1px solid rgba(255, 255, 255, 0.1)", paddingBottom: "6px", margin: 0 }}>Bracelet Dimensions & Attributes</h3>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Bracelet Type</label>
                          <LuxurySelect value={formData.bracelet_type || "tennis"} onChange={(val) => setFormData({ ...formData, bracelet_type: val })} size="sm" options={[{ value: "tennis", label: "Tennis" }, { value: "bangle", label: "Bangle" }, { value: "chain", label: "Chain" }, { value: "cuff", label: "Cuff" }, { value: "charm", label: "Charm" }, { value: "link", label: "Link" }]} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Bracelet Style</label>
                          <input type="text" value={formData.bracelet_style || ""} onChange={(e) => setFormData({ ...formData, bracelet_style: e.target.value })} placeholder="e.g. Tennis, Station" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Bracelet Length (cm / in)</label>
                          <input type="text" value={formData.bracelet_length || ""} onChange={(e) => setFormData({ ...formData, bracelet_length: e.target.value })} placeholder={'e.g. 7"'} style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Width (mm)</label>
                          <input type="text" value={formData.bracelet_width || ""} onChange={(e) => setFormData({ ...formData, bracelet_width: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Thickness (mm)</label>
                          <input type="text" value={formData.bracelet_thickness || ""} onChange={(e) => setFormData({ ...formData, bracelet_thickness: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Extension Length (cm / in)</label>
                          <input type="text" value={formData.extension_length || ""} onChange={(e) => setFormData({ ...formData, extension_length: e.target.value })} placeholder="For adjustable bracelets" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Clasp Type</label>
                          <input type="text" value={formData.clasp_type || ""} onChange={(e) => setFormData({ ...formData, clasp_type: e.target.value })} placeholder="e.g. Lobster, Box" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Adjustable</label>
                          <LuxurySelect value={formData.adjustable || "no"} onChange={(val) => setFormData({ ...formData, adjustable: val })} size="sm" options={[{ value: "no", label: "No" }, { value: "yes", label: "Yes" }, { value: "on_request", label: "On Request" }]} />
                        </div>
                      </div>

                      {/* Bangle-specific fields */}
                      {(formData.bracelet_type === "bangle" || formData.bracelet_type === "cuff") && (
                        <>
                          <h4 style={{ fontSize: "10px", fontWeight: 600, color: "#c6a45f", textTransform: "uppercase", letterSpacing: "0.8px", margin: "4px 0 0" }}>Bangle Dimensions</h4>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Inner Diameter (mm)</label>
                              <input type="text" value={formData.inner_diameter || ""} onChange={(e) => setFormData({ ...formData, inner_diameter: e.target.value })} placeholder="Optional" style={inputStyle} />
                            </div>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Inner Circumference (mm)</label>
                              <input type="text" value={formData.inner_circumference || ""} onChange={(e) => setFormData({ ...formData, inner_circumference: e.target.value })} placeholder="Optional" style={inputStyle} />
                            </div>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Bangle Size</label>
                              <input type="text" value={formData.bangle_size || ""} onChange={(e) => setFormData({ ...formData, bangle_size: e.target.value })} placeholder="e.g. 2.4, 2.6" style={inputStyle} />
                            </div>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Opening Type</label>
                              <input type="text" value={formData.opening_type || ""} onChange={(e) => setFormData({ ...formData, opening_type: e.target.value })} placeholder="e.g. Hinged, Slip-on" style={inputStyle} />
                            </div>
                          </div>
                        </>
                      )}

                      {/* Link bracelet fields */}
                      {(formData.bracelet_type === "chain" || formData.bracelet_type === "link") && (
                        <>
                          <h4 style={{ fontSize: "10px", fontWeight: 600, color: "#c6a45f", textTransform: "uppercase", letterSpacing: "0.8px", margin: "4px 0 0" }}>Link Dimensions</h4>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Link Length (mm)</label>
                              <input type="text" value={formData.link_length || ""} onChange={(e) => setFormData({ ...formData, link_length: e.target.value })} placeholder="Optional" style={inputStyle} />
                            </div>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Link Width (mm)</label>
                              <input type="text" value={formData.link_width || ""} onChange={(e) => setFormData({ ...formData, link_width: e.target.value })} placeholder="Optional" style={inputStyle} />
                            </div>
                          </div>
                        </>
                      )}

                      {/* Charm bracelet fields */}
                      {formData.bracelet_type === "charm" && (
                        <>
                          <h4 style={{ fontSize: "10px", fontWeight: 600, color: "#c6a45f", textTransform: "uppercase", letterSpacing: "0.8px", margin: "4px 0 0" }}>Charm Dimensions</h4>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Charm Height (mm)</label>
                              <input type="text" value={formData.charm_height || ""} onChange={(e) => setFormData({ ...formData, charm_height: e.target.value })} placeholder="Optional" style={inputStyle} />
                            </div>
                            <div style={fieldGroupStyle}>
                              <label style={labelStyle}>Charm Width (mm)</label>
                              <input type="text" value={formData.charm_width || ""} onChange={(e) => setFormData({ ...formData, charm_width: e.target.value })} placeholder="Optional" style={inputStyle} />
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* ═══════════════════ GENERIC DIMENSIONS (fallback) ═══════════════════ */}
                  {!isRingCategory && !isEarringCategory && !isNecklaceCategory && !isBraceletCategory && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      <h3 style={{ fontSize: "11px", fontWeight: 600, color: "#ffffff", textTransform: "uppercase", letterSpacing: "1px", borderBottom: "1px solid rgba(255, 255, 255, 0.1)", paddingBottom: "6px", margin: 0 }}>Product Dimensions</h3>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Height (mm)</label>
                          <input type="text" value={formData.height || ""} onChange={(e) => setFormData({ ...formData, height: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Width (mm)</label>
                          <input type="text" value={formData.width || ""} onChange={(e) => setFormData({ ...formData, width: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Length (mm / in)</label>
                          <input type="text" value={formData.length || ""} onChange={(e) => setFormData({ ...formData, length: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Depth (mm)</label>
                          <input type="text" value={formData.depth || ""} onChange={(e) => setFormData({ ...formData, depth: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Thickness (mm)</label>
                          <input type="text" value={formData.thickness || ""} onChange={(e) => setFormData({ ...formData, thickness: e.target.value })} placeholder="Optional" style={inputStyle} />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Weight — shared for all types */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "14px", paddingTop: "10px", borderTop: "1px solid rgba(255, 255, 255, 0.1)" }}>
                    <h3 style={{ fontSize: "11px", fontWeight: 600, color: "#ffffff", textTransform: "uppercase", letterSpacing: "1px", margin: 0 }}>Weight</h3>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
                      <div style={fieldGroupStyle}>
                        <label style={labelStyle}>Weight (grams)</label>
                        <input type="number" step="0.01" min="0" value={formData.weight ?? ""} onChange={(e) => setFormData({ ...formData, weight: e.target.value ? parseFloat(e.target.value) : null })} placeholder="Optional" style={inputStyle} />
                      </div>
                      <div style={fieldGroupStyle}>
                        <label style={labelStyle}>Finish</label>
                        <input type="text" value={formData.finish || ""} onChange={(e) => setFormData({ ...formData, finish: e.target.value })} placeholder="e.g. Polished, Matte" style={inputStyle} />
                      </div>
                    </div>
                  </div>
                </div>
              )}


              {/* TAB 3: DIAMOND & GEMSTONE WITH SPREADSHEET FIELDS */}
              {activeTab === "diamonds" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <h3 style={{ fontSize: "11px", fontWeight: 600, color: "#ffffff", textTransform: "uppercase", letterSpacing: "1px", borderBottom: "1px solid rgba(255, 255, 255, 0.1)", paddingBottom: "6px", margin: 0, display: "flex", alignItems: "center", gap: "6px" }}>
                    <Gem style={{ width: 14, height: 14, color: "#c6a45f" }} />
                    Diamond Details & 4Cs
                  </h3>

                  <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 14px", backgroundColor: "#000000", border: "1px solid rgba(255, 255, 255, 0.15)" }}>
                    <input
                      type="checkbox"
                      id="has_diamonds_check"
                      checked={Boolean(
                        formData.diamond_cut !== "plain" &&
                        (formData.diamond_type ||
                          (formData.diamond_spec?.total_carat_weight && parseFloat(String(formData.diamond_spec.total_carat_weight)) > 0) ||
                          (formData.diamond_spec?.carat_weight && parseFloat(String(formData.diamond_spec.carat_weight)) > 0))
                      )}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        if (!checked) {
                          setFormData({
                            ...formData,
                            diamond_type: null,
                            diamond_cut: "plain",
                            diamond_spec: {
                              ...(formData.diamond_spec || {}),
                              diamond_shape: "plain",
                              total_carat_weight: "0.00",
                              carat_weight: "0.00",
                              number_of_diamonds: 0,
                            },
                          });
                        } else {
                          const nextCut = formData.diamond_cut === "plain" ? "round" : (formData.diamond_cut || "round");
                          setFormData({
                            ...formData,
                            diamond_type: diamondTypesList[0]?.id || 1,
                            diamond_cut: nextCut,
                            diamond_spec: {
                              ...(formData.diamond_spec || {}),
                              diamond_shape: nextCut,
                              total_carat_weight: "1.00",
                              carat_weight: "1.00",
                              number_of_diamonds: 1,
                            },
                          });
                        }
                      }}
                      style={{ accentColor: "#c6a45f", width: 16, height: 16 }}
                    />
                    <label htmlFor="has_diamonds_check" style={{ fontSize: "12px", color: "#ffffff", fontWeight: 600, cursor: "pointer" }}>
                      Diamond Product (Contains Diamonds or Gemstones)
                    </label>
                  </div>

                  {formData.diamond_cut === "plain" || (!formData.diamond_type && !parseFloat(String(formData.diamond_spec?.total_carat_weight || 0)) && !parseFloat(String(formData.diamond_spec?.carat_weight || 0))) ? (
                    <div style={{ padding: "32px", textAlign: "center", color: "#888888", fontSize: "11px", border: "1px dashed rgba(255, 255, 255, 0.15)" }}>
                      This product is marked as plain metal (No Diamonds). Select "Diamond Product" above to configure 4Cs diamond attributes.
                    </div>
                  ) : (
                    <>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "14px" }}>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Diamond Origin</label>
                          <LuxurySelect
                            value={formData.diamond_spec?.diamond_origin || "lab_grown"}
                            onChange={(val) => setFormData({
                              ...formData,
                              diamond_spec: { ...(formData.diamond_spec || {}), diamond_origin: val }
                            })}
                            size="sm"
                            options={[
                              { value: "lab_grown", label: "Lab Grown" },
                              { value: "natural", label: "Natural" },
                            ]}
                          />
                        </div>

                        <div style={fieldGroupStyle}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                            <label style={{ ...labelStyle, margin: 0 }}>Diamond Size / Carat Weight</label>
                            <button
                              type="button"
                              onClick={() => {
                                setFormData({
                                  ...formData,
                                  diamond_type: null,
                                  diamond_cut: "plain",
                                  diamond_spec: {
                                    ...(formData.diamond_spec || {}),
                                    diamond_shape: "plain",
                                    total_carat_weight: "0.00",
                                    carat_weight: "0.00",
                                    number_of_diamonds: 0,
                                  },
                                });
                                toast.success("Set to Plain (No Diamond)");
                              }}
                              style={{
                                background: "none",
                                border: "1px solid rgba(198, 164, 95, 0.4)",
                                color: "#c6a45f",
                                fontSize: "9px",
                                padding: "2px 6px",
                                cursor: "pointer",
                              }}
                            >
                              Set Plain (0.00ct)
                            </button>
                          </div>
                          <input
                            type="number"
                            step="0.01"
                            value={formData.diamond_spec?.total_carat_weight ?? formData.diamond_spec?.carat_weight ?? "1.00"}
                            onChange={(e) => setFormData({
                              ...formData,
                              diamond_spec: { ...(formData.diamond_spec || {}), total_carat_weight: e.target.value, carat_weight: e.target.value }
                            })}
                            placeholder="e.g. 1.00 (or 0.00 for Plain)"
                            style={inputStyle}
                          />
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginTop: "6px" }}>
                            {["Plain (0ct)", "0.50ct", "0.75ct", "1.00ct", "1.50ct", "2.00ct"].map((preset) => {
                              const isP = preset.startsWith("Plain");
                              const cVal = isP ? "0.00" : preset.replace("ct", "");
                              return (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => {
                                    if (isP) {
                                      setFormData({
                                        ...formData,
                                        diamond_type: null,
                                        diamond_cut: "plain",
                                        diamond_spec: {
                                          ...(formData.diamond_spec || {}),
                                          diamond_shape: "plain",
                                          total_carat_weight: "0.00",
                                          carat_weight: "0.00",
                                          number_of_diamonds: 0,
                                        },
                                      });
                                    } else {
                                      setFormData({
                                        ...formData,
                                        diamond_type: formData.diamond_type || diamondTypesList[0]?.id || 1,
                                        diamond_cut: formData.diamond_cut === "plain" ? "round" : formData.diamond_cut || "round",
                                        diamond_spec: {
                                          ...(formData.diamond_spec || {}),
                                          diamond_shape: formData.diamond_cut === "plain" ? "round" : formData.diamond_cut || "round",
                                          total_carat_weight: cVal,
                                          carat_weight: cVal,
                                          number_of_diamonds: 1,
                                        },
                                      });
                                    }
                                  }}
                                  style={{
                                    padding: "2px 6px",
                                    fontSize: "9px",
                                    backgroundColor: "rgba(255, 255, 255, 0.05)",
                                    border: "1px solid rgba(255, 255, 255, 0.15)",
                                    color: "#cccccc",
                                    cursor: "pointer",
                                  }}
                                >
                                  {preset}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Cut Grade</label>
                          <LuxurySelect
                            value={formData.diamond_spec?.cut_grade || "excellent"}
                            onChange={(val) => setFormData({
                              ...formData,
                              diamond_spec: { ...(formData.diamond_spec || {}), cut_grade: val }
                            })}
                            size="sm"
                            options={CUT_GRADE_OPTIONS.map((cut) => ({
                              value: cut,
                              label: cut.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase()),
                            }))}
                          />
                        </div>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "14px" }}>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Colour Grade</label>
                          <LuxurySelect
                            value={formData.diamond_spec?.colour_grade || "F"}
                            onChange={(val) => setFormData({
                              ...formData,
                              diamond_spec: { ...(formData.diamond_spec || {}), colour_grade: val }
                            })}
                            size="sm"
                            options={COLOUR_GRADE_OPTIONS.map((col) => ({ value: col, label: col }))}
                          />
                        </div>

                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Clarity Grade</label>
                          <LuxurySelect
                            value={formData.diamond_spec?.clarity_grade || "VS1"}
                            onChange={(val) => setFormData({
                              ...formData,
                              diamond_spec: { ...(formData.diamond_spec || {}), clarity_grade: val }
                            })}
                            size="sm"
                            options={CLARITY_GRADE_OPTIONS.map((cla) => ({ value: cla, label: cla }))}
                          />
                        </div>

                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Certification Lab</label>
                          <LuxurySelect
                            value={formData.diamond_spec?.certification_lab || "GIA"}
                            onChange={(val) => setFormData({
                              ...formData,
                              diamond_spec: { ...(formData.diamond_spec || {}), certification_lab: val }
                            })}
                            size="sm"
                            options={CERT_LAB_OPTIONS.map((lab) => ({ value: lab, label: lab }))}
                          />
                        </div>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "14px" }}>
                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Certificate Number</label>
                          <input
                            type="text"
                            value={formData.diamond_spec?.certificate_number || ""}
                            onChange={(e) => setFormData({
                              ...formData,
                              diamond_spec: { ...(formData.diamond_spec || {}), certificate_number: e.target.value }
                            })}
                            placeholder="Certificate Number"
                            style={{ ...inputStyle, fontFamily: "monospace" }}
                          />
                        </div>

                        <div style={fieldGroupStyle}>
                          <label style={labelStyle}>Certificate URL</label>
                          <input
                            type="url"
                            value={formData.diamond_spec?.certificate_url || ""}
                            onChange={(e) => setFormData({
                              ...formData,
                              diamond_spec: { ...(formData.diamond_spec || {}), certificate_url: e.target.value }
                            })}
                            placeholder="https://..."
                            style={inputStyle}
                          />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* TAB 4: VARIANTS / SIZES */}
              {activeTab === "variants" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {/* Bulk Matrix Generator Box */}
                  <div style={{ padding: "14px", backgroundColor: "rgba(0, 0, 0, 0.6)", border: "1px solid rgba(255, 255, 255, 0.15)", borderRadius: "4px", display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <h3 style={{ fontSize: "11px", fontWeight: 600, color: "#c6a45f", textTransform: "uppercase", letterSpacing: "1px", margin: 0, display: "flex", alignItems: "center", gap: "6px" }}>
                        <Sparkles style={{ width: 14, height: 14 }} />
                        Auto-generate variants
                      </h3>
                      <button
                        type="button"
                        onClick={bulkGenerateVariants}
                        style={{ padding: "6px 14px", backgroundColor: "#c6a45f", color: "#000000", border: "none", fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", cursor: "pointer" }}
                      >
                        Generate Matrix
                      </button>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "14px" }}>
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                          <label style={{ ...labelStyle, margin: 0 }}>Metals ({selectedVariantMetals.length} selected):</label>
                          <div style={{ display: "flex", gap: "6px" }}>
                            <button
                              type="button"
                              onClick={() => setSelectedVariantMetals(METAL_VARIANT_OPTIONS.map((m) => m.code))}
                              style={{ background: "none", border: "none", color: "#c6a45f", fontSize: "9px", cursor: "pointer", textDecoration: "underline", padding: 0 }}
                            >
                              Select All
                            </button>
                            <span style={{ color: "#555", fontSize: "9px" }}>|</span>
                            <button
                              type="button"
                              onClick={() => setSelectedVariantMetals([])}
                              style={{ background: "none", border: "none", color: "#888", fontSize: "9px", cursor: "pointer", textDecoration: "underline", padding: 0 }}
                            >
                              Clear
                            </button>
                          </div>
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                          {METAL_VARIANT_OPTIONS.map((metal) => {
                            const isChecked = selectedVariantMetals.includes(metal.code);
                            return (
                              <button
                                key={metal.code}
                                type="button"
                                onClick={() => {
                                  setSelectedVariantMetals((prev) =>
                                    prev.includes(metal.code) ? prev.filter((m) => m !== metal.code) : [...prev, metal.code]
                                  );
                                }}
                                style={{
                                  padding: "5px 10px",
                                  fontSize: "10px",
                                  border: isChecked ? "1px solid #c6a45f" : "1px solid rgba(255, 255, 255, 0.15)",
                                  backgroundColor: isChecked ? "rgba(198, 164, 95, 0.15)" : "#000000",
                                  color: isChecked ? "#c6a45f" : "#aaaaaa",
                                  cursor: "pointer",
                                }}
                              >
                                {metal.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {!isEarringCategory && (
                        <div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                            <label style={{ ...labelStyle, margin: 0 }}>
                              Size / Length ({selectedVariantSizes.length} selected):
                            </label>
                            <div style={{ display: "flex", gap: "6px" }}>
                              <button
                                type="button"
                                onClick={() => setSelectedVariantSizes(getDimensionOptions())}
                                style={{ background: "none", border: "none", color: "#c6a45f", fontSize: "9px", cursor: "pointer", textDecoration: "underline", padding: 0 }}
                              >
                                Select All
                              </button>
                              <span style={{ color: "#555", fontSize: "9px" }}>|</span>
                              <button
                                type="button"
                                onClick={() => setSelectedVariantSizes([])}
                                style={{ background: "none", border: "none", color: "#888", fontSize: "9px", cursor: "pointer", textDecoration: "underline", padding: 0 }}
                              >
                                Clear
                              </button>
                            </div>
                          </div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                            {getDimensionOptions().map((dim) => {
                              const isChecked = selectedVariantSizes.includes(dim);
                              return (
                                <button
                                  key={dim}
                                  type="button"
                                  onClick={() => {
                                    setSelectedVariantSizes((prev) =>
                                      prev.includes(dim) ? prev.filter((d) => d !== dim) : [...prev, dim]
                                    );
                                  }}
                                  style={{
                                    padding: "5px 10px",
                                    fontSize: "10px",
                                    border: isChecked ? "1px solid #c6a45f" : "1px solid rgba(255, 255, 255, 0.15)",
                                    backgroundColor: isChecked ? "rgba(198, 164, 95, 0.15)" : "#000000",
                                    color: isChecked ? "#c6a45f" : "#aaaaaa",
                                    cursor: "pointer",
                                  }}
                                >
                                  {dim}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* SINGLE IMAGE UPLOAD PER METAL (SYNC ACROSS SIZES) */}
                  {(formData.variants || []).length > 0 && uniqueMetalGroups.length > 0 && (
                    <div
                      style={{
                        padding: "14px 16px",
                        backgroundColor: "#0d0d0d",
                        border: "1px solid rgba(198, 164, 95, 0.35)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "6px" }}>
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <ImageIcon style={{ width: 14, height: 14, color: "#c6a45f" }} />
                            <h4 style={{ fontSize: "11px", fontWeight: 700, color: "#ffffff", textTransform: "uppercase", letterSpacing: "1px", margin: 0 }}>
                              Metal Image Upload (Single Photo Per Metal)
                            </h4>
                          </div>
                          <p style={{ fontSize: "10px", color: "#888888", margin: "3px 0 0 0" }}>
                            Upload once per metal. The photo automatically applies across all sizes of that metal (e.g. Silver sizes 5, 5.5, 6 all share one photo).
                          </p>
                        </div>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "10px" }}>
                        {uniqueMetalGroups.map((group) => {
                          const groupKey = `${group.metal_type}__${group.metal_karat}`;
                          const isUploading = metalUploadingKey === groupKey;
                          const displayImg = resolveMediaUrl(group.sampleImageUrl);

                          return (
                            <div
                              key={groupKey}
                              style={{
                                padding: "8px 10px",
                                backgroundColor: "#000000",
                                border: displayImg ? "1px solid rgba(198, 164, 95, 0.4)" : "1px solid rgba(255, 255, 255, 0.12)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "10px",
                              }}
                            >
                              <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
                                {displayImg ? (
                                  <img
                                    src={displayImg}
                                    alt={group.label}
                                    style={{ width: 34, height: 34, objectFit: "cover", border: "1px solid #c6a45f", flexShrink: 0 }}
                                  />
                                ) : (
                                  <div
                                    style={{
                                      width: 34,
                                      height: 34,
                                      border: "1px dashed rgba(255, 255, 255, 0.2)",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      color: "#666",
                                      fontSize: "8px",
                                      flexShrink: 0,
                                      textAlign: "center",
                                      lineHeight: "1.1",
                                    }}
                                  >
                                    No img
                                  </div>
                                )}
                                <div style={{ minWidth: 0 }}>
                                  <div style={{ fontSize: "11px", fontWeight: 600, color: "#ffffff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                    {group.label}
                                  </div>
                                  <div style={{ fontSize: "9px", color: displayImg ? "#c6a45f" : "#888888" }}>
                                    {group.count} {group.count === 1 ? "variant" : "sizes"} {displayImg ? "• Applied" : ""}
                                  </div>
                                </div>
                              </div>

                              <div style={{ display: "flex", alignItems: "center", gap: "5px", flexShrink: 0 }}>
                                <label
                                  htmlFor={`metal-file-${groupKey}`}
                                  style={{
                                    padding: "4px 8px",
                                    backgroundColor: "rgba(198, 164, 95, 0.15)",
                                    border: "1px solid rgba(198, 164, 95, 0.4)",
                                    color: "#c6a45f",
                                    fontSize: "10px",
                                    cursor: isUploading ? "wait" : "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "4px",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  <Upload style={{ width: 10, height: 10 }} />
                                  <span>{isUploading ? "..." : displayImg ? "Change" : "Upload"}</span>
                                </label>
                                <input
                                  id={`metal-file-${groupKey}`}
                                  type="file"
                                  accept="image/*"
                                  style={{ display: "none" }}
                                  disabled={isUploading}
                                  onChange={(e) =>
                                    e.target.files && handleMetalGroupImageUpload(e.target.files, group.metal_type, group.metal_karat)
                                  }
                                />
                                {displayImg && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveMetalGroupImage(group.metal_type, group.metal_karat)}
                                    title="Remove image from all sizes of this metal"
                                    style={{
                                      padding: "3px 6px",
                                      background: "transparent",
                                      border: "1px solid rgba(244, 63, 94, 0.3)",
                                      color: "#f43f5e",
                                      fontSize: "10px",
                                      cursor: "pointer",
                                    }}
                                  >
                                    ✕
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Variant Fields Table */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <h3 style={{ fontSize: "11px", fontWeight: 600, color: "#ffffff", textTransform: "uppercase", letterSpacing: "1px", margin: 0 }}>
                        Variant fields ({(formData.variants || []).length})
                      </h3>
                      <button
                        type="button"
                        onClick={addManualVariant}
                        style={{ padding: "5px 10px", backgroundColor: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(255, 255, 255, 0.15)", color: "#ffffff", fontSize: "10px", cursor: "pointer" }}
                      >
                        + Add manually
                      </button>
                    </div>

                    {(formData.variants || []).length === 0 ? (
                      <div style={{ padding: "24px", textAlign: "center", color: "#666666", fontSize: "11px", border: "1px dashed rgba(255, 255, 255, 0.15)" }}>
                        No variants added. Auto-generate variants or add manually.
                      </div>
                    ) : (
                      <div style={{ overflowX: "auto", border: "1px solid rgba(255, 255, 255, 0.1)" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "11px" }}>
                          <thead>
                            <tr style={{ backgroundColor: "#000000", borderBottom: "1px solid rgba(255, 255, 255, 0.1)", color: "#aaaaaa", fontSize: "10px" }}>
                              <th style={{ padding: "8px", textAlign: "center" }}>Default Variant</th>
                              <th style={{ padding: "8px" }}>Metal</th>
                              <th style={{ padding: "8px" }}>Karat</th>
                              {!isEarringCategory && <th style={{ padding: "8px" }}>Size / Length / Bangle Size</th>}
                              <th style={{ padding: "8px" }}>Weight (g)</th>
                              <th style={{ padding: "8px", textAlign: "center" }} title="Auto-calculate price from live gold/metal rate">Live Rate</th>
                              <th style={{ padding: "8px" }}>Stone ($)</th>
                              <th style={{ padding: "8px" }}>Making ($)</th>
                              <th style={{ padding: "8px" }}>Price ($ USD)</th>
                              <th style={{ padding: "8px" }}>Stock</th>
                              <th style={{ padding: "8px", textAlign: "center" }}>Metal Image</th>
                              <th style={{ padding: "8px", textAlign: "right" }}>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(formData.variants || []).map((variant, idx) => {
                              const metalSample = (formData.variants || []).find(
                                (v) => (v.metal_type || "yellow-gold") === (variant.metal_type || "yellow-gold") &&
                                       (v.metal_karat || "18K") === (variant.metal_karat || "18K") &&
                                       v.images && v.images.length > 0
                              )?.images?.[0]?.url;
                              const varImg = resolveMediaUrl(metalSample || (variant.images && variant.images.length > 0 ? variant.images[0].url : null));
                              return (
                                <tr key={idx} style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)" }}>
                                  <td style={{ padding: "8px", textAlign: "center" }}>
                                    <input
                                      type="radio"
                                      name="default_variant"
                                      checked={variant.is_default ?? false}
                                      onChange={() => {
                                        const updated = (formData.variants || []).map((v, i) => ({
                                          ...v,
                                          is_default: i === idx,
                                        }));
                                        setFormData({ ...formData, variants: updated });
                                      }}
                                    />
                                  </td>
                                  <td style={{ padding: "8px", minWidth: "120px" }}>
                                    <LuxurySelect
                                      value={variant.metal_type || "yellow-gold"}
                                      onChange={(val) => updateVariant(idx, { metal_type: val })}
                                      size="sm"
                                      options={[
                                        { value: "silver", label: "Silver" },
                                        { value: "yellow-gold", label: "Yellow Gold" },
                                        { value: "white-gold", label: "White Gold" },
                                        { value: "rose-gold", label: "Rose Gold" },
                                        { value: "platinum", label: "Platinum" },
                                      ]}
                                    />
                                  </td>
                                  <td style={{ padding: "8px", minWidth: "100px" }}>
                                    <LuxurySelect
                                      value={variant.metal_karat || "18K"}
                                      onChange={(val) => updateVariant(idx, { metal_karat: val })}
                                      size="sm"
                                      options={[
                                        { value: "9K", label: "9K" },
                                        { value: "10K", label: "10K" },
                                        { value: "14K", label: "14K" },
                                        { value: "18K", label: "18K" },
                                        { value: "950Pt", label: "950 Pt" },
                                        { value: "925Ag", label: "925 Ag" },
                                      ]}
                                    />
                                  </td>
                                  {!isEarringCategory && (
                                    <td style={{ padding: "8px" }}>
                                      <input
                                        type="text"
                                        value={variant.size || variant.length || variant.bangle_size || ""}
                                        onChange={(e) => {
                                          const val = e.target.value;
                                          if (isRingCategory) updateVariant(idx, { size: val });
                                          else if (isNecklaceCategory || isBraceletCategory) updateVariant(idx, { length: val });
                                          else if (isBangleCategory) updateVariant(idx, { bangle_size: val });
                                          else updateVariant(idx, { size: val });
                                        }}
                                        style={{ ...inputStyle, width: 80, padding: "4px 6px", textAlign: "center", fontSize: "10px" }}
                                      />
                                    </td>
                                  )}
                                  <td style={{ padding: "8px" }}>
                                    <input
                                      type="number"
                                      step="0.01"
                                      value={variant.metal_weight_grams ?? ""}
                                      onChange={(e) => updateVariant(idx, { metal_weight_grams: e.target.value })}
                                      placeholder="e.g. 2.50"
                                      style={{ ...inputStyle, width: 75, padding: "4px 6px", textAlign: "center", fontSize: "10px" }}
                                    />
                                  </td>
                                  <td style={{ padding: "8px", textAlign: "center" }}>
                                    <input
                                      type="checkbox"
                                      checked={Boolean(variant.use_dynamic_pricing)}
                                      onChange={(e) => updateVariant(idx, { use_dynamic_pricing: e.target.checked })}
                                      style={{ width: 14, height: 14, accentColor: "#c6a45f", cursor: "pointer" }}
                                      title="Enable live dynamic gold/metal pricing"
                                    />
                                  </td>
                                  <td style={{ padding: "8px" }}>
                                    <input
                                      type="number"
                                      step="0.01"
                                      disabled={!variant.use_dynamic_pricing}
                                      value={variant.stone_price ?? 0}
                                      onChange={(e) => updateVariant(idx, { stone_price: parseFloat(e.target.value) || 0 })}
                                      style={{ ...inputStyle, width: 70, padding: "4px 6px", fontSize: "10px", opacity: variant.use_dynamic_pricing ? 1 : 0.4 }}
                                    />
                                  </td>
                                  <td style={{ padding: "8px" }}>
                                    <input
                                      type="number"
                                      step="0.01"
                                      disabled={!variant.use_dynamic_pricing}
                                      value={variant.making_charge ?? 0}
                                      onChange={(e) => updateVariant(idx, { making_charge: parseFloat(e.target.value) || 0 })}
                                      style={{ ...inputStyle, width: 70, padding: "4px 6px", fontSize: "10px", opacity: variant.use_dynamic_pricing ? 1 : 0.4 }}
                                    />
                                  </td>
                                  <td style={{ padding: "8px" }}>
                                    <input
                                      type="number"
                                      step="0.01"
                                      readOnly={Boolean(variant.use_dynamic_pricing)}
                                      value={variant.price ?? 0}
                                      onChange={(e) => updateVariant(idx, { price: parseFloat(e.target.value) || 0 })}
                                      style={{
                                        ...inputStyle,
                                        width: 85,
                                        padding: "4px 6px",
                                        color: variant.use_dynamic_pricing ? "#10b981" : "#c6a45f",
                                        fontWeight: 600,
                                        fontSize: "10px",
                                      }}
                                      title={variant.use_dynamic_pricing ? "Auto-calculated from live metal rate on save" : "Manual fixed price"}
                                    />
                                  </td>
                                  <td style={{ padding: "8px" }}>
                                    <input
                                      type="number"
                                      value={variant.stock ?? 10}
                                      onChange={(e) => updateVariant(idx, { stock: parseInt(e.target.value) || 0 })}
                                      style={{ ...inputStyle, width: 50, padding: "4px 6px", textAlign: "center", fontSize: "10px" }}
                                    />
                                  </td>

                                  {/* DISPLAY INHERITED METAL IMAGE — CLEAN SINGLE IMAGE PER METAL */}
                                  <td style={{ padding: "8px", textAlign: "center" }}>
                                    {varImg ? (
                                      <img
                                        src={varImg}
                                        alt=""
                                        style={{
                                          width: 26,
                                          height: 26,
                                          objectFit: "cover",
                                          border: "1px solid rgba(198, 164, 95, 0.4)",
                                          borderRadius: "2px",
                                          display: "inline-block",
                                        }}
                                      />
                                    ) : (
                                      <span style={{ fontSize: "10px", color: "#666" }}>—</span>
                                    )}
                                  </td>

                                  <td style={{ padding: "8px", textAlign: "right" }}>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updated = (formData.variants || []).filter((_, i) => i !== idx);
                                        setFormData({ ...formData, variants: updated });
                                      }}
                                      style={{ padding: "3px", backgroundColor: "transparent", border: "none", color: "#f43f5e", cursor: "pointer" }}
                                    >
                                      <X style={{ width: 14, height: 14 }} />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 5: MEDIA */}
              {activeTab === "media" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div style={{ padding: "8px 12px", backgroundColor: "rgba(198, 164, 95, 0.08)", border: "1px solid rgba(198, 164, 95, 0.2)", color: "#d8c08a", fontSize: "10px", letterSpacing: "0.8px", textTransform: "uppercase" }}>
                    This is the only place for media upload.
                  </div>

                  <div style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.1)", paddingBottom: "6px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <h3 style={{ fontSize: "11px", fontWeight: 600, color: "#ffffff", textTransform: "uppercase", letterSpacing: "1px", margin: 0 }}>
                      Product Images
                    </h3>
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      style={{ padding: "6px 12px", backgroundColor: "#c6a45f", color: "#000000", border: "none", fontSize: "10px", fontWeight: 700, textTransform: "uppercase", cursor: "pointer" }}
                    >
                      {uploadingImages ? "Uploading..." : "+ Upload Product Images"}
                    </button>
                  </div>

                  <input
                    ref={imageInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => e.target.files && handleImageUpload(e.target.files)}
                  />

                  {(formData.images || []).length === 0 ? (
                    <div
                      onClick={() => imageInputRef.current?.click()}
                      style={{ padding: "40px 20px", border: "2px dashed rgba(255, 255, 255, 0.15)", backgroundColor: "rgba(0, 0, 0, 0.4)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", gap: "8px" }}
                    >
                      <ImageIcon style={{ width: 32, height: 32, color: "#c6a45f" }} />
                      <p style={{ fontSize: "12px", color: "#ffffff", fontWeight: 600, margin: 0 }}>Click to upload Product Images</p>
                      <p style={{ fontSize: "10px", color: "#888888", margin: 0 }}>PNG, JPG, WEBP</p>
                    </div>
                  ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "12px" }}>
                      {(formData.images || []).map((img, idx) => (
                        <div key={idx} style={{ position: "relative", border: img.isPrimary ? "2px solid #c6a45f" : "1px solid rgba(255, 255, 255, 0.15)", backgroundColor: "#000000", padding: "6px" }}>
                          <img src={resolveMediaUrl(img.url)} alt="" style={{ width: "100%", height: 120, objectFit: "cover" }} />
                          <button
                            type="button"
                            onClick={() => {
                              const updated = (formData.images || []).filter((_, i) => i !== idx);
                              setFormData({ ...formData, images: updated });
                            }}
                            style={{ position: "absolute", top: 10, right: 10, padding: "3px", backgroundColor: "rgba(0, 0, 0, 0.8)", border: "none", color: "#f43f5e", cursor: "pointer" }}
                          >
                            <X style={{ width: 12, height: 12 }} />
                          </button>
                          <div style={{ marginTop: "6px", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "10px" }}>
                            <label style={{ display: "flex", alignItems: "center", gap: "4px", color: img.isPrimary ? "#c6a45f" : "#cccccc", fontWeight: img.isPrimary ? 700 : 400, cursor: "pointer" }}>
                              <input
                                type="radio"
                                name="primary_image"
                                checked={img.isPrimary ?? false}
                                onChange={() => {
                                  const updated = (formData.images || []).map((im, i) => ({
                                    ...im,
                                    isPrimary: i === idx,
                                  }));
                                  setFormData({ ...formData, images: updated });
                                }}
                              />
                              <span>Mark Primary Image</span>
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Product Video */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px", paddingTop: "14px", borderTop: "1px solid rgba(255, 255, 255, 0.1)" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <h3 style={{ fontSize: "11px", fontWeight: 600, color: "#ffffff", textTransform: "uppercase", letterSpacing: "1px", margin: 0 }}>
                        Product Video
                      </h3>
                      <button
                        type="button"
                        onClick={() => videoInputRef.current?.click()}
                        style={{ padding: "6px 12px", backgroundColor: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(255, 255, 255, 0.15)", color: "#ffffff", fontSize: "10px", cursor: "pointer" }}
                      >
                        {uploadingVideo ? "Uploading..." : "+ Upload Product Video"}
                      </button>
                    </div>

                    <input
                      ref={videoInputRef}
                      type="file"
                      accept="video/*"
                      style={{ display: "none" }}
                      onChange={(e) => e.target.files && handleVideoUpload(e.target.files)}
                    />

                    {formData.video_url ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px", border: "1px solid rgba(255, 255, 255, 0.15)", backgroundColor: "#000000", padding: "10px" }}>
                        <div style={{ width: "100%", height: "240px", backgroundColor: "#050505", position: "relative", overflow: "hidden" }}>
                          <GamaVideoPlayer
                            src={resolveMediaUrl(formData.video_url)}
                            poster={getVideoPosterUrl(formData.video_url, { width: 480 }) || undefined}
                            autoPlay={false}
                            muted={true}
                            loop={true}
                            showBadge={true}
                            badgeText="Preview"
                            showCustomControls={true}
                            lazy={false}
                            style={{ width: "100%", height: "100%" }}
                          />
                        </div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <span style={{ fontSize: "10px", color: "#888888", fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "80%" }}>
                            {formData.video_url}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setVideoExplicitlyRemoved(true);
                              setFormData((prev) => ({ ...prev, video_url: "" }));
                            }}
                            style={{ padding: "4px 8px", backgroundColor: "rgba(244, 63, 94, 0.2)", border: "1px solid rgba(244, 63, 94, 0.4)", color: "#f43f5e", fontSize: "10px", cursor: "pointer" }}
                          >
                            Remove Video
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => videoInputRef.current?.click()}
                        style={{ padding: "28px 16px", border: "1px dashed rgba(255, 255, 255, 0.15)", backgroundColor: "rgba(0, 0, 0, 0.3)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", gap: "6px" }}
                      >
                        <Film style={{ width: 24, height: 24, color: "#666666" }} />
                        <p style={{ fontSize: "11px", color: "#aaaaaa", margin: 0 }}>Click to upload Product Video file</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 6: ADVANCED */}
              {activeTab === "extra" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "14px" }}>
                    <div style={fieldGroupStyle}>
                      <label style={labelStyle}>Internal Reference</label>
                      <input
                        type="text"
                        value={formData.internal_reference || ""}
                        onChange={(e) => setFormData({ ...formData, internal_reference: e.target.value })}
                        placeholder="Internal Reference"
                        style={inputStyle}
                      />
                    </div>

                    <div style={fieldGroupStyle}>
                      <label style={labelStyle}>Product Code</label>
                      <input
                        type="text"
                        value={formData.product_code || ""}
                        onChange={(e) => setFormData({ ...formData, product_code: e.target.value })}
                        placeholder="Product Code"
                        style={inputStyle}
                      />
                    </div>

                    <div style={fieldGroupStyle}>
                      <label style={labelStyle}>Delivery Type</label>
                      <input
                        type="text"
                        value={formData.delivery_type || "Standard Secure Shipping"}
                        onChange={(e) => setFormData({ ...formData, delivery_type: e.target.value })}
                        placeholder="Delivery Type"
                        style={inputStyle}
                      />
                    </div>

                    <div style={fieldGroupStyle}>
                      <label style={labelStyle}>Estimated Delivery Time</label>
                      <input
                        type="text"
                        value={
                          !formData.estimated_delivery_time || String(formData.estimated_delivery_time).includes("3-5")
                            ? "14-15 Days"
                            : formData.estimated_delivery_time
                        }
                        onChange={(e) => setFormData({ ...formData, estimated_delivery_time: e.target.value })}
                        placeholder="14-15 Days"
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "14px" }}>
                    <div style={fieldGroupStyle}>
                      <label style={labelStyle}>Tax Percentage (%)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.tax_percentage ?? 0}
                        onChange={(e) => setFormData({ ...formData, tax_percentage: parseFloat(e.target.value) || 0 })}
                        placeholder="Tax Percentage"
                        style={inputStyle}
                      />
                    </div>

                    <div style={fieldGroupStyle}>
                      <label style={labelStyle}>Shipping Weight (kg)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.shipping_weight ?? ""}
                        onChange={(e) => setFormData({ ...formData, shipping_weight: e.target.value ? parseFloat(e.target.value) : null })}
                        placeholder="Shipping Weight"
                        style={inputStyle}
                      />
                    </div>

                    <div style={fieldGroupStyle}>
                      <label style={labelStyle}>Made to Order</label>
                      <LuxurySelect
                        value={formData.made_to_order || "no"}
                        onChange={(val) => setFormData({ ...formData, made_to_order: val })}
                        size="sm"
                        options={[
                          { value: "no", label: "No" },
                          { value: "yes", label: "Yes" },
                        ]}
                      />
                    </div>
                  </div>

                  {/* Related Products Multiselect */}
                  <div style={fieldGroupStyle}>
                    <label style={labelStyle}>Related Products</label>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", maxHeight: 120, overflowY: "auto", padding: "8px", backgroundColor: "#000000", border: "1px solid rgba(255, 255, 255, 0.15)" }}>
                      {products
                        .filter((p) => p.id !== editingProduct?.id)
                        .map((p) => {
                          const isSelected = (formData.related_products || []).includes(p.id);
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => toggleArrayItem(p.id, formData.related_products, (items) => setFormData({ ...formData, related_products: items }))}
                              style={{
                                padding: "4px 8px",
                                fontSize: "10px",
                                border: isSelected ? "1px solid #c6a45f" : "1px solid rgba(255, 255, 255, 0.15)",
                                backgroundColor: isSelected ? "#c6a45f" : "rgba(255, 255, 255, 0.05)",
                                color: isSelected ? "#000000" : "#cccccc",
                                fontWeight: isSelected ? 600 : 400,
                                cursor: "pointer",
                              }}
                            >
                              {p.name}
                            </button>
                          );
                        })}
                      {products.length === 0 && <span style={{ fontSize: "10px", color: "#666666" }}>No other products available</span>}
                    </div>
                  </div>

                  {/* SEO Section */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "14px", paddingTop: "10px", borderTop: "1px solid rgba(255, 255, 255, 0.1)" }}>
                    <h3 style={{ fontSize: "11px", fontWeight: 600, color: "#c6a45f", textTransform: "uppercase", letterSpacing: "1px", margin: 0, display: "flex", alignItems: "center", gap: "6px" }}>
                      <Globe style={{ width: 14, height: 14 }} />
                      SEO Section
                    </h3>

                    <div style={fieldGroupStyle}>
                      <label style={labelStyle}>SEO Title</label>
                      <input
                        type="text"
                        value={formData.seo_title || ""}
                        onChange={(e) => setFormData({ ...formData, seo_title: e.target.value })}
                        placeholder="SEO Title"
                        style={inputStyle}
                      />
                    </div>

                    <div style={fieldGroupStyle}>
                      <label style={labelStyle}>SEO Description</label>
                      <textarea
                        rows={2}
                        value={formData.seo_description || ""}
                        onChange={(e) => setFormData({ ...formData, seo_description: e.target.value })}
                        placeholder="SEO Description"
                        style={{ ...inputStyle, resize: "vertical" }}
                      />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "14px" }}>
                      <div style={fieldGroupStyle}>
                        <label style={labelStyle}>SEO Keywords</label>
                        <input
                          type="text"
                          value={formData.seo_keywords || ""}
                          onChange={(e) => setFormData({ ...formData, seo_keywords: e.target.value })}
                          placeholder="SEO Keywords"
                          style={inputStyle}
                        />
                      </div>

                      <div style={fieldGroupStyle}>
                        <label style={labelStyle}>Canonical URL</label>
                        <input
                          type="text"
                          value={formData.canonical_url || ""}
                          onChange={(e) => setFormData({ ...formData, canonical_url: e.target.value })}
                          placeholder="Canonical URL"
                          style={inputStyle}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Footer Controls with Back, Next & Publish/Save */}
              {(() => {
                const MODAL_TABS_LIST: { id: ModalTab; label: string }[] = [
                  { id: "basic", label: "Basic Details" },
                  { id: "specs", label: "Specifications" },
                  { id: "diamonds", label: "Diamond & 4Cs" },
                  { id: "variants", label: "Variant Matrix" },
                  { id: "media", label: "Media Showcase" },
                  { id: "extra", label: "Delivery & SEO" },
                ];
                const currentIdx = MODAL_TABS_LIST.findIndex((t) => t.id === activeTab);
                const prevTab = currentIdx > 0 ? MODAL_TABS_LIST[currentIdx - 1] : null;
                const nextTab = currentIdx < MODAL_TABS_LIST.length - 1 ? MODAL_TABS_LIST[currentIdx + 1] : null;
                const isLastTab = !nextTab;

                return (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", backgroundColor: "#050505", borderTop: "1px solid rgba(255, 255, 255, 0.1)", margin: "0 -20px -20px -20px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <button
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        style={{ padding: "8px 16px", backgroundColor: "transparent", border: "1px solid rgba(255, 255, 255, 0.15)", color: "#cccccc", fontSize: "11px", cursor: "pointer" }}
                      >
                        Cancel
                      </button>

                      {prevTab && (
                        <button
                          type="button"
                          onClick={() => setActiveTab(prevTab.id)}
                          style={{ padding: "8px 14px", backgroundColor: "rgba(255, 255, 255, 0.06)", border: "1px solid rgba(255, 255, 255, 0.18)", color: "#ffffff", fontSize: "11px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
                        >
                          <ChevronLeft style={{ width: 13, height: 13 }} />
                          <span>Back: {prevTab.label}</span>
                        </button>
                      )}
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                      {!isLastTab && nextTab && (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => executeSave(nextTab.id)}
                          style={{ padding: "8px 18px", backgroundColor: "#3a3020", color: "#e8c988", border: "1px solid #b38f4d", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
                          title="Save progress and continue to next section"
                        >
                          {saving && <RefreshCw style={{ width: 13, height: 13, animation: "spin 1s linear infinite" }} />}
                          <span>Save & Next</span>
                          <ChevronRight style={{ width: 14, height: 14 }} />
                        </button>
                      )}

                      <button
                        type="submit"
                        disabled={saving}
                        style={{ padding: "8px 24px", backgroundColor: "#c6a45f", color: "#000000", border: "none", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.2px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
                        title="Save changes and close"
                      >
                        {saving && <RefreshCw style={{ width: 13, height: 13, animation: "spin 1s linear infinite" }} />}
                        <span>{editingProduct ? "Save Changes" : "Publish Product"}</span>
                      </button>
                    </div>
                  </div>
                );
              })()}
            </form>
          </div>
        </div>
      )}

      {/* Bulk Product Import Modal */}
      <BulkImportModal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        onSuccess={() => {
          loadData();
        }}
      />
    </div>
  );
}
