import React from "react";

interface ShiroKotoLogoProps {
  variant?: "light" | "dark" | "crimson";
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  showSubtitle?: boolean;
  className?: string;
}

/**
 * Brand Logo for ShiroKoto (白 + 言葉 — Nihongo Academy)
 * Ultra-minimal 4-facet flat geometric Chim Lạc inside an open circle
 * with a rising sun accent dot beneath the beak.
 */
export const ShiroKotoLogo: React.FC<ShiroKotoLogoProps> = ({
  variant = "light",
  size = "md",
  showWordmark = true,
  showSubtitle = true,
  className = "",
}) => {
  const iconSizes = {
    sm: "w-10 h-9",
    md: "w-12 h-10",
    lg: "w-16 h-14",
  };

  const titleSizes = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-2xl",
  };

  const isCrimson = variant === "crimson";
  const isDark = variant === "dark";

  const bodyFill = isCrimson ? "#FFECDB" : isDark ? "#B4E33D" : "#362C68";
  const ringStroke = isCrimson ? "#E8A698" : "#8DB9F0";
  const sunFill = isCrimson ? "#F25C4D" : "#F5B69E";
  const tailFill = isCrimson ? "#D97B6C" : "#8DB9F0";
  const backWingFill = isCrimson ? "#F2B8A2" : "#F5B69E";
  const frontWingFill = isCrimson ? "#FFF8F0" : "#FFFFFF";

  const titleClass = isCrimson
    ? "text-[#FFECDB]"
    : isDark
    ? "text-[#FFFFFF]"
    : "text-[#231E46]";

  const subClass = isCrimson
    ? "text-[#E6B8A8]"
    : isDark
    ? "text-[#B4E33D]"
    : "text-[#5C5785]";

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 160 132"
        className={`${iconSizes[size]} shrink-0`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden={showWordmark ? "true" : undefined}
        role={showWordmark ? undefined : "img"}
        aria-label={showWordmark ? undefined : "ShiroKoto Logo"}
      >
        {/* Open Circle Ring */}
        <path
          d="M122 31 A50 50 0 1 0 122 101"
          stroke={ringStroke}
          strokeWidth="4.2"
          strokeLinecap="round"
          opacity={isCrimson || isDark ? 0.9 : 0.85}
        />
        {/* Rising sun dot nestled beneath neck/beak & above lower ring tip */}
        <circle cx="121" cy="76" r="7" fill={sunFill} />
        {/* 1. Cánh sau */}
        <path
          d="M89 76 L69 24 L85 46 C87 50 89 54 90 59 L92 75 Z"
          fill={backWingFill}
        />
        {/* 2. Cánh trước */}
        <path
          d="M74 88 L39 34 L75 56 C80 59 85 65 89 75 L74 88 Z"
          fill={frontWingFill}
        />
        {/* 3. Đuôi */}
        <path
          d="M74 88 L40 104 L55 108 C58 109 61 107 63 104 L74 88 Z"
          fill={tailFill}
        />
        {/* 4. Thân + Cổ + Đầu + Mào mảnh Chim Lạc + Mỏ dài */}
        <path
          d="M64 101 L74 88 L89 75 L100 54 C101 51 99 49 92 48 C100 45 105 46 109 49 L136 47 L110 56 C106 58 104 61 102 67 L96 85 C93 92 88 96 80 98 L64 101 Z"
          fill={bodyFill}
        />
      </svg>

      {showWordmark && (
        <div className="leading-none">
          <span
            className={`${titleSizes[size]} font-extrabold tracking-tight block whitespace-nowrap ${titleClass}`}
          >
            ShiroKoto
          </span>
          {showSubtitle && (
            <span
              className={`block text-[10px] font-bold uppercase tracking-[0.18em] mt-1 whitespace-nowrap ${subClass}`}
            >
              Nihongo Academy
            </span>
          )}
        </div>
      )}
    </div>
  );
};
