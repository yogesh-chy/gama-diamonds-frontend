"use client";

import { useState, useRef } from "react";
import {
  X,
  UploadCloud,
  FileSpreadsheet,
  FileArchive,
  Download,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Loader2,
  FileCheck,
  RefreshCw,
  Gem,
} from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "@/lib/api/admin";

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface ImportReport {
  success: boolean;
  created: number;
  updated: number;
  variants_created: number;
  images_uploaded: number;
  errors: string[];
  warnings: string[];
}

const CLIENT_TEMPLATE_CSV = `New Reference No,Title,Category,Subcategory,Show on Homepage,Description,Shape,Style,Band Fit,Band Width,Ring Profile,Ring Finish,Earring Type,Closure Type,Necklace Style,Chain Type,Clasp Type,Chain Length,Bracelet Type,Bangle Type,Bangle Size,Estimated Delivery Time,Metal,Diamond Type,Carat,Color,Clarity,Cut,Polish,Symmetry,Fluor,Lab,Report,DIA QTY,DIA WT.,Use Dynamic Pricing,NATURAL DIAMOND ONLY,LAB DIAMOND ONLY,9K GM,10KT GM,14K GM,18K GM,PT GM,NAT 9KT FINAL $,NAT 10K FINAL $,NAT 14K FINAL $,NAT 18K FINAL $,NAT PLAT FINAL $,LAB 9KT FINAL $,LAB 10KT FINAL $,LAB 14KT FINAL $,LAB 18KT FINAL $,LAB PLAT FINAL $,Status,Inventory Quantity,Stock Number,SEO Title,Images,Video
3SEC01,Emerald Trilogy Engagement Ring,Engagement Rings,trilogy-rings,yes,"An elegant three-stone emerald-cut diamond engagement ring crafted to order.",Emerald,Trilogy,comfort,2.2,High Set,Polished,,,,,,,,,,14-15 Days,yellow-gold,"Natural, Lab Grown",0.25ct (4.5mm x 3mm),F+,VS-SI,Excellent,Excellent,Excellent,None,GIA,GIA-3SEC01,2,0.26,no,180.00,95.00,2.5,2.7,3.0,3.3,4.4,360.00,390.00,480.00,610.00,650.00,275.00,305.00,395.00,525.00,565.00,active,10,SM220021-C020,Emerald Trilogy Engagement Ring,IMG_0041.jpg,VID_001.mp4
3SEC01,,Engagement Rings,trilogy-rings,yes,,Emerald,Trilogy,comfort,2.2,High Set,Polished,,,,,,,,,,14-15 Days,yellow-gold,"Natural, Lab Grown",1.00ct (6.5mm x 5mm),F+,VS-SI,Excellent,Excellent,Excellent,None,GIA,GIA-3SEC01,2,0.26,no,180.00,95.00,2.8,3.0,3.3,3.6,4.8,395.00,425.00,520.00,660.00,710.00,310.00,340.00,435.00,575.00,625.00,active,10,SM220021-C021,,,
BR-MAT-01,Diamond Tennis Bracelet,Bracelets,tennis-bracelets,no,"Fluid four-claw diamond tennis bracelet with secure box clasp.",Round,Tennis,,2.5,,,,,,,Box Clasp,7",tennis,,,14-15 Days,white-gold,"Natural, Lab Grown",3.00ct,F,VS1,Excellent,Excellent,Excellent,None,IGI,IGI-BR01,48,3.00,no,1200.00,580.00,6.5,7.0,7.8,8.5,11.2,1750.00,1820.00,1980.00,2240.00,2450.00,1130.00,1200.00,1360.00,1620.00,1830.00,active,8,BR-1001,Diamond Tennis Bracelet,IMG_0088.jpg,
ER-MAT-01,Oval Halo Diamond Studs,Earrings,studs,no,"Brilliant oval halo diamond stud earrings with secure post-and-scroll closure.",Oval,Halo,,,,,studs,Push Back,,,,,,,,14-15 Days,rose-gold,"Natural, Lab Grown",1.00ct,E,VS1,Excellent,Excellent,Excellent,None,GIA,GIA-ER01,24,0.40,no,650.00,290.00,1.8,2.0,2.2,2.5,3.2,890.00,930.00,1020.00,1150.00,1280.00,530.00,570.00,660.00,790.00,920.00,active,12,ER-1001,Oval Halo Diamond Studs,,
NK-MAT-01,Pear Solitaire Diamond Pendant,Necklaces,solitaire-pendants,yes,"Delicate pear-cut solitaire diamond pendant suspended from a fine cable chain.",Pear,Solitaire,,,,,,,pendant,Cable Chain,Lobster,18",,,,14-15 Days,yellow-gold,"Natural, Lab Grown",0.75ct,F+,VS1,Excellent,Excellent,Excellent,None,GIA,GIA-NK01,1,0.75,no,720.00,320.00,2.1,2.3,2.6,2.9,3.8,960.00,1010.00,1110.00,1260.00,1390.00,560.00,610.00,710.00,860.00,990.00,active,10,NK-1001,Pear Solitaire Diamond Pendant,,`;

