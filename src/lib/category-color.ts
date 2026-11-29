import type { CSSProperties } from "react";

// 서버(검증)와 클라이언트(모달)가 함께 쓰는 순수 함수 모음입니다.

export const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// 새 카테고리 기본값으로 쓰는 파스텔 팔레트
export const PASTEL_PALETTE = [
  "#BFDBFE",
  "#BBF7D0",
  "#DDD6FE",
  "#FDE68A",
  "#FBCFE8",
  "#FED7AA",
  "#A5F3FC",
  "#FECACA",
];

// 영어 이름만 슬러그로 제안합니다. 한글 등은 빈 문자열이 되어 직접 입력합니다.
export function suggestSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

type Hsl = { h: number; s: number; l: number };

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0"))
      .join("")
  );
}

function rgbToHsl(r: number, g: number, b: number): Hsl {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === rn) h = ((gn - bn) / d) % 6;
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
}

function hslToHex({ h, s, l }: Hsl): string {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] =
    h < 60 ? [c, x, 0]
    : h < 120 ? [x, c, 0]
    : h < 180 ? [0, c, x]
    : h < 240 ? [0, x, c]
    : h < 300 ? [x, 0, c]
    : [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// 같은 색상(hue)에서 명도를 조절해 배경과의 대비가 4.5:1 이상이 되게 합니다.
function shadeWithContrast(
  base: Hsl,
  against: string,
  direction: "darker" | "lighter",
  start: number,
  fallback: string,
): string {
  const step = direction === "darker" ? -0.02 : 0.02;
  for (let l = start; l >= 0.05 && l <= 0.97; l += step) {
    const candidate = hslToHex({ ...base, l });
    if (contrast(candidate, against) >= 4.5) return candidate;
  }
  return fallback;
}

export type CategoryColors = {
  bg: string; // 연한 배경 (칩 기본, 배지)
  fg: string; // 진한 글자
  solid: string; // 선택된 칩의 꽉 찬 배경 (흰 글자 대비 4.5:1 이상)
  darkBg: string;
  darkFg: string;
};

export function getCategoryColors(hex: string): CategoryColors {
  const bg = HEX_COLOR.test(hex) ? hex : "#E2E8F0";
  const hsl = rgbToHsl(...hexToRgb(bg));
  const sat = Math.min(hsl.s, 0.7);

  const fg = shadeWithContrast({ h: hsl.h, s: sat, l: 0 }, bg, "darker", 0.28, "#0f172a");
  const solid = shadeWithContrast({ h: hsl.h, s: sat, l: 0 }, "#ffffff", "darker", 0.5, "#334155");

  const darkBg = hslToHex({ h: hsl.h, s: Math.min(hsl.s, 0.45), l: 0.22 });
  const darkFg = shadeWithContrast(
    { h: hsl.h, s: Math.min(hsl.s, 0.8), l: 0 },
    darkBg,
    "lighter",
    0.8,
    "#f1f5f9",
  );

  return { bg, fg, solid, darkBg, darkFg };
}

// CSS 변수로 넘겨 Tailwind의 bg-(--cat-bg) dark:bg-(--cat-dark-bg) 같은 클래스로 씁니다.
export function categoryStyle(hex: string): CSSProperties {
  const c = getCategoryColors(hex);
  return {
    "--cat-bg": c.bg,
    "--cat-fg": c.fg,
    "--cat-solid": c.solid,
    "--cat-dark-bg": c.darkBg,
    "--cat-dark-fg": c.darkFg,
  } as CSSProperties;
}
