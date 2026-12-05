import { createTheme } from '@mui/material/styles';

export interface SemanticColorToken {
  main: string;
  soft: string;
  border: string;
  text: string;
}

export interface CodeColorToken {
  background: string;
  headerBg: string;
  border: string;
  ink: string;
  keyword: string;
  value: string;
  variable: string;
  comment: string;
}

export interface AppSemanticPalette {
  neutral: SemanticColorToken;
  edge: SemanticColorToken;
  proxy: SemanticColorToken;
  static: SemanticColorToken;
  api: SemanticColorToken;
  warn: SemanticColorToken;
  surfaceSubtle: string;
  code: CodeColorToken;
}

declare module '@mui/material/styles' {
  interface Palette {
    semantic: AppSemanticPalette;
  }
  interface PaletteOptions {
    semantic?: AppSemanticPalette;
  }
}

export const MONO_FONT_FAMILY =
  'ui-monospace, "JetBrains Mono", "Cascadia Code", Menlo, Consolas, monospace';

export const UI_FONT_FAMILY =
  '"Lexend", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

const lightSemantic: AppSemanticPalette = {
  neutral: { main: '#475569', soft: '#f1f5f9', border: '#cbd5e1', text: '#1e293b' },
  edge: { main: '#2563eb', soft: '#eff6ff', border: '#93c5fd', text: '#1e40af' },
  proxy: { main: '#0891b2', soft: '#ecfeff', border: '#67e8f9', text: '#155e75' },
  static: { main: '#7c3aed', soft: '#f5f3ff', border: '#c4b5fd', text: '#5b21b6' },
  api: { main: '#059669', soft: '#ecfdf5', border: '#6ee7b7', text: '#065f46' },
  warn: { main: '#dc2626', soft: '#fef2f2', border: '#fca5a5', text: '#991b1b' },
  surfaceSubtle: '#f1f5f9',
  code: {
    background: '#0f172a',
    headerBg: '#1e293b',
    border: '#334155',
    ink: '#e2e8f0',
    keyword: '#67e8f9',
    value: '#c4b5fd',
    variable: '#fbbf24',
    comment: '#94a3b8',
  },
};

const darkSemantic: AppSemanticPalette = {
  neutral: { main: '#94a3b8', soft: '#1e293b', border: '#475569', text: '#e2e8f0' },
  edge: { main: '#60a5fa', soft: '#172554', border: '#2563eb', text: '#bfdbfe' },
  proxy: { main: '#22d3ee', soft: '#083344', border: '#0891b2', text: '#a5f3fc' },
  static: { main: '#a78bfa', soft: '#2e1065', border: '#7c3aed', text: '#ddd6fe' },
  api: { main: '#34d399', soft: '#064e3b', border: '#059669', text: '#a7f3d0' },
  warn: { main: '#fb923c', soft: '#431407', border: '#ea580c', text: '#fed7aa' },
  surfaceSubtle: '#172033',
  code: {
    background: '#060a12',
    headerBg: '#0f172a',
    border: '#1e293b',
    ink: '#e2e8f0',
    keyword: '#67e8f9',
    value: '#c4b5fd',
    variable: '#fbbf24',
    comment: '#7b8ba1',
  },
};

export const theme = createTheme({
  cssVariables: {
    colorSchemeSelector: 'data-mui-color-scheme',
  },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#0284c7', light: '#38bdf8', dark: '#0369a1' },
        secondary: { main: '#7c3aed', light: '#a78bfa', dark: '#5b21b6' },
        success: { main: '#059669', light: '#34d399', dark: '#065f46' },
        warning: { main: '#d97706', light: '#fbbf24', dark: '#92400e' },
        error: { main: '#dc2626', light: '#f87171', dark: '#991b1b' },
        info: { main: '#2563eb', light: '#60a5fa', dark: '#1e40af' },
        background: { default: '#f8fafc', paper: '#ffffff' },
        text: { primary: '#0f172a', secondary: '#475569' },
        divider: 'rgba(15, 23, 42, 0.12)',
        semantic: lightSemantic,
      },
    },
    dark: {
      palette: {
        primary: { main: '#38bdf8', light: '#7dd3fc', dark: '#0284c7' },
        secondary: { main: '#a78bfa', light: '#c4b5fd', dark: '#7c3aed' },
        success: { main: '#34d399', light: '#6ee7b7', dark: '#059669' },
        warning: { main: '#fbbf24', light: '#fde68a', dark: '#d97706' },
        error: { main: '#fb923c', light: '#fdba74', dark: '#ea580c' },
        info: { main: '#60a5fa', light: '#93c5fd', dark: '#2563eb' },
        background: { default: '#090d16', paper: '#111827' },
        text: { primary: '#f1f5f9', secondary: '#94a3b8' },
        divider: 'rgba(148, 163, 184, 0.16)',
        semantic: darkSemantic,
      },
    },
  },
  shape: {
    borderRadius: 8,
  },
  typography: {
    fontFamily: UI_FONT_FAMILY,
    h1: {
      fontSize: 'clamp(1.6rem, 1.2rem + 1.4vw, 2.15rem)',
      fontWeight: 700,
      lineHeight: 1.22,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontSize: 'clamp(1.25rem, 1.05rem + 0.85vw, 1.65rem)',
      fontWeight: 700,
      lineHeight: 1.3,
      letterSpacing: '-0.015em',
    },
    h3: { fontSize: '1.08rem', fontWeight: 600, lineHeight: 1.38 },
    body1: { fontSize: '1rem', lineHeight: 1.65 },
    body2: { fontSize: '0.9rem', lineHeight: 1.58 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { minHeight: '100dvh', WebkitFontSmoothing: 'antialiased' },
        ':focus-visible': { outline: '2px solid currentColor', outlineOffset: '2px' },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { backgroundImage: 'none' } },
    },
    MuiCard: {
      defaultProps: { elevation: 0, variant: 'outlined' },
      styleOverrides: {
        root: ({ theme: t }) => ({ borderColor: (t.vars ?? t).palette.divider }),
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { minHeight: 38, borderRadius: 8 } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600 } },
    },
    MuiTableCell: {
      styleOverrides: {
        head: ({ theme: t }) => ({
          fontWeight: 700,
          backgroundColor: (t.vars ?? t).palette.semantic.surfaceSubtle,
        }),
      },
    },
  },
});