export default function BulkImportModal({ isOpen, onClose, onSuccess }: BulkImportModalProps) {
  const [spreadsheetFile, setSpreadsheetFile] = useState<File | null>(null);
  const [mediaZipFile, setMediaZipFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);
  const [report, setReport] = useState<ImportReport | null>(null);

  const sheetInputRef = useRef<HTMLInputElement>(null);
  const zipInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const handleDownloadTemplate = async (format: "xlsx" | "csv") => {
    try {
      setIsDownloadingTemplate(true);
      try {
        const data = await adminApi.downloadTemplate(format);
        const blob = new Blob([data], {
          type: format === "xlsx"
            ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            : "text/csv; charset=utf-8-sig",
        });
        downloadBlob(blob, `gama_diamonds_bulk_template.${format}`);
        toast.success(`Template downloaded as .${format}`);
      } catch (backendErr: any) {
        const blob = new Blob(["\uFEFF" + CLIENT_TEMPLATE_CSV], { type: "text/csv; charset=utf-8-sig" });
        downloadBlob(blob, "gama_diamonds_bulk_template.csv");
        toast.success("Downloaded official catalog template (.csv)");
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to download template");
    } finally {
      setIsDownloadingTemplate(false);
    }
  };

  const handleStartImport = async () => {
    if (!spreadsheetFile) {
      toast.error("Please select a spreadsheet file (.xlsx or .csv)");
      return;
    }

    try {
      setIsUploading(true);
      setReport(null);

      const res = await adminApi.bulkImportProducts(spreadsheetFile, mediaZipFile);
      const data = res.data;
      setReport(data);

      if (data.success) {
        toast.success(`Successfully imported ${data.created + data.updated} products`);
        onSuccess();
      } else {
        toast.error("Import completed with issues");
      }
    } catch (err: any) {
      const errorMsg = err?.response?.data?.error || err?.message || "Bulk import failed";
      toast.error(errorMsg);
      setReport({
        success: false,
        created: 0,
        updated: 0,
        variants_created: 0,
        images_uploaded: 0,
        errors: [errorMsg],
        warnings: [],
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = () => {
    setSpreadsheetFile(null);
    setMediaZipFile(null);
    setReport(null);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        backgroundColor: "rgba(0, 0, 0, 0.85)",
        backdropFilter: "blur(8px)",
      }}
    >
      <div
        style={{
          backgroundColor: "#0f0f0f",
          border: "1px solid rgba(198, 164, 95, 0.35)",
          width: "100%",
          maxWidth: "580px",
          display: "flex",
          flexDirection: "column",
          borderRadius: "6px",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.9)",
          overflow: "hidden",
        }}
      >
        {/* Modal Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "12px 20px",
            backgroundColor: "#050505",
            borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "4px",
                backgroundColor: "rgba(198, 164, 95, 0.12)",
                border: "1px solid rgba(198, 164, 95, 0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#c6a45f",
              }}
            >
              <UploadCloud style={{ width: 16, height: 16 }} />
            </div>
            <div>
              <h2
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#ffffff",
                  margin: 0,
                }}
              >
                Bulk Product Import
              </h2>
              <p style={{ fontSize: "11px", color: "#c6a45f", margin: "2px 0 0", letterSpacing: "0.4px" }}>
                Catalog Import & Two-Way Upsert
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: "#a0a0a0",
              cursor: "pointer",
              padding: "4px",
              display: "flex",
              alignItems: "center",
            }}
          >
            <X style={{ width: 18, height: 18 }} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
          {!report ? (
            <>
              {/* Template Action Bar */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 14px",
                  backgroundColor: "#0a0a0a",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  borderRadius: "4px",
                }}
              >
                <span style={{ fontSize: "12px", color: "#c6a45f", fontWeight: 500 }}>
                  Catalog Template:
                </span>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    onClick={() => handleDownloadTemplate("xlsx")}
                    disabled={isDownloadingTemplate}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      padding: "5px 12px",
                      fontSize: "11px",
                      fontWeight: 600,
                      backgroundColor: "rgba(198, 164, 95, 0.12)",
                      color: "#c6a45f",
                      border: "1px solid rgba(198, 164, 95, 0.35)",
                      borderRadius: "3px",
                      cursor: "pointer",
                    }}
                  >
                    <Download style={{ width: 12, height: 12 }} />
                    <span>.XLSX</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadTemplate("csv")}
                    disabled={isDownloadingTemplate}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      padding: "5px 12px",
                      fontSize: "11px",
                      fontWeight: 500,
                      backgroundColor: "transparent",
                      color: "#a0a0a0",
                      border: "1px solid rgba(255, 255, 255, 0.15)",
                      borderRadius: "3px",
                      cursor: "pointer",
                    }}
                  >
                    <span>.CSV</span>
                  </button>
                </div>
              </div>

              {/* Dropzone 1: Spreadsheet */}
              <div>
                <input
                  ref={sheetInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setSpreadsheetFile(e.target.files[0]);
                    }
                  }}
                />
                <div
                  onClick={() => sheetInputRef.current?.click()}
                  style={{
                    border: spreadsheetFile
                      ? "1px solid #c6a45f"
                      : "1px dashed rgba(255, 255, 255, 0.18)",
                    borderRadius: "4px",
                    padding: "16px",
                    backgroundColor: spreadsheetFile ? "rgba(198, 164, 95, 0.05)" : "#0c0c0c",
                    textAlign: "center",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  <FileSpreadsheet
                    style={{
                      width: 24,
                      height: 24,
                      margin: "0 auto 6px",
                      color: spreadsheetFile ? "#c6a45f" : "#666666",
                    }}
                  />
                  {spreadsheetFile ? (
                    <div>
                      <p style={{ margin: 0, fontSize: "13px", fontWeight: 600, color: "#ffffff" }}>
                        {spreadsheetFile.name}
                      </p>
                      <p style={{ margin: "2px 0 0", fontSize: "11px", color: "#c6a45f" }}>
                        {(spreadsheetFile.size / 1024).toFixed(1)} KB — Click to change
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p style={{ margin: 0, fontSize: "12px", color: "#cccccc" }}>
                        Select Spreadsheet (.xlsx / .csv)
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Dropzone 2: Media ZIP */}
              <div>
                <input
                  ref={zipInputRef}
                  type="file"
                  accept=".zip"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setMediaZipFile(e.target.files[0]);
                    }
                  }}
                />
                <div
                  onClick={() => zipInputRef.current?.click()}
                  style={{
                    border: mediaZipFile
                      ? "1px solid #10b981"
                      : "1px dashed rgba(255, 255, 255, 0.12)",
                    borderRadius: "4px",
                    padding: "16px",
                    backgroundColor: mediaZipFile ? "rgba(16, 185, 129, 0.05)" : "#0c0c0c",
                    textAlign: "center",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  <FileArchive
                    style={{
                      width: 24,
                      height: 24,
                      margin: "0 auto 6px",
                      color: mediaZipFile ? "#10b981" : "#555555",
                    }}
                  />
                  {mediaZipFile ? (
                    <div>
                      <p style={{ margin: 0, fontSize: "13px", fontWeight: 600, color: "#ffffff" }}>
                        {mediaZipFile.name}
                      </p>
                      <p style={{ margin: "2px 0 0", fontSize: "11px", color: "#10b981" }}>
                        {(mediaZipFile.size / (1024 * 1024)).toFixed(2)} MB — Click to change
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p style={{ margin: 0, fontSize: "12px", color: "#cccccc" }}>
                        Upload Images &amp; Videos Archive (.zip) <span style={{ color: "#777777" }}>— Auto-uploads to Cloudinary</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            /* Results View */
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div
                style={{
                  padding: "12px 16px",
                  borderRadius: "4px",
                  backgroundColor: report.success ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)",
                  border: `1px solid ${report.success ? "rgba(16, 185, 129, 0.3)" : "rgba(239, 68, 68, 0.3)"}`,
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                {report.success ? (
                  <CheckCircle2 style={{ width: 18, height: 18, color: "#10b981", flexShrink: 0 }} />
                ) : (
                  <AlertCircle style={{ width: 18, height: 18, color: "#ef4444", flexShrink: 0 }} />
                )}
                <div>
                  <h4 style={{ margin: 0, fontSize: "13px", fontWeight: 600, color: "#ffffff" }}>
                    {report.success ? "Import Completed" : "Import Errors"}
                  </h4>
                  <p style={{ margin: "2px 0 0", fontSize: "11px", color: "#cccccc" }}>
                    {report.created} Created • {report.updated} Updated • {report.variants_created} Variants • {report.images_uploaded} Images
                  </p>
                </div>
              </div>

              {/* Metric Counters */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
                <div style={{ padding: "10px", backgroundColor: "#050505", border: "1px solid rgba(255, 255, 255, 0.08)", borderRadius: "4px", textAlign: "center" }}>
                  <div style={{ fontSize: "18px", fontWeight: 700, color: "#ffffff" }}>{report.created}</div>
                  <div style={{ fontSize: "10px", color: "#888888", textTransform: "uppercase" }}>Created</div>
                </div>
                <div style={{ padding: "10px", backgroundColor: "#050505", border: "1px solid rgba(255, 255, 255, 0.08)", borderRadius: "4px", textAlign: "center" }}>
                  <div style={{ fontSize: "18px", fontWeight: 700, color: "#c6a45f" }}>{report.updated}</div>
                  <div style={{ fontSize: "10px", color: "#888888", textTransform: "uppercase" }}>Updated</div>
                </div>
                <div style={{ padding: "10px", backgroundColor: "#050505", border: "1px solid rgba(255, 255, 255, 0.08)", borderRadius: "4px", textAlign: "center" }}>
                  <div style={{ fontSize: "18px", fontWeight: 700, color: "#ffffff" }}>{report.variants_created}</div>
                  <div style={{ fontSize: "10px", color: "#888888", textTransform: "uppercase" }}>Variants</div>
                </div>
                <div style={{ padding: "10px", backgroundColor: "#050505", border: "1px solid rgba(255, 255, 255, 0.08)", borderRadius: "4px", textAlign: "center" }}>
                  <div style={{ fontSize: "18px", fontWeight: 700, color: "#10b981" }}>{report.images_uploaded}</div>
                  <div style={{ fontSize: "10px", color: "#888888", textTransform: "uppercase" }}>Images</div>
                </div>
              </div>

              {/* Errors / Warnings list */}
              {report.errors.length > 0 && (
                <div style={{ padding: "10px", backgroundColor: "rgba(239, 68, 68, 0.08)", border: "1px solid rgba(239, 68, 68, 0.2)", borderRadius: "4px", maxHeight: "100px", overflowY: "auto" }}>
                  <p style={{ margin: "0 0 4px", fontSize: "11px", fontWeight: 600, color: "#ef4444" }}>Errors:</p>
                  <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "11px", color: "#fca5a5" }}>
                    {report.errors.map((e, idx) => (
                      <li key={idx}>{e}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: report ? "space-between" : "flex-end",
            gap: "10px",
            padding: "12px 20px",
            backgroundColor: "#050505",
            borderTop: "1px solid rgba(255, 255, 255, 0.1)",
          }}
        >
          {report ? (
            <>
              <button
                type="button"
                onClick={handleReset}
                style={{
                  padding: "8px 14px",
                  backgroundColor: "transparent",
                  color: "#a0a0a0",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  fontSize: "11px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  borderRadius: "3px",
                }}
              >
                <RefreshCw style={{ width: 12, height: 12 }} />
                <span>Upload Another</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: "8px 24px",
                  backgroundColor: "#c6a45f",
                  color: "#000000",
                  border: "none",
                  fontSize: "11px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "1.2px",
                  cursor: "pointer",
                  borderRadius: "3px",
                }}
              >
                Done
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                disabled={isUploading}
                style={{
                  padding: "8px 18px",
                  backgroundColor: "transparent",
                  color: "#a0a0a0",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  fontSize: "11px",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  cursor: "pointer",
                  borderRadius: "3px",
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStartImport}
                disabled={isUploading || !spreadsheetFile}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "8px 22px",
                  backgroundColor: isUploading || !spreadsheetFile ? "#3a3324" : "#c6a45f",
                  color: isUploading || !spreadsheetFile ? "#888888" : "#000000",
                  border: "none",
                  fontSize: "11px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "1.2px",
                  cursor: isUploading || !spreadsheetFile ? "not-allowed" : "pointer",
                  borderRadius: "3px",
                  transition: "all 0.2s ease",
                }}
              >
                {isUploading ? (
                  <>
                    <Loader2 style={{ width: 14, height: 14, animation: "spin 1s linear infinite" }} />
                    <span>Importing...</span>
                  </>
                ) : (
                  <>
                    <UploadCloud style={{ width: 14, height: 14 }} />
                    <span>Start Import</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
