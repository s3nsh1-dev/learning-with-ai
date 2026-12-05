import BrightnessAutoOutlinedIcon from '@mui/icons-material/BrightnessAutoOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import MenuOpenOutlinedIcon from '@mui/icons-material/MenuOpenOutlined';
import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import {
  AppBar,
  Box,
  Button,
  Container,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useColorScheme, useTheme } from '@mui/material/styles';
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import type { GlossaryItem } from '../types';
import { RichText } from './RichText';

const NAV_LINKS = [
  { to: '/', label: 'Lesson' },
  { to: '/mcq', label: 'MCQ' },
  { to: '/disposable', label: 'Scratchpad' },
];

export interface LayoutProps {
  glossaryTitle: string;
  glossary: GlossaryItem[];
  onGlossaryOpenChange?: (open: boolean) => void;
  hasSidebar?: boolean;
  sidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  sidebarToggleText?: string;
  renderSidebar?: (closeMobile: () => void) => ReactNode;
  children: ReactNode;
}

function ThemeModeButton() {
  const { mode, systemMode, setMode } = useColorScheme();
  const currentMode = mode ?? 'system';
  const effectiveDark = currentMode === 'dark' || (currentMode === 'system' && systemMode === 'dark');

  useEffect(() => {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', currentMode === 'system' ? 'light dark' : currentMode);
    }
  }, [currentMode]);

  const cycleMode = () => {
    const next = currentMode === 'system' ? 'light' : currentMode === 'light' ? 'dark' : 'system';
    setMode(next);
  };

  const label =
    currentMode === 'system'
      ? `Theme: System (${effectiveDark ? 'Dark' : 'Light'})`
      : currentMode === 'light'
        ? 'Theme: Light'
        : 'Theme: Dark';

  const Icon =
    currentMode === 'system'
      ? BrightnessAutoOutlinedIcon
      : currentMode === 'light'
        ? LightModeOutlinedIcon
        : DarkModeOutlinedIcon;

  return (
    <Tooltip title={`${label} — click to switch`} disableFocusListener>
      <Button
        variant="outlined"
        size="small"
        color="inherit"
        onClick={cycleMode}
        startIcon={<Icon fontSize="small" />}
        aria-label={label}
        sx={{
          borderColor: 'divider',
          color: 'text.secondary',
          minWidth: 0,
          px: { xs: 1, sm: 1.5 },
        }}
      >
        <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, textTransform: 'capitalize' }}>
          {currentMode}
        </Box>
      </Button>
    </Tooltip>
  );
}

