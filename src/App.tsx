import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AudioLines,
  BookOpen,
  ChartColumnIncreasing,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Eye,
  Info,
  Layers,
  LayoutGrid,
  Menu,
  MessagesSquare,
  RotateCcw,
  UserRound,
  X,
} from 'lucide-react';
import { AboutDrawer } from './components/AboutDrawer';
import { AccountView } from './components/account/AccountView';
import { GuideDock } from './components/GuideDock';
import { HomeView } from './components/home/HomeView';
import { PreviewView } from './components/preview/PreviewView';
import { RehearsalView } from './components/rehearsal/RehearsalView';
import { ReviewView } from './components/review/ReviewView';
import { StudioView } from './components/studio/StudioView';
import { FeedbackProvider, useFeedback } from './components/ui/feedback';
import { Modal } from './components/ui/Modal';
import { Button, Tag } from './components/ui/primitives';
import { SELLER_PROFILES } from './fixtures/account';
import { cn } from './lib/cn';
import { isWorkedExample, workedExampleUrl } from './lib/example';
import { createExampleStorage } from './state/example';
import { useMediaQuery } from './lib/hooks';
import { formatTime } from './lib/format';
import { startAnalytics, trackView } from './lib/analytics';
import { VIEWS, hrefFor, useHashRoute, type ViewId } from './lib/router';
import type { SellerProfileId } from './types';
import './styles/shell.css';
import { programProgress } from './rules/learner';
import { currentStep } from './rules/sellerRubric';
import { evaluateSuggestions } from './rules/tailoring';
import { DataProvider } from './state/data';
import { PRIMARY_RECOMMENDATION_ID } from './state/reducer';
import { StoreProvider, useStore } from './state/store';

export function App() {
  const [exampleStorage] = useState(() => (isWorkedExample() ? createExampleStorage() : undefined));
  return (
    <StoreProvider storage={exampleStorage}>
      <FeedbackProvider>
        <DataProvider>
          <Shell />
        </DataProvider>
      </FeedbackProvider>
    </StoreProvider>
  );
}

const VIEW_TITLE: Record<ViewId, string> = {
  home: 'Field overview',
  account: 'Read the signal',
  rehearsal: 'Rehearse the conversation',
  studio: 'Build the plan',
  preview: 'Customer preview',
  review: 'Prove the change',
};

const NAV_ITEMS = {
  account: { label: 'Read the signal', icon: AudioLines },
  rehearsal: { label: 'Rehearsal room', icon: MessagesSquare },
  studio: { label: 'Plan studio', icon: Layers },
  preview: { label: 'Customer preview', icon: Eye },
  review: { label: 'Impact review', icon: ChartColumnIncreasing },
};

function Brand() {
  return (
    <a href={hrefFor('home')} className="fw-brand">
      <svg className="fw-brand-mark" viewBox="0 0 40 40" fill="none" aria-hidden="true">
        {/* Three contour lines around a summit. The summit is the one accent. */}
        <rect width="40" height="40" rx="11" fill="#141413" />
        <g stroke="#faf9f5" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M7 27.5c-1.1-4.4 3.6-6.3 5.4-11.1S16.2 7.5 21.3 8s4.7 4.9 8.3 8.8 5.5 6.7 2.4 10.3-6.6 1.1-12.1 3.2S8.1 32 7 27.5Z" />
          <path d="M11.4 26c-1.7-2.5 2.9-5.1 4.2-9.4s3.4-6.1 6.1-5.2 3.5 5 6.5 8.2 3.3 6.7-.6 7.1-6 .3-9.4 1.4-5.9.3-6.8-2.1Z" />
          <path stroke="#d97757" d="M16.1 23.4c-.3-1.7 2-3.5 2.7-6.3s2.4-3.3 3.9-.2 4.8 5.3 3.8 6.9-3.4.3-6 .9-4.1 1-4.4-1.3Z" />
        </g>
      </svg>
      <span className="fw-brand-type">
        <strong>Fieldwork</strong>
        <small>Practice studio</small>
      </span>
      <span className="sr-only">home</span>
    </a>
  );
}

