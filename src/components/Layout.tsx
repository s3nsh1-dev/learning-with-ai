import BrightnessAutoOutlinedIcon from '@mui/icons-material/BrightnessAutoOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import MenuOpenOutlinedIcon from '@mui/icons-material/MenuOpenOutlined';
import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined';
import {
  AppBar,
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  Link,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useColorScheme, useTheme } from '@mui/material/styles';
import { visuallyHidden } from '@mui/utils';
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
  const { mode, setMode } = useColorScheme();
  const currentMode = mode ?? 'light';

  const cycleMode = () => {
    const next = currentMode === 'light' ? 'dark' : currentMode === 'dark' ? 'system' : 'light';
    setMode(next);
  };

  const Icon =
    currentMode === 'system'
      ? BrightnessAutoOutlinedIcon
      : currentMode === 'dark'
        ? DarkModeOutlinedIcon
        : LightModeOutlinedIcon;

  return (
    <IconButton color="inherit" onClick={cycleMode} aria-label={`Theme: ${currentMode} — click to switch`}>
      <Icon />
    </IconButton>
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
      sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}
    >
      <Link href="#main-content" sx={{ ...visuallyHidden, '&:focus': { position: 'static' } }}>
        Skip to content
      </Link>

      <AppBar position="sticky">
        <Toolbar>
          {hasSidebar && (
            <IconButton
              id="sidebar-toggle-btn"
              color="inherit"
              edge="start"
              onClick={handleSidebarButtonClick}
              aria-expanded={isDesktop ? !sidebarCollapsed : mobileOpen}
              aria-label={isDesktop ? `Toggle ${sidebarToggleText}` : `Open ${sidebarToggleText}`}
            >
              {isDesktop && !sidebarCollapsed ? <MenuOpenOutlinedIcon /> : <MenuOutlinedIcon />}
            </IconButton>
          )}

          <Typography
            variant="h6"
            component="div"
            sx={{ flexGrow: 1, display: { xs: hasSidebar ? 'none' : 'block', sm: 'block' } }}
          >
            Learning with AI
          </Typography>

          <Stack
            component="nav"
            aria-label="Primary navigation"
            direction="row"
            spacing={0.5}
            sx={{ flexGrow: { xs: hasSidebar ? 1 : 0, sm: 0 }, alignItems: 'center' }}
          >
            {NAV_LINKS.map((link) => {
              const active = pathname === link.to;
              return (
                <Button
                  key={link.to}
                  component={RouterLink}
                  to={link.to}
                  color="inherit"
                  size="small"
                  variant={active ? 'outlined' : 'text'}
                  aria-current={active ? 'page' : undefined}
                >
                  {link.label}
                </Button>
              );
            })}
          </Stack>

          <IconButton
            id="help-toggle"
            color="inherit"
            onClick={() => setGlossary(true)}
            aria-label="Open glossary"
          >
            <HelpOutlineOutlinedIcon />
          </IconButton>
          <ThemeModeButton />
        </Toolbar>
      </AppBar>

      <Box sx={{ display: 'flex', flex: 1 }}>
        {hasSidebar && renderSidebar && (
          <>
            <Paper
              component="aside"
              aria-label={sidebarToggleText}
              variant="outlined"
              square
              sx={{
                display: { xs: 'none', md: sidebarCollapsed ? 'none' : 'block' },
                width: 280,
                flexShrink: 0,
              }}
            >
              {renderSidebar(() => setMobileOpen(false))}
            </Paper>

            <Drawer
              anchor="left"
              open={!isDesktop && mobileOpen}
              onClose={() => setMobileOpen(false)}
            >
              <Box sx={{ width: 280 }} role="presentation">
                <Toolbar>
                  <Typography variant="subtitle1" sx={{ flexGrow: 1 }}>
                    {sidebarToggleText}
                  </Typography>
                  <IconButton
                    id="sidebar-close-btn"
                    aria-label={`Close ${sidebarToggleText}`}
                    onClick={() => setMobileOpen(false)}
                  >
                    <CloseOutlinedIcon />
                  </IconButton>
                </Toolbar>
                <Divider />
                {renderSidebar(() => setMobileOpen(false))}
              </Box>
            </Drawer>
          </>
        )}

        <Box component="main" id="main-content" sx={{ flex: 1, minWidth: 0, py: 4 }}>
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
        <DialogTitle id="help-title">{glossaryTitle}</DialogTitle>
        <DialogContent dividers>
          <List dense disablePadding>
            {glossary.map((item) => (
              <ListItem key={item.term} alignItems="flex-start" disableGutters>
                <ListItemText
                  primary={item.term}
                  secondary={<RichText text={item.definition} />}
                />
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button id="help-close" onClick={() => setGlossary(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
