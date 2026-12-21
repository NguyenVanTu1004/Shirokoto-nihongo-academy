/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  FileText,
  FileSpreadsheet,
  File,
  Search,
  Plus,
  Trash2,
  Download,
  Upload,
  BookOpen,
  Sparkles,
  X,
  Eye,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Link2,
  Layers,
  List,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { SystemUser, Vocabulary } from "../types";

export interface ServerMaterialItem {
  id: string;
  title: string;
  type: "pdf" | "excel" | "word" | "audio" | "image" | "other";
  fileSize: string;
  fileName: string;
  storedFileName?: string;
  externalUrl?: string;
  inlineUrl?: string | null;
  downloadUrl?: string | null;
  previewUrl?: string | null;
  description: string;
  jlptLevel: "ALL" | "N1" | "N2" | "N3" | "N4" | "N5";
  category: string;
  uploadedBy: string;
  uploadedAt: string;
  downloadCount: number;
  source?: "local" | "external";
}

interface StudyMaterialsProps {
  currentUser: SystemUser | null;
  globalLevel?: "N5" | "N4" | "N3" | "N2" | "N1";
  syncLocalToMySQL?: () => Promise<void>;
  isSyncingDb?: boolean;
  onExtractedVocabs?: (vocabs: Vocabulary[]) => void;
}

