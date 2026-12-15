import {
  BookOpen,
  BookText,
  CheckSquare,
  GraduationCap,
  MessageSquareMore,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { type CSSProperties, Fragment, type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '@/components/ThemeProvider';
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  ScrollArea,
  Separator,
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useSidebar,
} from '@/UI/UX';
import type { GlossaryItem } from '@/types';
import { RichText } from './RichText';

const NAV_LINKS = [
  { to: '/', label: 'Lesson', Icon: BookOpen },
  { to: '/mcq', label: 'MCQ', Icon: CheckSquare },
  { to: '/disposable', label: 'Scratchpad', Icon: MessageSquareMore },
];

export interface LayoutProps {
  glossaryTitle: string;
  glossary: GlossaryItem[];
  onGlossaryOpenChange?: (open: boolean) => void;
  hasSidebar?: boolean;
  sidebarCollapsed?: boolean;
  onSetSidebarCollapsed?: (collapsed: boolean) => void;
  sidebarToggleText?: string;
  renderSidebar?: (closeMobile: () => void) => ReactNode;
  children: ReactNode;
}

function ThemeModeButton() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const toggle = () => {
    setTheme(isDark ? 'light' : 'dark');
  };

  const label = `Switch to ${isDark ? 'light' : 'dark'} mode`;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" variant="outline" size="icon-sm" onClick={toggle} aria-label={label}>
          {isDark ? <Sun className="app-icon-sm" /> : <Moon className="app-icon-sm" />}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function AppSidebar({
  sidebarToggleText,
  renderSidebar,
}: {
  sidebarToggleText: string;
  renderSidebar: (closeMobile: () => void) => ReactNode;
}) {
  const { setOpenMobile } = useSidebar();
  const closeMobile = useCallback(() => setOpenMobile(false), [setOpenMobile]);

  return (
    <Sidebar variant="sidebar" collapsible="offcanvas">
      <SidebarHeader className="app-sidebar-header">
        <div className="app-sidebar-header-row">
          <div className="app-sidebar-title">
            <GraduationCap className="app-sidebar-title-icon" aria-hidden="true" />
            <span className="app-sidebar-title-text">{sidebarToggleText}</span>
          </div>
          <Button
            id="sidebar-close-btn"
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={closeMobile}
            aria-label={`Close ${sidebarToggleText}`}
            className="app-sidebar-close"
          >
            <X className="app-icon-sm" />
          </Button>
        </div>
      </SidebarHeader>
      <SidebarContent>{renderSidebar(closeMobile)}</SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}

export function Layout({
  glossaryTitle,
  glossary,
  onGlossaryOpenChange,
  hasSidebar = false,
  sidebarCollapsed = false,
  onSetSidebarCollapsed,
  sidebarToggleText = 'Topics',
  renderSidebar,
  children,
}: LayoutProps) {
  const { pathname } = useLocation();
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

  const filteredGlossary = useMemo(() => {
    const q = glossarySearch.trim().toLowerCase();
    if (!q) return glossary;
    return glossary.filter(
      (item) => item.term.toLowerCase().includes(q) || item.definition.toLowerCase().includes(q),
    );
  }, [glossary, glossarySearch]);

  const topHeader = (
    <header className="app-header">
      <div className="app-header-left">
        {hasSidebar && (
          <Tooltip>
            <TooltipTrigger asChild>
              <SidebarTrigger id="sidebar-toggle-btn" />
            </TooltipTrigger>
            <TooltipContent>Toggle {sidebarToggleText} (⌘B)</TooltipContent>
          </Tooltip>
        )}
        <div className="app-brand">
          {!hasSidebar && <GraduationCap className="app-brand-icon" aria-hidden="true" />}
          <span className="app-brand-title">Learning with AI</span>
        </div>
      </div>

      <nav aria-label="Primary navigation" className="app-nav">
        {NAV_LINKS.map(({ to, label, Icon }) => {
          const active = pathname === to;
          return (
            <Button
              key={to}
              asChild
              size="sm"
              variant={active ? 'secondary' : 'ghost'}
              className="app-nav-link"
            >
              <Link to={to} aria-current={active ? 'page' : undefined}>
                <Icon aria-hidden="true" />
                <span>{label}</span>
              </Link>
            </Button>
          );
        })}
      </nav>

      <div className="app-header-actions">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              id="help-toggle"
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setGlossary(true)}
              aria-label="Open glossary"
            >
              <BookText aria-hidden="true" />
              <span className="app-glossary-label">Glossary</span>
              <Badge variant="secondary" className="app-glossary-count">
                {glossary.length}
              </Badge>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Open glossary (?)</TooltipContent>
        </Tooltip>
        <ThemeModeButton />
      </div>
    </header>
  );

  const mainBody = (
    <div id="main-content" className="app-main-body">
      {children}
    </div>
  );

  const glossaryModal = (
    <Dialog open={glossaryOpen} onOpenChange={setGlossary}>
      <DialogContent className="app-glossary-dialog" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle id="help-title">{glossaryTitle}</DialogTitle>
          <DialogDescription>Quick reference definitions for key concepts on this page.</DialogDescription>
        </DialogHeader>

        <div className="app-glossary-search-wrap">
          <Search className="app-glossary-search-icon" aria-hidden="true" />
          <Input
            value={glossarySearch}
            onChange={(e) => setGlossarySearch(e.target.value)}
            placeholder="Filter glossary terms..."
            aria-label="Filter glossary terms"
            className="app-glossary-search-input"
          />
        </div>

        <ScrollArea className="app-glossary-scroll">
          {filteredGlossary.length === 0 ? (
            <p className="app-glossary-empty">
              No glossary terms match "{glossarySearch}".
            </p>
          ) : (
            <dl className="app-glossary-list">
              {filteredGlossary.map((item, idx) => (
                <Fragment key={item.term}>
                  {idx > 0 && <Separator />}
                  <div className="app-glossary-item">
                    <dt className="app-glossary-term">{item.term}</dt>
                    <dd className="app-glossary-def">
                      <RichText text={item.definition} />
                    </dd>
                  </div>
                </Fragment>
              ))}
            </dl>
          )}
        </ScrollArea>

        <DialogFooter>
          <Button id="help-close" type="button" variant="outline" onClick={() => setGlossary(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  if (hasSidebar && renderSidebar) {
    return (
      <>
        <a href="#main-content" className="app-skip-link">
          Skip to content
        </a>

        <SidebarProvider
          id="shell"
          open={!sidebarCollapsed}
          onOpenChange={(nextOpen) => onSetSidebarCollapsed?.(!nextOpen)}
          style={{ '--sidebar-width': 'clamp(23.5rem, 26.5vw, 27rem)' } as CSSProperties}
          className={sidebarCollapsed ? 'sidebar-collapsed' : undefined}
        >
          <AppSidebar sidebarToggleText={sidebarToggleText} renderSidebar={renderSidebar} />
          <SidebarInset>
            {topHeader}
            {mainBody}
          </SidebarInset>
        </SidebarProvider>

        {glossaryModal}
      </>
    );
  }

  return (
    <div id="shell" className="app-shell-nosidebar">
      <a href="#main-content" className="app-skip-link">
        Skip to content
      </a>
      {topHeader}
      <main className="app-main-flex">{mainBody}</main>
      {glossaryModal}
    </div>
  );
}