export function Layout({
  glossaryTitle,
  glossary,
  onGlossaryOpenChange,
  hasSidebar = false,
  sidebarCollapsed = false,
  onToggleSidebar,
  sidebarToggleText = 'Topics',
  renderSidebar,
  children,
}: LayoutProps) {
  const { pathname } = useLocation();
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  const [mobileOpen, setMobileOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);

  const setGlossary = useCallback(
    (next: boolean) => {
      setGlossaryOpen(next);
      onGlossaryOpenChange?.(next);
    },
    [onGlossaryOpenChange],
  );

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === '?') {
        e.preventDefault();
        setGlossary(!glossaryOpen);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [glossaryOpen, setGlossary]);

  const handleSidebarButtonClick = () => {
    if (isDesktop) {
      onToggleSidebar?.();
    } else {
      setMobileOpen((prev) => !prev);
    }
  };

  return (
    <Box
      id="shell"
      className={hasSidebar && sidebarCollapsed ? 'sidebar-collapsed' : undefined}
      sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}
    >
      <Box
        component="a"
        href="#main-content"
        sx={{
          position: 'fixed',
          top: -64,
          left: 16,
          zIndex: (t) => t.zIndex.tooltip + 1,
          px: 2,
          py: 1,
          borderRadius: 1,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          fontWeight: 600,
          textDecoration: 'none',
          '&:focus': { top: 12 },
        }}
      >
        Skip to content
      </Box>

      <AppBar
        position="sticky"
        color="default"
        sx={(t) => ({
          zIndex: t.zIndex.appBar,
          bgcolor: 'background.paper',
          borderBottom: 1,
          borderColor: 'divider',
        })}
      >
        <Toolbar
          sx={{
            gap: { xs: 1, sm: 2 },
            minHeight: { xs: 56, sm: 62 },
            px: { xs: 1.5, sm: 3 },
            flexWrap: 'wrap',
            justifyContent: 'space-between',
          }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 0 }}>
            {hasSidebar && (
              <Button
                id="sidebar-toggle-btn"
                variant="outlined"
                size="small"
                color="inherit"
                onClick={handleSidebarButtonClick}
                aria-expanded={isDesktop ? !sidebarCollapsed : mobileOpen}
                aria-label={isDesktop ? (sidebarCollapsed ? `Show ${sidebarToggleText}` : `Hide ${sidebarToggleText}`) : `Open ${sidebarToggleText}`}
                startIcon={
                  isDesktop && !sidebarCollapsed ? (
                    <MenuOpenOutlinedIcon fontSize="small" />
                  ) : (
                    <MenuOutlinedIcon fontSize="small" />
                  )
                }
                sx={{ borderColor: 'divider', px: { xs: 1, sm: 1.5 }, minWidth: 0 }}
              >
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                  {sidebarToggleText}
                </Box>
              </Button>
            )}

            <Stack
              direction="row"
              spacing={1}
              sx={{
                alignItems: 'center',
                color: 'text.primary',
                fontWeight: 700,
                whiteSpace: 'nowrap',
              }}
            >
              <SchoolOutlinedIcon color="primary" fontSize="small" aria-hidden="true" />
              <Typography
                variant="subtitle1"
                component="span"
                sx={{ fontWeight: 700, letterSpacing: '-0.01em', display: { xs: hasSidebar ? 'none' : 'inline', sm: 'inline' } }}
              >
                Learning with AI
              </Typography>
            </Stack>
          </Stack>

          <Stack
            component="nav"
            aria-label="Primary navigation"
            direction="row"
            spacing={0.5}
            sx={{ alignItems: 'center', order: { xs: 3, md: 2 }, width: { xs: '100%', md: 'auto' }, justifyContent: { xs: 'flex-start', md: 'center' }, pb: { xs: 1, md: 0 } }}
          >
            {NAV_LINKS.map((link) => {
              const active = pathname === link.to;
              return (
                <Button
                  key={link.to}
                  component={RouterLink}
                  to={link.to}
                  size="small"
                  variant={active ? 'contained' : 'text'}
                  color={active ? 'primary' : 'inherit'}
                  aria-current={active ? 'page' : undefined}
                  sx={{ px: 1.5, color: active ? undefined : 'text.secondary' }}
                >
                  {link.label}
                </Button>
              );
            })}
          </Stack>

          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', order: { xs: 2, md: 3 } }}>
            <Button
              id="help-toggle"
              variant="outlined"
              size="small"
              color="inherit"
              onClick={() => setGlossary(true)}
              startIcon={<HelpOutlineOutlinedIcon fontSize="small" />}
              aria-label="Open glossary"
              sx={{ borderColor: 'divider', color: 'text.secondary', minWidth: 0, px: { xs: 1, sm: 1.5 } }}
            >
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                Glossary
              </Box>
            </Button>
            <ThemeModeButton />
          </Stack>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: 'flex', flex: 1, width: '100%', minWidth: 0 }}>
        {hasSidebar && renderSidebar && (
          <>
            <Box
              component="aside"
              aria-label={sidebarToggleText}
              sx={{
                display: { xs: 'none', md: sidebarCollapsed ? 'none' : 'block' },
                width: 300,
                flexShrink: 0,
                borderRight: 1,
                borderColor: 'divider',
                bgcolor: 'background.paper',
                position: 'sticky',
                top: 62,
                height: 'calc(100dvh - 62px)',
                overflowY: 'auto',
              }}
            >
              {renderSidebar(() => setMobileOpen(false))}
            </Box>

            <Drawer
              anchor="left"
              open={!isDesktop && mobileOpen}
              onClose={() => setMobileOpen(false)}
              slotProps={{
                paper: {
                  sx: { width: 'min(320px, 86vw)', bgcolor: 'background.paper' },
                },
              }}
            >
              <Stack
                direction="row"
                sx={{ alignItems: 'center', justifyContent: 'space-between', px: 2, py: 1.25 }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {sidebarToggleText}
                </Typography>
                <IconButton
                  id="sidebar-close-btn"
                  size="small"
                  aria-label={`Close ${sidebarToggleText}`}
                  onClick={() => setMobileOpen(false)}
                >
                  <CloseOutlinedIcon fontSize="small" />
                </IconButton>
              </Stack>
              <Divider />
              {renderSidebar(() => setMobileOpen(false))}
            </Drawer>
          </>
        )}

        <Box component="main" id="main-content" sx={{ flex: 1, minWidth: 0, py: { xs: 3, sm: 4 } }}>
          <Container maxWidth="lg">{children}</Container>
        </Box>
      </Box>

      <Dialog
        open={glossaryOpen}
        onClose={() => setGlossary(false)}
        aria-labelledby="help-title"
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle
          id="help-title"
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pr: 1.5 }}
        >
          <Typography variant="h6" component="span" sx={{ fontWeight: 700 }}>
            {glossaryTitle}
          </Typography>
          <IconButton id="help-close" aria-label="Close glossary" onClick={() => setGlossary(false)}>
            <CloseOutlinedIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ py: 2.5 }}>
          <Stack component="dl" spacing={2} sx={{ m: 0 }}>
            {glossary.map((item) => (
              <Box
                key={item.term}
                sx={{
                  p: 1.75,
                  borderRadius: 1.5,
                  border: 1,
                  borderColor: 'divider',
                  bgcolor: 'semantic.surfaceSubtle',
                }}
              >
                <Typography
                  component="dt"
                  variant="subtitle2"
                  sx={{ fontWeight: 700, color: 'primary.main', mb: 0.5 }}
                >
                  {item.term}
                </Typography>
                <Typography component="dd" variant="body2" sx={{ m: 0, color: 'text.primary' }}>
                  <RichText text={item.definition} />
                </Typography>
              </Box>
            ))}
          </Stack>
        </DialogContent>
      </Dialog>
    </Box>
  );
}