export function StudyMaterials({
  currentUser,
  globalLevel,
  syncLocalToMySQL,
  isSyncingDb,
  onExtractedVocabs,
}: StudyMaterialsProps) {
  const [materials, setMaterials] = useState<ServerMaterialItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLevel, setSelectedLevel] = useState<"ALL" | "N1" | "N2" | "N3" | "N4" | "N5">(
    globalLevel || "ALL"
  );
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const listTopRef = useRef<HTMLDivElement>(null);

  // Upload modal state
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadMode, setUploadMode] = useState<"file" | "link">("file");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [jlptLevel, setJlptLevel] = useState<"ALL" | "N5" | "N4" | "N3" | "N2" | "N1">(globalLevel || "N5");
  const [category, setCategory] = useState("Giáo trình chuẩn");
  const [externalUrl, setExternalUrl] = useState("");
  const [uploadFile, setUploadFile] = useState<{ name: string; base64: string; size: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Inline Viewer modal state
  const [viewingMaterial, setViewingMaterial] = useState<ServerMaterialItem | null>(null);
  const [viewerLoading, setViewerLoading] = useState(false);
  const [viewerPreview, setViewerPreview] = useState<any>(null);
  const [viewerZoom, setViewerZoom] = useState(100);
  const [tableSearch, setTableSearch] = useState("");

  // Extraction & status state
  const [extractingId, setExtractingId] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToast({ text, type });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Close open modals cleanly on Escape key
  useEffect(() => {
    if (!viewingMaterial && !showUploadModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showUploadModal) setShowUploadModal(false);
        else if (viewingMaterial) setViewingMaterial(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [viewingMaterial, showUploadModal]);

  // Sync with global JLPT level selector
  useEffect(() => {
    if (globalLevel) {
      setSelectedLevel(globalLevel);
      setJlptLevel(globalLevel);
    }
  }, [globalLevel]);

  const fetchMaterials = async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const res = await fetch("/api/materials");
      if (!res.ok) throw new Error("Không thể tải danh sách tài liệu từ máy chủ.");
      const json = await res.json();
      if (json.success && Array.isArray(json.materials)) {
        setMaterials(json.materials);
      } else {
        throw new Error(json.error || "Dữ liệu tài liệu trả về không hợp lệ.");
      }
    } catch (err) {
      console.error("Failed to fetch materials:", err);
      const msg = "Không thể tải danh sách tài liệu từ máy chủ.";
      setFetchError(msg);
      showToast(msg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const handleSelectUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      showToast("Tệp vượt quá giới hạn 25MB.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const b64 = typeof reader.result === "string" ? reader.result : "";
      setUploadFile({
        name: file.name,
        base64: b64,
        size: file.size < 1024 * 1024 ? `${(file.size / 1024).toFixed(1)} KB` : `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      });
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^.]+$/, ""));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast("Vui lòng nhập tiêu đề tài liệu.", "error");
      return;
    }
    if (uploadMode === "file" && !uploadFile) {
      showToast("Vui lòng chọn tệp tin để tải lên.", "error");
      return;
    }
    if (uploadMode === "link" && !externalUrl.trim()) {
      showToast("Vui lòng nhập đường dẫn liên kết tài liệu.", "error");
      return;
    }

    setIsUploading(true);
    try {
      const res = await fetch("/api/materials/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          jlptLevel,
          category,
          uploadedBy: currentUser?.displayName || "Học viên ShiroKoto",
          fileName: uploadMode === "file" ? uploadFile?.name : undefined,
          fileBase64: uploadMode === "file" ? uploadFile?.base64 : undefined,
          externalUrl: uploadMode === "link" ? externalUrl.trim() : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Tải lên thất bại.");
      }
      setMaterials((prev) => [json.material, ...prev]);
      setShowUploadModal(false);
      setTitle("");
      setDescription("");
      setExternalUrl("");
      setUploadFile(null);
      showToast("Đã tải tài liệu lên máy chủ thành công!");
    } catch (err: any) {
      showToast(err?.message || "Lỗi khi tải tệp lên.", "error");
    } finally {
      setIsUploading(false);
    }
  };

  const handleOpenInlineViewer = async (mat: ServerMaterialItem) => {
    if (mat.source === "external" && mat.externalUrl) {
      window.open(mat.externalUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setViewingMaterial(mat);
    setViewerZoom(100);
    setTableSearch("");
    setViewerPreview(null);

    if (mat.type === "pdf" || mat.type === "image" || mat.type === "audio") {
      setViewerLoading(false);
      return;
    }

    if (mat.previewUrl) {
      setViewerLoading(true);
      try {
        const res = await fetch(mat.previewUrl);
        const json = await res.json();
        setViewerPreview(json);
      } catch {
        setViewerPreview({ previewType: "error" });
      } finally {
        setViewerLoading(false);
      }
    }
  };

  const handleExtractVocab = async (mat: ServerMaterialItem) => {
    if (mat.source === "external") {
      showToast("Hãy tải tệp từ liên kết ngoài về rồi nạp bằng trình Nhập nhanh Excel/CSV.", "error");
      return;
    }
    setExtractingId(mat.id);
    try {
      const res = await fetch(`/api/materials/${mat.id}/extract-vocab`, { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Không thể trích xuất từ vựng.");
      }
      const list = Array.isArray(json.vocabularies) ? json.vocabularies : [];
      if (list.length === 0) {
        showToast("Không phát hiện dòng từ vựng có cấu trúc trong tệp này.", "error");
      } else {
        onExtractedVocabs?.(list);
        showToast(`Đã trích xuất ${list.length} từ vựng sang Flashcard (không tốn AI)!`);
      }
    } catch (err: any) {
      showToast(err?.message || "Lỗi trích xuất từ vựng.", "error");
    } finally {
      setExtractingId(null);
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    if (!confirm("Bạn có chắc muốn xóa tài liệu này khỏi máy chủ?")) return;
    try {
      const res = await fetch(`/api/materials/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        setMaterials((prev) => prev.filter((m) => m.id !== id));
        if (viewingMaterial?.id === id) setViewingMaterial(null);
        showToast("Đã xóa tài liệu.");
      }
    } catch {
      showToast("Lỗi khi xóa tài liệu.", "error");
    }
  };

  const categories = ["ALL", ...Array.from(new Set(materials.map((m) => m.category)))];

  const filteredMaterials = materials.filter((m) => {
    const matchLevel = selectedLevel === "ALL" || m.jlptLevel === selectedLevel || m.jlptLevel === "ALL";
    const matchCat = selectedCategory === "ALL" || m.category === selectedCategory;
    const q = searchTerm.trim().toLowerCase();
    const matchSearch =
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.fileName.toLowerCase().includes(q);
    return matchLevel && matchCat && matchSearch;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedLevel, selectedCategory, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredMaterials.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredMaterials.length);
  const paginatedMaterials = filteredMaterials.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    const next = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(next);
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const getVisiblePageNumbers = (): (number | "ellipsis")[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | "ellipsis")[] = [1];
    if (safePage > 3) pages.push("ellipsis");
    const from = Math.max(2, safePage - 1);
    const to = Math.min(totalPages - 1, safePage + 1);
    for (let p = from; p <= to; p++) pages.push(p);
    if (safePage < totalPages - 2) pages.push("ellipsis");
    pages.push(totalPages);
    return pages;
  };

  const getTypeBadge = (mat: ServerMaterialItem) => {
    if (mat.source === "external") {
      return {
        label: "NGUỒN NGOÀI",
        icon: <Link2 className="w-4 h-4 text-sky-700" />,
        bg: "bg-sky-50 text-sky-800 border-sky-200",
      };
    }
    switch (mat.type) {
      case "pdf":
        return {
          label: "PDF",
          icon: <FileText className="w-4 h-4 text-rose-600" />,
          bg: "bg-rose-50 text-rose-700 border-rose-200",
        };
      case "excel":
        return {
          label: "EXCEL / CSV",
          icon: <FileSpreadsheet className="w-4 h-4 text-emerald-700" />,
          bg: "bg-emerald-50 text-emerald-800 border-emerald-200",
        };
      case "word":
        return {
          label: "WORD",
          icon: <FileText className="w-4 h-4 text-indigo-700" />,
          bg: "bg-indigo-50 text-indigo-800 border-indigo-200",
        };
      default:
        return {
          label: mat.type.toUpperCase(),
          icon: <File className="w-4 h-4 text-[#362C68]" />,
          bg: "bg-[#E9E8F8] text-[#362C68] border-[#362C68]/15",
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl shadow-xl border text-xs font-extrabold flex items-center gap-2 max-w-[92vw] ${
            toast.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-rose-50 text-rose-800 border-rose-200"
          }`}
        >
          {toast.type === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Clean Oasis Header Banner (No dark bleed, no rainbow bar) */}
      <div className="bg-white/92 backdrop-blur-xl border border-[#362C68]/15 rounded-3xl p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9E8F8] text-[#362C68] text-xs font-extrabold">
              <BookOpen className="w-3.5 h-3.5" /> Kho Tài Liệu & Trình Đọc Trực Tuyến
            </div>
            <h2 className="text-2xl font-black text-[#231E46] tracking-tight">
              Thư viện Giáo trình, PDF & Bảng Từ Vựng JLPT
            </h2>
            <p className="text-sm text-[#574F7D]">
              Bấm trực tiếp vào tên tài liệu để đọc PDF / xem bảng Excel ngay trên web hoặc tải file gốc về máy.
            </p>
          </div>

          {currentUser?.role === "admin" && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowUploadModal(true)}
                className="oasis-on-dark px-5 py-2.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold shadow-md flex items-center gap-2 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Tải lên tài liệu / Gắn link
              </button>
            </div>
          )}
        </div>

        {/* Search & Level Filter Bar */}
        <div className="mt-5 pt-4 border-t border-[#362C68]/10 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#574F7D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              aria-label="Tìm tài liệu theo tên, mô tả hoặc định dạng"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm tài liệu theo tên, mô tả, định dạng..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F6F7FD] border border-[#362C68]/15 text-sm text-[#231E46] focus:outline-none focus:ring-2 focus:ring-[#362C68]/25"
            />
          </div>

          <div role="group" aria-label="Lọc theo cấp độ JLPT" className="flex flex-wrap items-center gap-1.5">
            {(["ALL", "N5", "N4", "N3", "N2", "N1"] as const).map((lv) => (
              <button
                key={lv}
                type="button"
                aria-pressed={selectedLevel === lv}
                onClick={() => setSelectedLevel(lv)}
                className={`px-3 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  selectedLevel === lv
                    ? "oasis-on-dark bg-[#362C68] text-white shadow-xs"
                    : "bg-[#F4F5FC] text-[#574F7D] hover:bg-[#E9E8F8] hover:text-[#231E46]"
                }`}
              >
                {lv === "ALL" ? "Tất cả" : lv}
              </button>
            ))}
          </div>

          <select
            aria-label="Lọc theo chuyên mục tài liệu"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-[#F6F7FD] border border-[#362C68]/15 text-xs font-bold text-[#231E46] cursor-pointer"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "ALL" ? "Mọi chuyên mục" : cat}
              </option>
            ))}
          </select>

          {/* List / Grid View Switcher (List is default for easy scanning) */}
          <div role="group" aria-label="Chế độ hiển thị tài liệu" className="flex items-center bg-[#E9E8F8] p-1 rounded-xl shrink-0 self-start lg:self-auto">
            <button
              type="button"
              aria-pressed={viewMode === "list"}
              onClick={() => setViewMode("list")}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                viewMode === "list"
                  ? "oasis-on-dark bg-[#362C68] text-white shadow-xs"
                  : "text-[#574F7D] hover:text-[#231E46]"
              }`}
              title="Hiển thị dạng danh sách gọn dễ xem"
            >
              <List className="w-3.5 h-3.5" />
              Danh sách
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "grid"}
              onClick={() => setViewMode("grid")}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                viewMode === "grid"
                  ? "oasis-on-dark bg-[#362C68] text-white shadow-xs"
                  : "text-[#574F7D] hover:text-[#231E46]"
              }`}
              title="Hiển thị dạng lưới thẻ"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Lưới
            </button>
          </div>
        </div>
      </div>

      {/* Materials List / Grid */}
      {isLoading ? (
        <div role="status" className="bg-white/90 rounded-3xl p-12 text-center border border-[#362C68]/10">
          <Loader2 className="w-8 h-8 animate-spin text-[#362C68] mx-auto mb-2" />
          <p className="text-sm font-bold text-[#574F7D]">Đang tải kho tài liệu từ máy chủ...</p>
        </div>
      ) : fetchError && materials.length === 0 ? (
        <div role="alert" className="bg-white/92 rounded-3xl p-12 text-center border border-rose-200 space-y-3">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <p className="font-bold text-[#231E46]">{fetchError}</p>
          <p className="text-xs text-[#574F7D]">Kiểm tra kết nối máy chủ hoặc thử tải lại kho tài liệu.</p>
          <button
            type="button"
            onClick={fetchMaterials}
            className="oasis-on-dark px-5 py-2.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold cursor-pointer transition"
          >
            Thử tải lại
          </button>
        </div>
      ) : filteredMaterials.length === 0 ? (
        <div role="status" className="bg-white/90 rounded-3xl p-12 text-center border border-[#362C68]/10 space-y-3">
          <Layers className="w-10 h-10 text-[#362C68]/35 mx-auto" />
          <p className="font-bold text-[#231E46]">Chưa có tài liệu khớp bộ lọc này</p>
          <p className="text-xs text-[#574F7D]">Thử chọn "Tất cả" hoặc thay đổi từ khóa tìm kiếm để xem thêm tài liệu.</p>
          {(selectedLevel !== "ALL" || selectedCategory !== "ALL" || searchTerm.trim() !== "") && (
            <button
              type="button"
              onClick={() => {
                setSelectedLevel("ALL");
                setSelectedCategory("ALL");
                setSearchTerm("");
              }}
              className="px-4 py-2 rounded-xl bg-[#E9E8F8] hover:bg-[#dcdaf5] text-[#231E46] text-xs font-extrabold cursor-pointer transition"
            >
              Đặt lại bộ lọc
            </button>
          )}
        </div>
      ) : viewMode === "list" ? (
        <div
          ref={listTopRef}
          className="scroll-mt-24 bg-white/95 backdrop-blur-md border border-[#362C68]/14 rounded-3xl shadow-sm overflow-hidden"
        >
          {/* Compact List Header Row */}
          <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-6 py-3 bg-[#F4F5FC] border-b border-[#362C68]/10 text-[11px] font-extrabold uppercase tracking-wider text-[#574F7D]">
            <div className="col-span-6">
              Tài liệu ({startIndex + 1}–{endIndex} / {filteredMaterials.length})
            </div>
            <div className="col-span-2">Cấp độ &amp; Định dạng</div>
            <div className="col-span-2">Chuyên mục</div>
            <div className="col-span-2 text-right">Thao tác</div>
          </div>

          <div className="divide-y divide-[#362C68]/10">
            {paginatedMaterials.map((mat, index) => {
              const badge = getTypeBadge(mat);
              return (
                <div
                  key={mat.id}
                  className="px-5 sm:px-6 py-4 hover:bg-[#F7F8FE] transition-colors flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-3.5"
                >
                  {/* Title + Icon + 1-line description */}
                  <div className="lg:col-span-6 flex items-start gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${badge.bg}`}
                    >
                      {badge.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-extrabold text-[#574F7D]/70 shrink-0">
                          {String(startIndex + index + 1).padStart(2, "0")}.
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenInlineViewer(mat)}
                          className="text-left group min-w-0 cursor-pointer"
                        >
                          <h3 className="text-sm sm:text-[15px] font-black text-[#231E46] group-hover:text-[#362C68] group-hover:underline truncate">
                            {mat.title}
                          </h3>
                        </button>
                      </div>
                      <p className="text-xs text-[#574F7D] line-clamp-1 mt-1">{mat.description}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-1.5 lg:hidden text-[11px]">
                        <span className={`px-2 py-0.5 rounded-md border font-extrabold ${badge.bg}`}>
                          {badge.label}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#E9E8F8] text-[#362C68] font-extrabold">
                          {mat.jlptLevel}
                        </span>
                        <span className="text-[#574F7D] font-semibold">{mat.fileSize}</span>
                        <span className="text-[#574F7D]">• {mat.category}</span>
                      </div>
                    </div>
                  </div>

                  {/* Level & Format */}
                  <div className="hidden lg:flex lg:col-span-2 flex-col items-start gap-1">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#E9E8F8] text-[#362C68] text-[11px] font-extrabold">
                        {mat.jlptLevel}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md border text-[10px] font-extrabold ${badge.bg}`}>
                        {badge.label}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#574F7D]">{mat.fileSize}</span>
                  </div>

                  {/* Category & Date */}
                  <div className="hidden lg:flex lg:col-span-2 flex-col items-start gap-0.5 min-w-0">
                    <span className="text-xs font-bold text-[#231E46] truncate max-w-full">{mat.category}</span>
                    <span className="text-[11px] text-[#574F7D]">{mat.uploadedAt}</span>
                  </div>

                  {/* Actions */}
                  <div className="lg:col-span-2 flex flex-wrap lg:justify-end items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenInlineViewer(mat)}
                      className="oasis-on-dark px-3.5 py-2 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                    >
                      {mat.source === "external" ? (
                        <>
                          <ExternalLink className="w-3.5 h-3.5" /> Mở nguồn
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" /> Xem
                        </>
                      )}
                    </button>

                    {mat.source !== "external" && mat.downloadUrl && (
                      <a
                        href={mat.downloadUrl}
                        download={mat.fileName}
                        className="p-2 rounded-xl bg-[#E9E8F8] hover:bg-[#dcdaf5] text-[#362C68] transition"
                        title="Tải file gốc về máy"
                        aria-label={`Tải file gốc ${mat.title}`}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    )}

                    {currentUser?.role === "admin" && (
                      <button
                        type="button"
                        onClick={() => handleDeleteMaterial(mat.id)}
                        className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition cursor-pointer"
                        title="Xóa tài liệu"
                        aria-label={`Xóa tài liệu ${mat.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div ref={listTopRef} className="scroll-mt-24 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {paginatedMaterials.map((mat) => {
            const badge = getTypeBadge(mat);
            return (
              <div
                key={mat.id}
                className="bg-white/94 backdrop-blur-md border border-[#362C68]/12 hover:border-[#362C68]/35 rounded-3xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-extrabold ${badge.bg}`}>
                      {badge.icon} {badge.label}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-[#E9E8F8] text-[#362C68] text-[11px] font-extrabold">
                        {mat.jlptLevel}
                      </span>
                      <span className="text-[11px] font-semibold text-[#574F7D]">{mat.fileSize}</span>
                    </div>
                  </div>

                  {/* Clickable title opens Inline Viewer directly */}
                  <button
                    type="button"
                    onClick={() => handleOpenInlineViewer(mat)}
                    className="text-left group block w-full"
                  >
                    <h3 className="text-base font-black text-[#231E46] group-hover:text-[#362C68] group-hover:underline leading-snug">
                      {mat.title}
                    </h3>
                  </button>

                  <p className="text-xs text-[#574F7D] leading-relaxed line-clamp-3">{mat.description}</p>

                  <div className="flex items-center justify-between text-[11px] text-[#574F7D] pt-1">
                    <span className="font-semibold">{mat.category}</span>
                    <span>{mat.uploadedAt}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-[#362C68]/10 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenInlineViewer(mat)}
                    className="oasis-on-dark flex-1 px-3.5 py-2 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    {mat.source === "external" ? (
                      <>
                        <ExternalLink className="w-3.5 h-3.5" /> Mở nguồn
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Xem trực tiếp
                      </>
                    )}
                  </button>

                  {mat.source !== "external" && mat.downloadUrl && (
                    <a
                      href={mat.downloadUrl}
                      download={mat.fileName}
                      className="p-2 rounded-xl bg-[#E9E8F8] hover:bg-[#dcdaf5] text-[#362C68] transition"
                      title="Tải file gốc về máy"
                      aria-label={`Tải file gốc ${mat.title}`}
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  )}

                  {currentUser?.role === "admin" && (
                    <button
                      type="button"
                      onClick={() => handleDeleteMaterial(mat.id)}
                      className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition cursor-pointer"
                      title="Xóa tài liệu"
                      aria-label={`Xóa tài liệu ${mat.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PAGINATION BAR */}
      {!isLoading && filteredMaterials.length > 0 && (
        <nav
          aria-label="Phân trang kho tài liệu"
          className="bg-white/95 border border-[#362C68]/12 rounded-2xl px-4 sm:px-5 py-3.5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#574F7D]">
            <span>
              Hiển thị <strong className="text-[#231E46]">{startIndex + 1}–{endIndex}</strong> /{" "}
              <strong className="text-[#231E46]">{filteredMaterials.length}</strong> tài liệu
            </span>
            <label className="inline-flex items-center gap-1.5 font-semibold">
              <span>Mỗi trang:</span>
              <select
                aria-label="Số tài liệu mỗi trang"
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="px-2.5 py-1 rounded-lg bg-[#F6F7FD] border border-[#362C68]/15 text-xs font-extrabold text-[#231E46] focus:outline-none focus:ring-2 focus:ring-[#362C68]/25 cursor-pointer"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={30}>30</option>
              </select>
            </label>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5 flex-wrap justify-center">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => goToPage(safePage - 1)}
                className="px-3 py-1.5 rounded-xl bg-[#F4F5FC] hover:bg-[#E9E8F8] disabled:opacity-45 disabled:cursor-not-allowed text-[#231E46] text-xs font-extrabold inline-flex items-center gap-1 transition cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Trước
              </button>

              {getVisiblePageNumbers().map((item, i) =>
                item === "ellipsis" ? (
                  <span key={`e-${i}`} className="px-1.5 text-xs font-bold text-[#574F7D]">
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    aria-current={safePage === item ? "page" : undefined}
                    onClick={() => goToPage(item)}
                    className={`min-w-[34px] h-[34px] px-2 rounded-xl text-xs font-black transition cursor-pointer ${
                      safePage === item
                        ? "oasis-on-dark bg-[#362C68] text-white shadow-xs"
                        : "bg-[#F4F5FC] hover:bg-[#E9E8F8] text-[#231E46]"
                    }`}
                  >
                    {item}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => goToPage(safePage + 1)}
                className="px-3 py-1.5 rounded-xl bg-[#F4F5FC] hover:bg-[#E9E8F8] disabled:opacity-45 disabled:cursor-not-allowed text-[#231E46] text-xs font-extrabold inline-flex items-center gap-1 transition cursor-pointer"
              >
                Sau <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </nav>
      )}

      {/* INLINE DOCUMENT VIEWER MODAL */}
      {viewingMaterial && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#231E46]/55 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingMaterial(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="material-viewer-title"
            className="bg-white rounded-3xl border border-[#362C68]/15 shadow-2xl w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden"
          >
            {/* Viewer Header */}
            <div className="px-4 sm:px-5 py-3.5 bg-gradient-to-r from-[#E9E8F8] via-white to-[#FFF4EF] border-b border-[#362C68]/12 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="oasis-on-dark px-2 py-0.5 rounded bg-[#362C68] text-white text-[10px] font-extrabold shrink-0">
                    {viewingMaterial.jlptLevel}
                  </span>
                  <h3 id="material-viewer-title" className="text-sm sm:text-base font-black text-[#231E46] truncate">
                    {viewingMaterial.title}
                  </h3>
                </div>
                <p className="text-[11px] text-[#574F7D] truncate">{viewingMaterial.fileName} • {viewingMaterial.fileSize}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {viewingMaterial.type === "pdf" && (
                  <div className="hidden sm:flex items-center gap-1 bg-[#E9E8F8] rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setViewerZoom((z) => Math.max(70, z - 15))}
                      className="p-1.5 rounded-lg hover:bg-white text-[#231E46] cursor-pointer"
                      title="Thu nhỏ"
                      aria-label="Thu nhỏ tài liệu"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-1.5 text-[11px] font-extrabold text-[#231E46]">{viewerZoom}%</span>
                    <button
                      type="button"
                      onClick={() => setViewerZoom((z) => Math.min(150, z + 15))}
                      className="p-1.5 rounded-lg hover:bg-white text-[#231E46] cursor-pointer"
                      title="Phóng to"
                      aria-label="Phóng to tài liệu"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {viewingMaterial.inlineUrl && (
                  <a
                    href={viewingMaterial.inlineUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 rounded-xl bg-[#E9E8F8] hover:bg-[#dcdaf5] text-[#231E46] text-xs font-bold flex items-center gap-1 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Tab mới
                  </a>
                )}

                {viewingMaterial.downloadUrl && (
                  <a
                    href={viewingMaterial.downloadUrl}
                    download={viewingMaterial.fileName}
                    className="oasis-on-dark px-3 py-2 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-bold flex items-center gap-1 transition"
                  >
                    <Download className="w-3.5 h-3.5" /> Tải về
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => setViewingMaterial(null)}
                  className="p-2 rounded-xl hover:bg-[#E9E8F8] text-[#574F7D] hover:text-[#231E46] cursor-pointer"
                  aria-label="Đóng trình xem tài liệu"
                  title="Đóng (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Viewer Content Body */}
            <div className="flex-1 overflow-auto bg-[#F4F6FC] p-4">
              {viewerLoading ? (
                <div className="h-full flex flex-col items-center justify-center text-[#362C68]">
                  <Loader2 className="w-8 h-8 animate-spin mb-2" />
                  <p className="text-sm font-bold">Đang mở trình xem tài liệu...</p>
                </div>
              ) : viewingMaterial.type === "pdf" && viewingMaterial.inlineUrl ? (
                <div className="w-full h-full flex justify-center overflow-auto">
                  <iframe
                    src={`${viewingMaterial.inlineUrl}#view=FitH`}
                    title={viewingMaterial.title}
                    style={{ width: `${viewerZoom}%`, minHeight: "100%" }}
                    className="rounded-2xl border border-[#362C68]/15 bg-white shadow-inner h-full"
                  />
                </div>
              ) : viewingMaterial.type === "image" && viewingMaterial.inlineUrl ? (
                <div className="h-full flex items-center justify-center">
                  <img
                    src={viewingMaterial.inlineUrl}
                    alt={viewingMaterial.title}
                    className="max-h-full max-w-full rounded-2xl shadow-md"
                  />
                </div>
              ) : viewerPreview?.previewType === "table" ? (
                <div className="space-y-3 h-full flex flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3 rounded-2xl border border-[#362C68]/10">
                    <span className="text-xs font-extrabold text-[#231E46]">
                      Trang tính: {viewerPreview.sheetName} ({viewerPreview.totalRows} dòng)
                    </span>
                    <input
                      type="text"
                      aria-label="Lọc nhanh trong bảng"
                      value={tableSearch}
                      onChange={(e) => setTableSearch(e.target.value)}
                      placeholder="Lọc nhanh trong bảng..."
                      className="px-3 py-1.5 rounded-xl bg-[#F6F7FD] border border-[#362C68]/15 text-xs text-[#231E46] w-full sm:w-60"
                    />
                  </div>
                  <div className="flex-1 overflow-auto rounded-2xl border border-[#362C68]/12 bg-white shadow-xs">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#E9E8F8] text-[#231E46] sticky top-0">
                        <tr>
                          {(viewerPreview.columns || []).map((col: string) => (
                            <th key={col} className="p-3 font-extrabold whitespace-nowrap">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#362C68]/10">
                        {(viewerPreview.rows || [])
                          .filter((row: Record<string, any>) => {
                            if (!tableSearch.trim()) return true;
                            const q = tableSearch.toLowerCase();
                            return Object.values(row).some((v) => String(v).toLowerCase().includes(q));
                          })
                          .map((row: Record<string, any>, rIdx: number) => (
                            <tr key={rIdx} className="hover:bg-[#F7F8FE]">
                              {(viewerPreview.columns || []).map((col: string) => (
                                <td key={col} className="p-3 text-[#231E46] font-medium">
                                  {String(row[col] ?? "")}
                                </td>
                              ))}
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : viewerPreview?.previewType === "text" ? (
                <pre className="bg-white rounded-2xl border border-[#362C68]/12 p-5 text-sm text-[#231E46] whitespace-pre-wrap font-sans leading-relaxed">
                  {viewerPreview.text}
                </pre>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-3">
                  <File className="w-12 h-12 text-[#362C68]/40" />
                  <p className="font-bold text-[#231E46]">Định dạng này hỗ trợ tải về trực tiếp để mở trên thiết bị.</p>
                  {viewingMaterial.downloadUrl && (
                    <a
                      href={viewingMaterial.downloadUrl}
                      download={viewingMaterial.fileName}
                      className="oasis-on-dark px-5 py-2.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold transition"
                    >
                      Tải file gốc ngay
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* UPLOAD MATERIAL MODAL */}
      {showUploadModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#231E46]/45 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowUploadModal(false);
          }}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="upload-material-title"
            onSubmit={handleUploadSubmit}
            className="bg-white rounded-3xl border border-[#362C68]/15 shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#E9E8F8]/70 border-b border-[#362C68]/10 flex items-center justify-between gap-2 shrink-0">
              <h3 id="upload-material-title" className="text-base font-black text-[#231E46]">
                Tải lên tài liệu mới (Lưu máy chủ tối đa 25MB)
              </h3>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="p-1.5 rounded-lg hover:bg-white text-[#574F7D] hover:text-[#231E46] cursor-pointer shrink-0"
                aria-label="Đóng hộp thoại tải lên tài liệu"
                title="Đóng (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <div role="tablist" aria-label="Loại tài liệu tải lên" className="flex bg-[#E9E8F8] p-1 rounded-xl">
                <button
                  type="button"
                  role="tab"
                  aria-selected={uploadMode === "file"}
                  onClick={() => setUploadMode("file")}
                  className={`flex-1 py-2 px-2 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                    uploadMode === "file" ? "oasis-on-dark bg-[#362C68] text-white" : "text-[#574F7D] hover:text-[#231E46]"
                  }`}
                >
                  Tải tệp thật (PDF / Excel / CSV / DOCX)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={uploadMode === "link"}
                  onClick={() => setUploadMode("link")}
                  className={`flex-1 py-2 px-2 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                    uploadMode === "link" ? "oasis-on-dark bg-[#362C68] text-white" : "text-[#574F7D] hover:text-[#231E46]"
                  }`}
                >
                  Gắn liên kết Drive / GitHub
                </button>
              </div>

              {uploadMode === "file" ? (
                <div>
                  <input
                    id="material-upload-file"
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.xlsx,.xls,.csv,.docx,.doc,.txt,.png,.jpg,.jpeg,.mp3"
                    className="hidden"
                    onChange={handleSelectUploadFile}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-[#8DB9F0] hover:border-[#362C68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/35 rounded-2xl p-6 text-center cursor-pointer bg-[#F7F9FF] transition"
                  >
                    <Upload className="w-8 h-8 text-[#362C68] mx-auto mb-2" />
                    <p className="text-xs font-extrabold text-[#231E46]">
                      {uploadFile ? `${uploadFile.name} (${uploadFile.size})` : "Bấm chọn tệp từ máy tính"}
                    </p>
                  </button>
                </div>
              ) : (
                <div>
                  <label htmlFor="material-external-url" className="block text-xs font-bold text-[#231E46] mb-1">
                    Đường dẫn liên kết (URL)
                  </label>
                  <input
                    id="material-external-url"
                    type="url"
                    value={externalUrl}
                    onChange={(e) => setExternalUrl(e.target.value)}
                    placeholder="https://drive.google.com/..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#362C68]/20 text-sm text-[#231E46]"
                  />
                </div>
              )}

              <div>
                <label htmlFor="material-title" className="block text-xs font-bold text-[#231E46] mb-1">
                  Tiêu đề tài liệu *
                </label>
                <input
                  id="material-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Tổng hợp từ vựng Minna N5 bài 1-25"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#362C68]/20 text-sm text-[#231E46]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="material-jlpt-level" className="block text-xs font-bold text-[#231E46] mb-1">
                    Cấp độ JLPT
                  </label>
                  <select
                    id="material-jlpt-level"
                    value={jlptLevel}
                    onChange={(e) => setJlptLevel(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#362C68]/20 text-sm text-[#231E46] bg-white"
                  >
                    <option value="ALL">Tất cả (N5–N1)</option>
                    <option value="N5">JLPT N5</option>
                    <option value="N4">JLPT N4</option>
                    <option value="N3">JLPT N3</option>
                    <option value="N2">JLPT N2</option>
                    <option value="N1">JLPT N1</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="material-category" className="block text-xs font-bold text-[#231E46] mb-1">
                    Chuyên mục
                  </label>
                  <select
                    id="material-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#362C68]/20 text-sm text-[#231E46] bg-white"
                  >
                    <option value="Giáo trình chuẩn">Giáo trình chuẩn</option>
                    <option value="Từ vựng & Kanji">Từ vựng & Kanji</option>
                    <option value="Tài liệu ngữ pháp">Tài liệu ngữ pháp</option>
                    <option value="Đề thi mẫu JLPT">Đề thi mẫu JLPT</option>
                    <option value="Kho Drive Cộng Đồng">Kho Drive Cộng Đồng</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="material-description" className="block text-xs font-bold text-[#231E46] mb-1">
                  Mô tả ngắn
                </label>
                <textarea
                  id="material-description"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ghi chú nội dung chính của tài liệu..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#362C68]/20 text-sm text-[#231E46]"
                />
              </div>
            </div>

            <div className="px-6 py-4 bg-[#F7F8FE] border-t border-[#362C68]/10 flex justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-[#574F7D] hover:bg-[#E9E8F8] cursor-pointer transition"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isUploading}
                className="oasis-on-dark px-5 py-2.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition"
              >
                {isUploading && <Loader2 className="w-4 h-4 animate-spin" />}
                Lưu vào Kho tài liệu
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