function GuideSteps({ view, progress, compact = false }: { view: ViewId; progress: Record<ViewId, boolean>; compact?: boolean }) {
  return (
    <nav aria-label="Guide steps" className={cn('fw-journey-nav', compact && 'fw-journey-nav-compact')}>
      <ol>
        {VIEWS.map((step) => {
          const { label, icon: Icon } = NAV_ITEMS[step.id];
          return (
            <li key={step.id}>
              <a
                href={hrefFor(step.id)}
                aria-current={view === step.id ? 'page' : undefined}
                className="fw-nav-link"
                data-testid={`nav-${step.id}`}
              >
                {!compact && <Icon size={17} strokeWidth={1.7} aria-hidden="true" />}
                <span>{compact ? step.label : label}</span>
                {!compact && (
                  <span className={cn('fw-step-id', progress[step.id] && 'fw-step-done')} aria-hidden="true">
                    {progress[step.id] ? <Check size={12} /> : String(step.step).padStart(2, '0')}
                  </span>
                )}
                {progress[step.id] && <span className="sr-only">, progress recorded</span>}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function ProfileControl() {
  const { state, dispatch } = useStore();
  const { announce } = useFeedback();
  const profile = SELLER_PROFILES[state.sellerProfileId];
  return (
    <label className="fw-profile-control" title={`Practice as ${profile.role}, ${profile.tenureLabel}`}>
      <UserRound size={15} strokeWidth={1.7} aria-hidden="true" />
      <span aria-hidden="true">{profile.shortRole}</span>
      <ChevronDown size={13} strokeWidth={1.6} aria-hidden="true" />
      <select
        aria-label="Workspace practice profile"
        value={profile.id}
        onChange={(event) => {
          const profileId = event.target.value as SellerProfileId;
          const next = SELLER_PROFILES[profileId];
          dispatch({ type: 'profile/set', profileId });
          announce(`Guidance updated for ${next.role}, ${next.tenureLabel}.`);
        }}
      >
        {Object.values(SELLER_PROFILES).map((seller) => (
          <option key={seller.id} value={seller.id}>
            {seller.role}, {seller.tenureLabel}
          </option>
        ))}
      </select>
    </label>
  );
}

function SessionTools({ about, reset }: { about: () => void; reset: () => void }) {
  return (
    <div className="fw-tools">
      <button type="button" onClick={about} data-testid="open-about">
        <Info size={16} aria-hidden="true" />
        About this prototype
      </button>
      <button type="button" onClick={reset} data-testid="open-reset">
        <RotateCcw size={15} aria-hidden="true" />
        Reset workspace
      </button>
    </div>
  );
}

function Shell() {
  const { route, navigate } = useHashRoute();
  const { state, save, reset, dispatch } = useStore();
  const { announce, toast, dismissToast } = useFeedback();
  const [aboutOpen, setAboutOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [issueDismissed, setIssueDismissed] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const compact = useMediaQuery('(max-width: 850px)');
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!compact) setMenuOpen(false);
  }, [compact]);

  // Keep the document title, scroll position and focus predictable on navigation.
  const firstRender = useRef(true);
  useEffect(() => {
    document.title = `${VIEW_TITLE[route.view]} | Fieldwork`;
    if (firstRender.current) {
      firstRender.current = false;
      startAnalytics();
      return;
    }
    trackView(`/${route.view}`);
    window.scrollTo({ top: 0 });
    mainRef.current?.focus({ preventScroll: true });
    dismissToast();
  }, [route.view, dismissToast]);

  // Focus mode only exists inside the customer preview.
  useEffect(() => {
    if (route.view !== 'preview' && focusMode) setFocusMode(false);
  }, [route.view, focusMode]);

  const progress = useMemo(() => {
    const suggestions = evaluateSuggestions(state.program, state.dismissedSuggestions);
    return {
      account: Boolean(state.decisions[PRIMARY_RECOMMENDATION_ID]),
      rehearsal: currentStep(state.rehearsal, state.sellerProfileId) === 'done',
      studio: state.constraint !== null && suggestions.every((s) => s.status !== 'pending'),
      preview: programProgress(state.program, state.attempts).attempted > 0,
      review: false,
      home: false,
    } satisfies Record<ViewId, boolean>;
  }, [state]);

  const chromeHidden = focusMode && route.view === 'preview';

  return (
    <GuideDock view={route.view} hidden={chromeHidden}>
      <div className={cn('fw-shell', chromeHidden && 'fw-shell-focus')}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[80] focus:rounded-sm focus:bg-ink focus:px-3 focus:py-2 focus:text-canvas"
          onClick={(event) => {
            event.preventDefault();
            mainRef.current?.focus();
          }}
        >
          Skip to content
        </a>

        {!chromeHidden && !compact && (
          <aside className="fw-sidebar" aria-label="Fieldwork workspace">
            <div className="fw-sidebar-identity">
              <Brand />
            </div>
            <div className="fw-sidebar-nav">
              <p className="fw-menu-label">Workspace</p>
              <a
                href={hrefFor('home')}
                className="fw-nav-link fw-overview-link"
                data-testid="nav-home"
                aria-current={route.view === 'home' ? 'page' : undefined}
              >
                <LayoutGrid size={17} strokeWidth={1.7} aria-hidden="true" />
                Field overview
              </a>
              <p className="fw-menu-label fw-journey-label">Practice journey</p>
              <GuideSteps view={route.view} progress={progress} />
            </div>
            <div className="fw-sidebar-foot">
              <SessionTools about={() => setAboutOpen(true)} reset={() => setResetOpen(true)} />
              <div className="fw-signature">
                <span className="fw-initials" aria-hidden="true">
                  SG
                </span>
                <span>
                  <strong>Sean Gillespie</strong>
                  <small>Prototype author</small>
                </span>
              </div>
            </div>
          </aside>
        )}

        <div className="fw-workspace">
          {!chromeHidden &&
            (compact ? (
              <header className="fw-mobile-header">
                <div className="fw-mobile-head">
                  <Brand />
                  <div className="fw-mobile-actions">
                    <span className="fw-demo">
                      <i />
                      Synthetic demo
                    </span>
                    <button
                      type="button"
                      className="fw-menu-toggle"
                      aria-label="Open workspace menu"
                      aria-expanded={menuOpen}
                      onClick={() => setMenuOpen(true)}
                    >
                      <Menu size={20} />
                    </button>
                  </div>
                </div>
                <GuideSteps view={route.view} progress={progress} compact />
              </header>
            ) : (
              <header className="fw-topbar">
                <nav className="fw-crumbs" aria-label="Breadcrumb">
                  <BookOpen size={15} strokeWidth={1.65} aria-hidden="true" />
                  <a href={hrefFor('home')}>Workspace</a>
                  <ChevronRight size={12} strokeWidth={1.6} aria-hidden="true" />
                  <span aria-current="page">{route.view === 'home' ? 'Field overview' : NAV_ITEMS[route.view].label}</span>
                </nav>
                <div className="fw-top-actions">
                  <span className="fw-demo" title="Synthetic customer data and scripted coaching">
                    <i />
                    Demo · synthetic customer data
                  </span>
                  <span className="fw-top-separator" aria-hidden="true" />
                  <ProfileControl />
                </div>
              </header>
            ))}

          {save.issue === 'corrupt' && !issueDismissed && !chromeHidden && (
            <div className="border-b border-rule bg-ochre-wash">
              <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-2 text-[13px] text-ochre-deep sm:px-6">
                <p className="flex items-center gap-2">
                  <CircleAlert size={15} aria-hidden="true" />
                  Saved data from an earlier version could not be read, so the demo started fresh.
                </p>
                <button type="button" aria-label="Dismiss notice" className="rounded-sm p-1" onClick={() => setIssueDismissed(true)}>
                  <X size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {isWorkedExample() && (
            <aside className="fw-example-notice" aria-label="Worked example">
              <span>
                <strong>Worked example</strong> A sample rehearsal, revised plan and learner attempt.
              </span>
              <a href={workedExampleUrl(false)}>
                Return to my workspace <span aria-hidden="true">↗</span>
              </a>
            </aside>
          )}

          <main id="main" ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
            {route.view === 'home' && <HomeView />}
            {route.view === 'account' && <AccountView />}
            {route.view === 'rehearsal' && <RehearsalView />}
            {route.view === 'studio' && <StudioView />}
            {route.view === 'preview' && (
              <PreviewView
                lessonId={route.param}
                onSelectLesson={(id) => navigate('preview', id)}
                focusMode={focusMode}
                onFocusMode={setFocusMode}
              />
            )}
            {route.view === 'review' && <ReviewView />}
          </main>

          {!chromeHidden && (
            <footer className="fw-footer">
              <div>
                <p>Independent portfolio concept by Sean Gillespie</p>
                <p>Scenario coaching, with scripted sponsor conversations</p>
              </div>
              {isWorkedExample() ? (
                <span className="meta">Example changes last until refresh.</span>
              ) : (
                <SaveIndicator mode={save.mode} savedAt={save.savedAt} />
              )}
            </footer>
          )}
        </div>

        <Modal open={compact && menuOpen && !chromeHidden} onClose={() => setMenuOpen(false)} width="sm" title="Workspace menu">
          <div className="fw-mobile-menu">
            <a className="fw-nav-link" href={hrefFor('home')} onClick={() => setMenuOpen(false)} data-testid="nav-home">
              <LayoutGrid size={16} />
              Field overview
            </a>
            <div className="fw-mobile-profile">
              <span>Practice profile</span>
              <ProfileControl />
            </div>
            <SessionTools
              about={() => {
                setMenuOpen(false);
                setAboutOpen(true);
              }}
              reset={() => {
                setMenuOpen(false);
                setResetOpen(true);
              }}
            />
          </div>
        </Modal>
        <AboutDrawer open={aboutOpen} onClose={() => setAboutOpen(false)} />

        <Modal
          open={resetOpen}
          onClose={() => setResetOpen(false)}
          variant="dialog"
          width="sm"
          title={isWorkedExample() ? 'Restore the worked example?' : 'Reset the demo?'}
          eyebrow={isWorkedExample() ? 'Sample session' : 'Local data only'}
          testId="reset-dialog"
          footer={
            <>
              <Button variant="ghost" onClick={() => setResetOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="secondary"
                data-testid="reset-program"
                onClick={() => {
                  dispatch({ type: 'program/reset' });
                  setResetOpen(false);
                  toast({ message: 'The program is back to its starting version.' });
                  announce('The program was reset to its starting version.');
                }}
              >
                Reset program only
              </Button>
              <Button
                variant="accent"
                data-testid="reset-everything"
                onClick={() => {
                  if (isWorkedExample()) {
                    window.history.replaceState(null, '', workedExampleUrl(true));
                    window.location.reload();
                    return;
                  }
                  reset();
                  setResetOpen(false);
                  navigate('home');
                  // Navigation clears toasts, so show this one after the view has changed.
                  window.setTimeout(() => toast({ message: 'Demo reset. Everything is back to the default.' }), 120);
                  announce('The demo was reset.');
                }}
              >
                {isWorkedExample() ? 'Restore example' : 'Reset everything'}
              </Button>
            </>
          }
        >
          <p className="text-[14px] leading-relaxed">
            {isWorkedExample()
              ? 'Restore the sample rehearsal, plan revisions and learner attempt supplied with this example.'
              : 'Resetting everything clears the recommendation, rehearsal choices, program edits and practice attempts saved in this browser.'}
          </p>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-2">
            Resetting the program only restores the four starting lessons and keeps the rest.
          </p>
        </Modal>
      </div>
    </GuideDock>
  );
}

function SaveIndicator({ mode, savedAt }: { mode: 'local' | 'memory'; savedAt: string | null }) {
  if (mode === 'memory') {
    return (
      <Tag tone="ochre" title="Browser storage is blocked or unavailable." className="normal-case">
        <CircleAlert size={11} aria-hidden="true" />
        <span data-testid="save-status">Not saved to this browser. Changes last until this tab closes</span>
      </Tag>
    );
  }
  return (
    <span className="meta text-[11px]" data-testid="save-status">
      {savedAt ? `Saved in this browser at ${formatTime(savedAt)}` : 'Changes save in this browser'}
    </span>
  );
}
