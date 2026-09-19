// src/utils/themeUtils.ts - NAYA FILE

export interface ThemeColors {
  primaryColor: string;  // Hex color like #2563eb
  secondaryColor: string; // Hex color like #4f46e5
}

/**
 * Hex color ko HSL mein convert karo (CSS variables ke liye)
 */
export function hexToHsl(hex: string): { h: number; s: number; l: number } | null {
  // Remove # if present
  hex = hex.replace(/^#/, '');

  // Parse hex
  let r = parseInt(hex.substring(0, 2), 16) / 255;
  let g = parseInt(hex.substring(2, 4), 16) / 255;
  let b = parseInt(hex.substring(4, 6), 16) / 255;

  if (isNaN(r) || isNaN(g) || isNaN(b)) return null;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

/**
 * Theme apply karo - CSS variables update karo
 */
export function applyTheme(colors: ThemeColors) {
  const root = document.documentElement;
  
  // Primary color conversion
  const primaryHsl = hexToHsl(colors.primaryColor);
  if (primaryHsl) {
    root.style.setProperty('--primary', `${primaryHsl.h} ${primaryHsl.s}% ${primaryHsl.l}%`);
    root.style.setProperty('--ring', `${primaryHsl.h} ${primaryHsl.s}% ${primaryHsl.l}%`);
  }
  
  // Secondary color conversion
  const secondaryHsl = hexToHsl(colors.secondaryColor);
  if (secondaryHsl) {
    root.style.setProperty('--secondary', `${secondaryHsl.h} ${secondaryHsl.s}% ${secondaryHsl.l}%`);
    root.style.setProperty('--accent', `${secondaryHsl.h} ${secondaryHsl.s}% ${secondaryHsl.l}%`);
  }
  
}

/**
 * localStorage se settings load karo aur theme apply karo
 */
export function loadAndApplyTheme() {
  try {
    const savedSettings = localStorage.getItem('aps_system_settings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      if (settings.primaryColor && settings.secondaryColor) {
        applyTheme({
          primaryColor: settings.primaryColor,
          secondaryColor: settings.secondaryColor
        });
        return true;
      }
    }
  } catch (e) {
    console.error('Error loading theme:', e);
  }
  return false;
}