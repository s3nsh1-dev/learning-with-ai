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
    fontFamily: '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
});

export function App() {
  return (
    <ThemeProvider theme={defaultTheme}>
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
