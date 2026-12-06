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
import { useTheme } from '@/components/ThemeProvider';
import { type CSSProperties, Fragment, type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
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
          {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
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
    <Sidebar variant="inset" collapsible="offcanvas">
      <SidebarHeader className="border-b px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <GraduationCap className="size-4 text-primary" aria-hidden="true" />
            <span className="truncate">{sidebarToggleText}</span>
          </div>
          <Button
            id="sidebar-close-btn"
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={closeMobile}
            aria-label={`Close ${sidebarToggleText}`}
            className="md:hidden"
          >
            <X className="size-4" />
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
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-b bg-background/95 px-4 py-2.5 backdrop-blur supports-backdrop-filter:bg-background/60 sm:px-6">
      <div className="flex items-center gap-2">
        {hasSidebar && (
          <Tooltip>
            <TooltipTrigger asChild>
              <SidebarTrigger id="sidebar-toggle-btn" />
            </TooltipTrigger>
            <TooltipContent>Toggle {sidebarToggleText} (⌘B)</TooltipContent>
          </Tooltip>
        )}
        <div className="flex items-center gap-2 font-semibold tracking-tight text-foreground">
          {!hasSidebar && <GraduationCap className="size-5 text-primary" aria-hidden="true" />}
          <span className="text-sm sm:text-base">Learning with AI</span>
        </div>
      </div>

      <nav
        aria-label="Primary navigation"
        className="order-3 flex w-full items-center gap-1 overflow-x-auto pt-1 md:order-2 md:w-auto md:pt-0"
      >
        {NAV_LINKS.map(({ to, label, Icon }) => {
          const active = pathname === to;
          return (
            <Button
              key={to}
              asChild
              size="sm"
              variant={active ? 'secondary' : 'ghost'}
              className="flex-1 md:flex-initial"
            >
              <Link to={to} aria-current={active ? 'page' : undefined}>
                <Icon aria-hidden="true" />
                <span>{label}</span>
              </Link>
            </Button>
          );
        })}
      </nav>

      <div className="order-2 flex items-center gap-1.5 md:order-3">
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
              <span className="hidden sm:inline">Glossary</span>
              <Badge variant="secondary" className="px-1.5 font-mono text-[11px] text-foreground">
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
    <div id="main-content" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {children}
    </div>
  );

  const glossaryModal = (
    <Dialog open={glossaryOpen} onOpenChange={setGlossary}>
      <DialogContent className="sm:max-w-lg" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle id="help-title">{glossaryTitle}</DialogTitle>
          <DialogDescription>Quick reference definitions for key concepts on this page.</DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={glossarySearch}
            onChange={(e) => setGlossarySearch(e.target.value)}
            placeholder="Filter glossary terms..."
            aria-label="Filter glossary terms"
            className="pl-8"
          />
        </div>

        <ScrollArea className="max-h-[55vh] pr-3">
          {filteredGlossary.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No glossary terms match "{glossarySearch}".
            </p>
          ) : (
            <dl className="space-y-3">
              {filteredGlossary.map((item, idx) => (
                <Fragment key={item.term}>
                  {idx > 0 && <Separator />}
                  <div className="space-y-1">
                    <dt className="font-mono text-xs font-semibold text-foreground">{item.term}</dt>
                    <dd className="text-sm leading-relaxed text-muted-foreground">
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
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-1.5 focus:text-sm focus:font-medium focus:text-primary-foreground"
        >
          Skip to content
        </a>

        <SidebarProvider
          id="shell"
          open={!sidebarCollapsed}
          onOpenChange={(nextOpen) => onSetSidebarCollapsed?.(!nextOpen)}
          style={{ '--sidebar-width': '18rem' } as CSSProperties}
          className={sidebarCollapsed ? 'sidebar-collapsed' : undefined}
        >
          <AppSidebar sidebarToggleText={sidebarToggleText} renderSidebar={renderSidebar} />
          <SidebarInset className="min-w-0">
            {topHeader}
            {mainBody}
          </SidebarInset>
        </SidebarProvider>

        {glossaryModal}
      </>
    );
  }

  return (
    <div id="shell" className="flex min-h-svh flex-col bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-1.5 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to content
      </a>
      {topHeader}
      <main className="flex-1">{mainBody}</main>
      {glossaryModal}
    </div>
  );
}
