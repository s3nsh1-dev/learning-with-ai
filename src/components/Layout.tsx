import BrightnessAutoOutlinedIcon from '@mui/icons-material/BrightnessAutoOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import MenuOpenOutlinedIcon from '@mui/icons-material/MenuOpenOutlined';
import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined';
import QuestionAnswerOutlinedIcon from '@mui/icons-material/QuestionAnswerOutlined';
import QuizOutlinedIcon from '@mui/icons-material/QuizOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import {
  Alert,
  AppBar,
  Badge,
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
  InputAdornment,
  Link,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useColorScheme, useTheme } from '@mui/material/styles';
import { visuallyHidden } from '@mui/utils';
import { Fragment, type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import type { GlossaryItem } from '../types';
import { RichText } from './RichText';

const NAV_LINKS = [
  { to: '/', label: 'Lesson', Icon: MenuBookOutlinedIcon },
  { to: '/mcq', label: 'MCQ', Icon: QuizOutlinedIcon },
  { to: '/disposable', label: 'Scratchpad', Icon: QuestionAnswerOutlinedIcon },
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

  const label = `Theme: ${currentMode} — click to switch`;

  return (
    <Tooltip title={label} disableFocusListener>
      <IconButton color="inherit" onClick={cycleMode} aria-label={label}>
        <Icon />
      </IconButton>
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
  const [glossarySearch, setGlossarySearch] = useState('');

  const setGlossary = useCallback(
    (next: boolean) => {
      setGlossaryOpen(next);
      if (!next) setGlossarySearch('');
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

  const activeNav = NAV_LINKS.some((l) => l.to === pathname) ? pathname : '/';

  const filteredGlossary = useMemo(() => {
    const q = glossarySearch.trim().toLowerCase();
    if (!q) return glossary;
    return glossary.filter(
      (item) => item.term.toLowerCase().includes(q) || item.definition.toLowerCase().includes(q),
    );
  }, [glossary, glossarySearch]);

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
        <Toolbar sx={{ flexWrap: 'wrap', gap: 1 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexGrow: 1 }}>
            {hasSidebar && (
              <Tooltip title={isDesktop ? `Toggle ${sidebarToggleText}` : `Open ${sidebarToggleText}`} disableFocusListener>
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
              </Tooltip>
            )}

            <Typography variant="h6" component="div" noWrap>
              Learning with AI
            </Typography>
          </Stack>

          <Tabs
            value={activeNav}
            aria-label="Primary navigation"
            textColor="inherit"
            indicatorColor="secondary"
            variant={isDesktop ? 'standard' : 'fullWidth'}
            sx={{ order: { xs: 3, md: 2 }, width: { xs: '100%', md: 'auto' } }}
          >
            {NAV_LINKS.map(({ to, label, Icon }) => (
              <Tab
                key={to}
                value={to}
                component={RouterLink}
                to={to}
                label={label}
                icon={<Icon fontSize="small" />}
                iconPosition="start"
                aria-current={activeNav === to ? 'page' : undefined}
              />
            ))}
          </Tabs>

          <Stack direction="row" spacing={0.5} sx={{ order: { xs: 2, md: 3 }, alignItems: 'center' }}>
            <Tooltip title="Open glossary (?)" disableFocusListener>
              <IconButton
                id="help-toggle"
                color="inherit"
                onClick={() => setGlossary(true)}
                aria-label="Open glossary"
              >
                <Badge badgeContent={glossary.length} color="secondary">
                  <HelpOutlineOutlinedIcon />
                </Badge>
              </IconButton>
            </Tooltip>
            <ThemeModeButton />
          </Stack>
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
                width: 300,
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
              <Box sx={{ width: 300 }} role="presentation">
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
          <Stack spacing={2}>
            <TextField
              size="small"
              fullWidth
              value={glossarySearch}
              onChange={(e) => setGlossarySearch(e.target.value)}
              placeholder="Filter glossary terms..."
              aria-label="Filter glossary terms"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />

            {filteredGlossary.length === 0 ? (
              <Alert severity="info">No glossary terms match "{glossarySearch}".</Alert>
            ) : (
              <List dense disablePadding>
                {filteredGlossary.map((item, idx) => (
                  <Fragment key={item.term}>
                    {idx > 0 && <Divider component="li" />}
                    <ListItem alignItems="flex-start" disableGutters>
                      <ListItemText
                        primary={item.term}
                        secondary={<RichText text={item.definition} />}
                      />
                    </ListItem>
                  </Fragment>
                ))}
              </List>
            )}
          </Stack>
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
