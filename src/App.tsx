import { CssBaseline } from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DisposablePage } from './pages/DisposablePage';
import { LessonPage } from './pages/LessonPage';
import { McqPage } from './pages/McqPage';

const defaultTheme = createTheme({
  colorSchemes: {
    light: true,
    dark: true,
  },
  typography: {
    fontFamily: '"Times New Roman", Times, Georgia, serif',
    h1: { fontSize: '2.75rem', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.02em' },
    h2: { fontSize: '2.25rem', fontWeight: 800, lineHeight: 1.2, letterSpacing: '-0.02em' },
    h3: { fontSize: '1.85rem', fontWeight: 700, lineHeight: 1.24, letterSpacing: '-0.015em' },
    h4: {
      fontSize: 'clamp(1.85rem, 1.4rem + 1.5vw, 2.45rem)',
      fontWeight: 800,
      lineHeight: 1.18,
      letterSpacing: '-0.02em',
    },
    h5: {
      fontSize: 'clamp(1.38rem, 1.12rem + 0.85vw, 1.78rem)',
      fontWeight: 700,
      lineHeight: 1.26,
      letterSpacing: '-0.015em',
    },
    h6: { fontSize: '1.22rem', fontWeight: 700, lineHeight: 1.32, letterSpacing: '-0.01em' },
    subtitle1: { fontSize: '1.08rem', fontWeight: 600, lineHeight: 1.42 },
    subtitle2: { fontSize: '0.88rem', fontWeight: 600, lineHeight: 1.4, letterSpacing: '0.01em' },
    body1: { fontSize: '1.03rem', fontWeight: 400, lineHeight: 1.72 },
    body2: { fontSize: '0.9rem', fontWeight: 400, lineHeight: 1.58 },
    button: { fontSize: '0.84rem', fontWeight: 600, letterSpacing: '0.03em' },
    caption: { fontSize: '0.78rem', fontWeight: 500, lineHeight: 1.45, letterSpacing: '0.015em' },
    overline: { fontSize: '0.72rem', fontWeight: 700, lineHeight: 1.5, letterSpacing: '0.1em' },
  },
});

export function App() {
  return (
    <ThemeProvider theme={defaultTheme} defaultMode="light">
      <CssBaseline enableColorScheme />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LessonPage />} />
          <Route path="/mcq" element={<McqPage />} />
          <Route path="/disposable" element={<DisposablePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
