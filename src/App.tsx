import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sun, Moon } from 'lucide-react';
import { Header } from './components/Header';
import { VerticalDock } from './components/VerticalDock';
import { MobileBottomNav } from './components/MobileBottomNav';
import { HeroSection } from './components/HeroSection';
import { VerseCard } from './components/VerseCard';
import { FeatureGrid } from './components/FeatureGrid';
import { AppPreviewSection } from './components/AppPreviewSection';
import { TrustHighlightsSection } from './components/TrustHighlightsSection';
import { DonorReviewsSection } from './components/DonorReviewsSection';
import { FooterSection } from './components/FooterSection';
import { LoginPage } from './components/LoginPage';
import { HomePage } from './components/HomePage';
import { PrayerPage } from './components/PrayerPage';
import { QuranPage } from './components/QuranPage';
import { FastingPage } from './components/FastingPage';
import { FaithPage } from './components/FaithPage';
import { LibraryPage } from './components/LibraryPage';
import { MonthlyPrayerCalendarView } from './components/MonthlyPrayerCalendarView';
import { WelcomeWalkthrough } from './components/WelcomeWalkthrough';
import { FloatingInteractiveWidgets } from './components/FloatingInteractiveWidgets';
import { FloatingThemeButton } from './components/FloatingThemeButton';
import { FloatingStudioPodcastButtons } from './components/FloatingStudioPodcastButtons';
import { PrayerGuideModal } from './components/PrayerGuideModal';
import { QuranModal } from './components/QuranModal';
import { QiblaModal } from './components/QiblaModal';
import { DhikrModal } from './components/DhikrModal';
import { PrayerTimeSettingsModal, PrayerOffsets } from './components/PrayerTimeSettingsModal';
import { DonationModal } from './components/DonationModal';
import { GuestAccountReminderToast } from './components/GuestAccountReminderToast';
import { AdhanAlertModal } from './components/AdhanAlertModal';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import {
  MobileVerseVideoStudio,
  StudioDraftOpenRequest,
} from './components/MobileVerseVideoStudio';
import { StudioVideosHubModal } from './components/StudioVideosHubModal';
import { VideoPlansModal } from './components/VideoPlansModal';
import { PodcastStudioModal } from './components/PodcastStudioModal';
import { ReportIssueModal } from './components/ReportIssueModal';
import {
  supabase,
  hasUserDonatedLocally,
  checkUserHasDonated,
  syncConnectedAccountToBackend,
  syncAllLocalTablesToSupabase,
  SubscriptionStatusDTO,
  fetchMySubscription,
  sendAnalyticsHeartbeat,
} from './lib/supabase';
import { isSuperAdminEmail } from './utils/subscriptionPlans';
import { CITIES, METHODS, RECITERS, getLiveCityWithRealPrayers } from './data/islamicData';
import { CityData, Method, Reciter, UserProfile } from './types';
import {
  GREEN_HERO_BACKGROUNDS,
  WHITE_HERO_BACKGROUNDS,
  ALL_HERO_BACKGROUNDS,
  DEFAULT_GIRL_HERO_BG,
} from './utils/heroBackgrounds';
import { pullAndMergeCloudSync, pushSettingToCloud } from './utils/prayerTrackerUtils';
import { BackgroundVideoExportBar } from './components/BackgroundVideoExportBar';
import { initBackgroundExportLifecycle } from './utils/backgroundVideoExportManager';

export default function App() {
  const [selectedCity, setSelectedCity] = useState<CityData>(() => {
    try {
      const saved = localStorage.getItem('sanctuaire_selected_city');
      if (saved) {
        const parsed = JSON.parse(saved);
        const found = CITIES.find((c) => c.id === parsed.id || (c.name === parsed.name && c.country === parsed.country));
        if (found) return found;
      }
    } catch (e) {
      // ignore
    }
    const dakar = CITIES.find((c) => c.id === 'dakar');
    return dakar || CITIES[0];
  });

  const handleSelectCity = (city: CityData) => {
    setSelectedCity(city);
    try {
      const serialized = JSON.stringify(city);
      localStorage.setItem('sanctuaire_selected_city', serialized);
      pushSettingToCloud('sanctuaire_selected_city', serialized);
    } catch (e) {
      // ignore
    }
  };
  const [selectedMethod, setSelectedMethod] = useState<Method>(() => {
    try {
      const saved = localStorage.getItem('sanctuaire_selected_method');
      if (saved) {
        const found = METHODS.find((m) => m.id === saved);
        if (found) return found;
      }
    } catch {
      // ignore
    }
    return METHODS[0];
  });

  const handleSelectMethod = (method: Method) => {
    setSelectedMethod(method);
    try {
      localStorage.setItem('sanctuaire_selected_method', method.id);
      pushSettingToCloud('sanctuaire_selected_method', method.id);
    } catch {
      // ignore
    }
  };

  // Live accurate astronomical prayer times for the selected city for today
  const liveSelectedCity = useMemo(() => {
    return getLiveCityWithRealPrayers(selectedCity, new Date(), selectedMethod.id);
  }, [selectedCity, selectedMethod.id]);

  const [selectedReciter, setSelectedReciter] = useState<Reciter>(() => {
    try {
      const saved = localStorage.getItem('sanctuaire_selected_reciter');
      if (saved) {
        const found = RECITERS.find((r) => r.id === saved);
        if (found) return found;
      }
    } catch {
      // ignore
    }
    return RECITERS[0];
  });

  const handleSelectReciter = (reciter: Reciter) => {
    setSelectedReciter(reciter);
    try {
      localStorage.setItem('sanctuaire_selected_reciter', reciter.id);
      pushSettingToCloud('sanctuaire_selected_reciter', reciter.id);
    } catch {
      // ignore
    }
  };

  const [activePrayerKey, setActivePrayerKey] = useState<'F' | 'D' | 'A' | 'M' | 'I'>('A');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sanctuaire_dark_mode');
      if (saved === 'false') return false;
      return true;
    } catch {
      return true;
    }
  });

  const handleToggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sanctuaire_dark_mode', String(next));
        pushSettingToCloud('sanctuaire_dark_mode', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };
  const [heroBgIndex, setHeroBgIndex] = useState<number>(0);
  const [prevHeroBgId, setPrevHeroBgId] = useState<string | null>(null);

  const activeHeroList = isDarkMode ? GREEN_HERO_BACKGROUNDS : WHITE_HERO_BACKGROUNDS;
  const currentHeroBg =
    activeHeroList[heroBgIndex % activeHeroList.length] || DEFAULT_GIRL_HERO_BG;

  useEffect(() => {
    initBackgroundExportLifecycle();
  }, []);

  // Rotate landing hero background every 10 seconds smoothly and naturally
  useEffect(() => {
    const interval = setInterval(() => {
      setHeroBgIndex((prev) => {
        const list = isDarkMode ? GREEN_HERO_BACKGROUNDS : WHITE_HERO_BACKGROUNDS;
        const currItem = list[prev % list.length];
        if (currItem) {
          setPrevHeroBgId(currItem.id);
        }
        return prev + 1;
      });
    }, 10000);
    return () => clearInterval(interval);
  }, [isDarkMode]);

  // Page Routing State: 'landing', 'login', 'home', 'prayer', 'quran', 'fasting', 'faith', 'library', 'calendar', 'admin'
  const [currentView, setCurrentView] = useState<'landing' | 'login' | 'home' | 'prayer' | 'quran' | 'fasting' | 'faith' | 'library' | 'calendar' | 'admin'>('landing');
  const [selectedSurahForPage, setSelectedSurahForPage] = useState<number | undefined>(undefined);
  const [startInCinematicForQuran, setStartInCinematicForQuran] = useState<boolean>(false);
  const [selectedBookIdForReader, setSelectedBookIdForReader] = useState<string | undefined>(undefined);
  const [isReadingBook, setIsReadingBook] = useState<boolean>(false);

  // User Authentication State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('sanctuaire_user');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return null;
  });

  // Welcome Walkthrough State
  const [showWelcomeWalkthrough, setShowWelcomeWalkthrough] = useState<boolean>(false);
  const [isRegisteredWelcome, setIsRegisteredWelcome] = useState<boolean>(false);
  const [welcomeMode, setWelcomeMode] = useState<'onboarding' | 'welcome_back'>('onboarding');

  // Modal States
  const [isPrayerGuideOpen, setIsPrayerGuideOpen] = useState<boolean>(false);
  const [isQuranOpen, setIsQuranOpen] = useState<boolean>(false);
  const [isQiblaOpen, setIsQiblaOpen] = useState<boolean>(false);
  const [isDhikrOpen, setIsDhikrOpen] = useState<boolean>(false);
  const [isPrayerSettingsOpen, setIsPrayerSettingsOpen] = useState<boolean>(false);
  const [isDonationOpen, setIsDonationOpen] = useState<boolean>(false);
  const [isAdhanModalOpen, setIsAdhanModalOpen] = useState<boolean>(false);
  const [isVideoStudioHubOpen, setIsVideoStudioHubOpen] = useState<boolean>(false);
  const [isVideoStudioOpen, setIsVideoStudioOpen] = useState<boolean>(false);
  const [studioDraftRequest, setStudioDraftRequest] = useState<StudioDraftOpenRequest | null>(null);
  const [isVideoPlansOpen, setIsVideoPlansOpen] = useState<boolean>(false);
  const [isPodcastStudioOpen, setIsPodcastStudioOpen] = useState<boolean>(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatusDTO | null>(null);

  // =========================================================================
  // MOBILE HARDWARE BACK BUTTON (popstate) & EDGE SWIPE BACK GESTURE SUPPORT
  // Prevents the phone's back button or swipe gesture from exiting the site
  // and instead navigates back step-by-step through modals, books, and pages.
  // =========================================================================
  const isHandlingPopStateRef = React.useRef<boolean>(false);
  const lastBackActionTimeRef = React.useRef<number>(0);
  const navStateRef = React.useRef({
    currentView,
    isReadingBook,
    isPrayerGuideOpen,
    isQuranOpen,
    isQiblaOpen,
    isDhikrOpen,
    isPrayerSettingsOpen,
    isDonationOpen,
    isAdhanModalOpen,
    isVideoStudioHubOpen,
    isVideoStudioOpen,
    isVideoPlansOpen,
    isPodcastStudioOpen,
    isReportModalOpen,
    showWelcomeWalkthrough,
  });

  useEffect(() => {
    navStateRef.current = {
      currentView,
      isReadingBook,
      isPrayerGuideOpen,
      isQuranOpen,
      isQiblaOpen,
      isDhikrOpen,
      isPrayerSettingsOpen,
      isDonationOpen,
      isAdhanModalOpen,
      isVideoStudioHubOpen,
      isVideoStudioOpen,
      isVideoPlansOpen,
      isPodcastStudioOpen,
      isReportModalOpen,
      showWelcomeWalkthrough,
    };
  }, [
    currentView,
    isReadingBook,
    isPrayerGuideOpen,
    isQuranOpen,
    isQiblaOpen,
    isDhikrOpen,
    isPrayerSettingsOpen,
    isDonationOpen,
    isAdhanModalOpen,
    isVideoStudioHubOpen,
    isVideoStudioOpen,
    isVideoPlansOpen,
    isPodcastStudioOpen,
    isReportModalOpen,
    showWelcomeWalkthrough,
  ]);

  // Push history entry whenever user opens a view, modal, or book so phone back button stays in-app
  useEffect(() => {
    if (isHandlingPopStateRef.current) {
      isHandlingPopStateRef.current = false;
      return;
    }
    try {
      window.history.pushState(
        {
          sanctuaire: true,
          view: currentView,
          isReadingBook,
          hasModal:
            isPrayerGuideOpen ||
            isQuranOpen ||
            isQiblaOpen ||
            isDhikrOpen ||
            isPrayerSettingsOpen ||
            isDonationOpen ||
            isAdhanModalOpen ||
            isVideoStudioHubOpen ||
            isVideoStudioOpen ||
            isVideoPlansOpen ||
            isPodcastStudioOpen ||
            isReportModalOpen ||
            showWelcomeWalkthrough,
        },
        ''
      );
    } catch {
      // ignore history errors in restricted frames
    }
  }, [
    currentView,
    isReadingBook,
    isPrayerGuideOpen,
    isQuranOpen,
    isQiblaOpen,
    isDhikrOpen,
    isPrayerSettingsOpen,
    isDonationOpen,
    isAdhanModalOpen,
    isVideoStudioHubOpen,
    isVideoStudioOpen,
    isVideoPlansOpen,
    isPodcastStudioOpen,
    isReportModalOpen,
    showWelcomeWalkthrough,
  ]);

  useEffect(() => {
    // Initialize root guard state on mount so first back gesture doesn't exit the browser
    try {
      window.history.replaceState({ sanctuaireRoot: true, view: 'landing' }, '');
      window.history.pushState({ sanctuaireGuard: true, view: 'landing' }, '');
    } catch {
      // ignore
    }

    const performInAppStepBack = (): boolean => {
      const now = Date.now();
      if (now - lastBackActionTimeRef.current < 180) return true;
      lastBackActionTimeRef.current = now;

      const s = navStateRef.current;

      // 1. Close mobile drawers / bottom sheets first
      if ((window as any).__sanctuaireOverlayOpen || (window as any).__sanctuaireMoreOpen) {
        window.dispatchEvent(new Event('sanctuaire-close-overlays'));
        return true;
      }

      // 2. Close active global modals
      if (s.isReportModalOpen) {
        setIsReportModalOpen(false);
        return true;
      }
      if (s.isPodcastStudioOpen) {
        setIsPodcastStudioOpen(false);
        return true;
      }
      if (s.isVideoPlansOpen) {
        setIsVideoPlansOpen(false);
        return true;
      }
      if (s.isVideoStudioOpen) {
        setIsVideoStudioOpen(false);
        return true;
      }
      if (s.isVideoStudioHubOpen) {
        setIsVideoStudioHubOpen(false);
        window.dispatchEvent(new Event('sanctuaire-studio-hub-closed'));
        return true;
      }
      if (s.isAdhanModalOpen) {
        setIsAdhanModalOpen(false);
        return true;
      }
      if (s.isDonationOpen) {
        setIsDonationOpen(false);
        return true;
      }
      if (s.isPrayerSettingsOpen) {
        setIsPrayerSettingsOpen(false);
        return true;
      }
      if (s.isDhikrOpen) {
        setIsDhikrOpen(false);
        return true;
      }
      if (s.isQiblaOpen) {
        setIsQiblaOpen(false);
        return true;
      }
      if (s.isQuranOpen) {
        setIsQuranOpen(false);
        return true;
      }
      if (s.isPrayerGuideOpen) {
        setIsPrayerGuideOpen(false);
        return true;
      }
      if (s.showWelcomeWalkthrough) {
        setShowWelcomeWalkthrough(false);
        return true;
      }

      // 4. If reading a book inside LibraryPage, return to library catalogue
      if (s.isReadingBook) {
        window.dispatchEvent(new Event('sanctuaire-close-book'));
        setIsReadingBook(false);
        return true;
      }

      // 4. If on a feature page, return to Home dashboard
      if (
        s.currentView === 'prayer' ||
        s.currentView === 'quran' ||
        s.currentView === 'fasting' ||
        s.currentView === 'faith' ||
        s.currentView === 'library' ||
        s.currentView === 'calendar' ||
        s.currentView === 'admin'
      ) {
        setCurrentView('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }

      // 5. If on Home or Login, return to Landing page
      if (s.currentView === 'home' || s.currentView === 'login') {
        setCurrentView('landing');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }

      return false;
    };

    const handlePopState = () => {
      isHandlingPopStateRef.current = true;
      performInAppStepBack();
      // Keep a guard entry in history so subsequent back taps never exit the browser unexpectedly
      try {
        window.history.pushState(
          { sanctuaireGuard: true, view: navStateRef.current.currentView },
          ''
        );
      } catch {
        // ignore
      }
    };

    // Touch edge-swipe back detector (left-edge swipe right) for mobile browsers that don't fire popstate on swipe
    let touchStartX = 0;
    let touchStartY = 0;
    let isEdgeTouch = false;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) {
        isEdgeTouch = false;
        return;
      }
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      // Trigger when starting swipe near left edge (<= 32px)
      isEdgeTouch = touchStartX <= 32;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!isEdgeTouch || e.changedTouches.length !== 1) return;
      isEdgeTouch = false;
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      const deltaY = Math.abs(e.changedTouches[0].clientY - touchStartY);
      if (deltaX >= 80 && deltaY < 55) {
        performInAppStepBack();
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  // Track whether the logged-in user has made at least 1 donation
  const [hasMadeDonation, setHasMadeDonation] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sanctuaire_user');
      const parsedUser = saved ? JSON.parse(saved) : null;
      return hasUserDonatedLocally(parsedUser);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    let isMounted = true;

    const verifyDonationStatus = async () => {
      if (!currentUser) {
        if (isMounted) setHasMadeDonation(false);
        return;
      }
      // Instant local check first
      const localResult = hasUserDonatedLocally(currentUser);
      if (localResult && isMounted) {
        setHasMadeDonation(true);
      }
      // Also verify with Supabase donations table
      const remoteResult = await checkUserHasDonated(currentUser);
      if (isMounted) {
        setHasMadeDonation(remoteResult);
      }
    };

    verifyDonationStatus();

    const handleDonationEvent = () => {
      verifyDonationStatus();
    };

    window.addEventListener('sanctuaire-donation-updated', handleDonationEvent);
    return () => {
      isMounted = false;
      window.removeEventListener('sanctuaire-donation-updated', handleDonationEvent);
    };
  }, [currentUser, isDonationOpen]);

  const canAccessLibrary = Boolean(currentUser && hasMadeDonation);

  const refreshSubscription = React.useCallback(async () => {
    if (!currentUser?.email) {
      setSubscriptionStatus(null);
      return;
    }
    const status = await fetchMySubscription(currentUser.email);
    if (status) {
      setSubscriptionStatus(status);
    }
  }, [currentUser?.email]);

  useEffect(() => {
    refreshSubscription();
    const handleSubUpdate = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail;
      if (detail && typeof detail === 'object' && detail.plan) {
        setSubscriptionStatus(detail);
        return;
      }
      refreshSubscription();
    };
    window.addEventListener('sanctuaire-subscription-updated', handleSubUpdate);
    window.addEventListener('sanctuaire-sync-updated', handleSubUpdate);
    return () => {
      window.removeEventListener('sanctuaire-subscription-updated', handleSubUpdate);
      window.removeEventListener('sanctuaire-sync-updated', handleSubUpdate);
    };
  }, [refreshSubscription]);

  // Persistent session analytics heartbeat (real-time visitors & time spent tracking)
  const analyticsSessionIdRef = React.useRef<string>('');
  const initialVisitSentRef = React.useRef<boolean>(false);
  useEffect(() => {
    if (!analyticsSessionIdRef.current) {
      try {
        const existing = sessionStorage.getItem('sanctuaire_analytics_session_id');
        if (existing) {
          analyticsSessionIdRef.current = existing;
        } else {
          const generated = `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
          sessionStorage.setItem('sanctuaire_analytics_session_id', generated);
          analyticsSessionIdRef.current = generated;
        }
      } catch {
        analyticsSessionIdRef.current = `sess-${Date.now().toString(36)}`;
      }
    }

    const isFirst = !initialVisitSentRef.current;
    initialVisitSentRef.current = true;
    sendAnalyticsHeartbeat({
      sessionId: analyticsSessionIdRef.current,
      email: currentUser?.email,
      view: currentView,
      deltaSec: 0,
      isNewVisit: isFirst,
    });

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        sendAnalyticsHeartbeat({
          sessionId: analyticsSessionIdRef.current,
          email: currentUser?.email,
          view: currentView,
          deltaSec: 60,
          isNewVisit: false,
        });
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [currentUser?.email, currentView]);

  // Prayer time adjustments
  const [prayerOffsets, setPrayerOffsets] = useState<PrayerOffsets>(() => {
    try {
      const saved = localStorage.getItem('prayer_offsets');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return { F: 0, D: 0, A: 0, M: 0, I: 0 };
  });

  const [asrMethod, setAsrMethod] = useState<'standard' | 'hanafi'>(() => {
    try {
      const saved = localStorage.getItem('asr_method');
      if (saved === 'hanafi') return 'hanafi';
    } catch (e) {
      // ignore
    }
    return 'standard';
  });

  const handleSavePrayerOffsets = (newOffsets: PrayerOffsets, newAsrMethod: 'standard' | 'hanafi') => {
    setPrayerOffsets(newOffsets);
    setAsrMethod(newAsrMethod);
    try {
      const offsetsJson = JSON.stringify(newOffsets);
      localStorage.setItem('prayer_offsets', offsetsJson);
      localStorage.setItem('asr_method', newAsrMethod);
      pushSettingToCloud('prayer_offsets', offsetsJson);
      pushSettingToCloud('asr_method', newAsrMethod);
      window.dispatchEvent(
        new CustomEvent('sanctuaire-sync-updated', {
          detail: { settingsChanged: true, updatedSettingKeys: ['prayer_offsets', 'asr_method'] },
        })
      );
    } catch (e) {
      // ignore
    }
  };

  // Dark mode effect on html class and localStorage persistence
  useEffect(() => {
    try {
      localStorage.setItem('sanctuaire_dark_mode', String(isDarkMode));
    } catch (e) {
      // ignore
    }
    const root = document.documentElement;
    root.classList.add('theme-transitioning');
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const timer = window.setTimeout(() => {
      root.classList.remove('theme-transitioning');
    }, 260);
    return () => window.clearTimeout(timer);
  }, [isDarkMode]);

  // Auto-restore connected account from backend if user hasn't explicitly logged out
  useEffect(() => {
    if (currentUser?.email) return;
    if (localStorage.getItem('sanctuaire_logged_out') === 'true') return;

    fetch('/api/accounts')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const list = data?.accounts;
        if (Array.isArray(list) && list.length > 0) {
          const primary = list[0];
          if (primary?.email) {
            const restored: UserProfile = {
              id: primary.id,
              name: primary.fullName || primary.firstName || primary.email.split('@')[0],
              firstName: primary.firstName || primary.fullName?.split(' ')[0] || 'Fidèle',
              lastName: primary.lastName || '',
              email: primary.email,
              avatarUrl: primary.avatarUrl,
            };
            setCurrentUser((prev) => {
              if (prev?.email) return prev;
              try {
                localStorage.setItem('sanctuaire_user', JSON.stringify(restored));
              } catch {
                // ignore
              }
              return restored;
            });
          }
        }
      })
      .catch(() => {});
  }, [currentUser?.email]);

  // Automatically synchronize active currentUser & all local tables to Supabase & start real-time PC <-> Mobile sync
  useEffect(() => {
    if (currentUser?.email) {
      syncConnectedAccountToBackend({
        email: currentUser.email,
        fullName: currentUser.name,
        firstName: currentUser.firstName,
        lastName: currentUser.lastName,
        avatarUrl: currentUser.avatarUrl,
        cityId: selectedCity.id,
        cityName: selectedCity.name,
        country: selectedCity.country,
        calculationMethod: selectedMethod.id,
        themePreference: isDarkMode ? 'dark' : 'light',
      });
    }
    syncAllLocalTablesToSupabase(currentUser);

    // Initial seed & pull immediately upon login / app start
    pullAndMergeCloudSync(true);

    // Visibility-aware background sync across PC and Mobile (immediate sync occurs on user writes)
    const syncInterval = setInterval(() => {
      if (document.visibilityState === 'visible' && navigator.onLine !== false) {
        pullAndMergeCloudSync(false);
      }
    }, 30000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible' && navigator.onLine !== false) {
        pullAndMergeCloudSync(false);
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    window.addEventListener('online', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      clearInterval(syncInterval);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      window.removeEventListener('online', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [currentUser?.email]);

  // Listen for cloud-synced setting updates so App state updates live without reload
  useEffect(() => {
    const handleCloudSettingsUpdate = () => {
      try {
        const savedCity = localStorage.getItem('sanctuaire_selected_city');
        if (savedCity) {
          const parsed = JSON.parse(savedCity);
          const found = CITIES.find(
            (c) => c.id === parsed.id || (c.name === parsed.name && c.country === parsed.country)
          );
          if (found) setSelectedCity(found);
        }
        const savedMethod = localStorage.getItem('sanctuaire_selected_method');
        if (savedMethod) {
          const foundM = METHODS.find((m) => m.id === savedMethod);
          if (foundM) setSelectedMethod(foundM);
        }
        const savedReciter = localStorage.getItem('sanctuaire_selected_reciter');
        if (savedReciter) {
          const foundR = RECITERS.find((r) => r.id === savedReciter);
          if (foundR) setSelectedReciter(foundR);
        }
        const savedOffsets = localStorage.getItem('prayer_offsets');
        if (savedOffsets) {
          setPrayerOffsets(JSON.parse(savedOffsets));
        }
        const savedAsr = localStorage.getItem('asr_method');
        if (savedAsr === 'hanafi' || savedAsr === 'standard') {
          setAsrMethod(savedAsr);
        }
        const savedDark = localStorage.getItem('sanctuaire_dark_mode');
        if (savedDark === 'true' || savedDark === 'false') {
          setIsDarkMode(savedDark === 'true');
        }
      } catch {
        // ignore
      }
    };

    window.addEventListener('sanctuaire-sync-updated', handleCloudSettingsUpdate);
    return () => {
      window.removeEventListener('sanctuaire-sync-updated', handleCloudSettingsUpdate);
    };
  }, []);

  // Supabase session listener for magic links, email verification redirects, and OAuth
  useEffect(() => {
    if (!supabase) return;

    // Check if coming back from an email verification link or saved session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        const user = session.user;
        const meta = (user.user_metadata || {}) as Record<string, any>;
        const fullName = meta.full_name || user.email?.split('@')[0] || 'Fidèle';
        const firstName = meta.first_name || fullName.split(' ')[0] || fullName;
        const lastName = meta.last_name || '';

        const profile: UserProfile = {
          name: fullName,
          email: user.email || '',
          firstName,
          lastName,
        };

        setCurrentUser((prev) => {
          if (prev && prev.email === profile.email) return prev;
          try {
            localStorage.setItem('sanctuaire_user', JSON.stringify(profile));
            localStorage.setItem('sanctuaire_has_registered', 'true');
            localStorage.removeItem('sanctuaire_logged_out');
          } catch {
            // ignore
          }
          return profile;
        });
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === 'SIGNED_IN' || event === 'USER_UPDATED') && session?.user) {
        const user = session.user;
        const meta = (user.user_metadata || {}) as Record<string, any>;
        const fullName = meta.full_name || user.email?.split('@')[0] || 'Fidèle';
        const firstName = meta.first_name || fullName.split(' ')[0] || fullName;
        const lastName = meta.last_name || '';

        const profile: UserProfile = {
          name: fullName,
          email: user.email || '',
          firstName,
          lastName,
        };

        setCurrentUser((prev) => {
          if (prev && prev.email === profile.email) return prev;
          try {
            localStorage.setItem('sanctuaire_user', JSON.stringify(profile));
            localStorage.setItem('sanctuaire_has_registered', 'true');
            localStorage.removeItem('sanctuaire_logged_out');
          } catch {
            // ignore
          }
          return profile;
        });
      } else if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const handleOpenPrayerGuide = (prayerKey?: 'F' | 'D' | 'A' | 'M' | 'I') => {
    if (prayerKey) {
      setActivePrayerKey(prayerKey);
    }
    setCurrentView('prayer');
  };

  const handleOpenQuranPage = (surahNumber?: number, openCinematic: boolean = false) => {
    setSelectedSurahForPage(surahNumber);
    setStartInCinematicForQuran(openCinematic);
    setCurrentView('quran');
  };

  const handleOpenFasting = () => {
    setCurrentView('fasting');
  };

  const handleOpenFaith = () => {
    setCurrentView('faith');
  };

  const handleOpenLibrary = (bookId?: string) => {
    setSelectedBookIdForReader(bookId);
    setCurrentView('library');
  };

  // Unified logout handler with memory of previous user session for "Bon retour"
  const handleLogout = () => {
    if (currentUser) {
      try {
        const userKey = currentUser.email || currentUser.name || 'user';
        localStorage.setItem('sanctuaire_was_logged_out_' + userKey, 'true');
      } catch (e) {
        // ignore
      }
    }
    setCurrentUser(null);
    try {
      localStorage.removeItem('sanctuaire_user');
    } catch (e) {
      // ignore
    }
    setCurrentView('landing');
  };

  // Triggered when user clicks "Accéder au site" from landing page
  const handleAccederAuSite = () => {
    // 1. If user is currently logged in, go DIRECTLY to home without showing welcome walkthrough
    if (currentUser) {
      setCurrentView('home');
      return;
    }

    // 2. If guest visitor has already seen the welcome walkthrough once, go DIRECTLY to home
    const hasSeenGuestWelcome = localStorage.getItem('sanctuaire_guest_welcomed') === 'true';
    if (hasSeenGuestWelcome) {
      setCurrentView('home');
      return;
    }

    // 3. First-time guest visitor: show onboarding once
    setIsRegisteredWelcome(false);
    setWelcomeMode('onboarding');
    setShowWelcomeWalkthrough(true);
  };

  // Triggered when user completes or skips the welcome walkthrough
  const handleCompleteWelcome = () => {
    setShowWelcomeWalkthrough(false);
    if (currentUser) {
      const userKey = currentUser.email || currentUser.name || 'user';
      try {
        localStorage.setItem('sanctuaire_welcomed_' + userKey, 'true');
        localStorage.removeItem('sanctuaire_was_logged_out_' + userKey);
      } catch (e) {
        // ignore
      }
    } else {
      try {
        localStorage.setItem('sanctuaire_guest_welcomed', 'true');
      } catch (e) {
        // ignore
      }
    }
    setCurrentView('home');
  };

  // Triggered when user registers or logs in from LoginPage
  const handleLoginSuccess = (user: UserProfile, isNewRegistration: boolean = false) => {
    const normalizedUser: UserProfile = {
      ...user,
      role: isSuperAdminEmail(user.email) ? 'admin' : user.role || 'user',
      plan: isSuperAdminEmail(user.email) ? 'admin' : user.plan || 'test',
    };
    setCurrentUser(normalizedUser);
    try {
      localStorage.setItem('sanctuaire_user', JSON.stringify(normalizedUser));
    } catch (e) {
      // ignore
    }
    syncConnectedAccountToBackend({
      email: normalizedUser.email,
      fullName: normalizedUser.name,
      firstName: normalizedUser.firstName,
      lastName: normalizedUser.lastName,
      avatarUrl: normalizedUser.avatarUrl,
      cityId: selectedCity.id,
      cityName: selectedCity.name,
      country: selectedCity.country,
      calculationMethod: selectedMethod.id,
      themePreference: isDarkMode ? 'dark' : 'light',
    });
    fetchMySubscription(normalizedUser.email).then((st) => {
      if (st) setSubscriptionStatus(st);
    });

    const userKey = user.email || user.name || 'user';
    const hasBeenWelcomedBefore = localStorage.getItem('sanctuaire_welcomed_' + userKey) === 'true';
    const wasLoggedOut = localStorage.getItem('sanctuaire_was_logged_out_' + userKey) === 'true';

    // If user previously logged out or has completed onboarding before or is logging in: wish "Bon retour"
    if (wasLoggedOut || hasBeenWelcomedBefore || !isNewRegistration) {
      try {
        localStorage.setItem('sanctuaire_welcomed_' + userKey, 'true');
        localStorage.removeItem('sanctuaire_was_logged_out_' + userKey);
      } catch (e) {
        // ignore
      }
      setIsRegisteredWelcome(true);
      setWelcomeMode('welcome_back');
      setShowWelcomeWalkthrough(true);
    } else {
      // Brand new registration: show personalized onboarding once
      setIsRegisteredWelcome(true);
      setWelcomeMode('onboarding');
      setShowWelcomeWalkthrough(true);
    }
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'fasting':
        return (
          <FastingPage
            selectedCity={liveSelectedCity}
            onBackToHome={() => setCurrentView('home')}
            onOpenBookReader={canAccessLibrary ? (bookId) => handleOpenLibrary(bookId) : undefined}
          />
        );

      case 'faith':
        return (
          <FaithPage
            onBackToHome={() => setCurrentView('home')}
            onOpenBookReader={canAccessLibrary ? (bookId) => handleOpenLibrary(bookId) : undefined}
          />
        );

      case 'library':
        if (!canAccessLibrary) {
          return (
            <div className="min-h-screen flex items-center justify-center p-6 bg-[#F4F7F5] dark:bg-[#14261C] text-neutral-900 dark:text-white">
              <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#183022] border border-emerald-500/30 p-7 text-center space-y-4 shadow-xl">
                <h2 className="text-xl font-extrabold">Accès réservé aux Membres Bienfaiteurs</h2>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-emerald-100/80 leading-relaxed">
                  La Bibliothèque & les Livres du Vendredi apparaissent uniquement lorsque vous possédez un compte connecté et avez effectué au moins un don de soutien au Sanctuaire.
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  {!currentUser ? (
                    <button
                      onClick={() => setCurrentView('login')}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Créer un compte / Connexion
                    </button>
                  ) : (
                    <button
                      onClick={() => setIsDonationOpen(true)}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold cursor-pointer"
                    >
                      Faire un don (Sadaqah)
                    </button>
                  )}
                  <button
                    onClick={() => setCurrentView('home')}
                    className="py-2.5 px-4 rounded-xl bg-neutral-100 dark:bg-emerald-950/60 text-neutral-700 dark:text-emerald-200 text-xs font-semibold cursor-pointer"
                  >
                    Retour
                  </button>
                </div>
              </div>
            </div>
          );
        }
        return (
          <LibraryPage
            onBackToHome={() => {
              setIsReadingBook(false);
              setCurrentView('home');
            }}
            initialBookId={selectedBookIdForReader}
            onReadingStateChange={setIsReadingBook}
          />
        );

      case 'quran':
        return (
          <QuranPage
            currentUser={currentUser}
            onBackToHome={() => {
              setStartInCinematicForQuran(false);
              setCurrentView('home');
            }}
            selectedReciter={selectedReciter}
            onSelectReciter={handleSelectReciter}
            initialSurahNumber={selectedSurahForPage}
            startInCinematic={startInCinematicForQuran}
            onOpenPrayerPage={() => handleOpenPrayerGuide()}
            isDarkMode={isDarkMode}
            onToggleDarkMode={handleToggleDarkMode}
          />
        );

      case 'login':
        return (
          <LoginPage
            onBackToHome={() => setCurrentView('landing')}
            onLoginSuccess={handleLoginSuccess}
          />
        );

      case 'prayer':
        return (
          <div className="min-h-screen relative font-sans pb-20 md:pb-0">
            <PrayerPage
              currentUser={currentUser}
              onBackToHome={() => setCurrentView('home')}
              selectedCity={liveSelectedCity}
              selectedMethod={selectedMethod}
              initialPrayerKey={activePrayerKey}
              onOpenQibla={() => setIsQiblaOpen(true)}
              onOpenPrayerSettings={() => setIsPrayerSettingsOpen(true)}
              onOpenCalendar={() => setCurrentView('calendar')}
              onOpenAdhanAlert={() => setIsAdhanModalOpen(true)}
            />
          </div>
        );

      case 'calendar':
        return (
          <div className="min-h-screen relative font-sans pb-20 md:pb-0">
            <VerticalDock
              activeSection="calendar"
              isDarkMode={isDarkMode}
              onToggleDarkMode={handleToggleDarkMode}
              onOpenPrayerTimes={() => handleOpenPrayerGuide()}
              onOpenCalendar={() => setCurrentView('calendar')}
              onOpenQuran={() => handleOpenQuranPage()}
              onOpenQibla={() => setIsQiblaOpen(true)}
              onOpenDhikr={() => setIsDhikrOpen(true)}
              onOpenFasting={handleOpenFasting}
              onOpenFaith={handleOpenFaith}
              onOpenLibrary={canAccessLibrary ? () => handleOpenLibrary() : undefined}
            />
            <MonthlyPrayerCalendarView
              currentUser={currentUser}
              onBackToHome={() => setCurrentView('home')}
              selectedCity={liveSelectedCity}
              selectedMethod={selectedMethod}
            />
          </div>
        );

      case 'admin':
        if (!isSuperAdminEmail(currentUser?.email)) {
          return (
            <div className="min-h-screen flex items-center justify-center p-6 bg-[#F4F7F5] dark:bg-[#14261C] text-neutral-900 dark:text-white">
              <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#183022] border border-emerald-500/30 p-7 text-center space-y-4 shadow-xl">
                <h2 className="text-xl font-extrabold">Accès réservé Super Admin</h2>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-emerald-100/80">
                  Connectez-vous avec le compte Super Administrateur pour accéder au tableau de bord d’administration.
                </p>
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => setCurrentView('login')}
                    className="py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Connexion
                  </button>
                  <button
                    onClick={() => setCurrentView('home')}
                    className="py-2.5 px-4 rounded-xl bg-neutral-100 dark:bg-emerald-950/60 text-neutral-700 dark:text-emerald-200 text-xs font-semibold cursor-pointer"
                  >
                    Accueil
                  </button>
                </div>
              </div>
            </div>
          );
        }
        return (
          <AdminDashboardPage
            currentUser={currentUser}
            isDarkMode={isDarkMode}
            onNavigateHome={() => setCurrentView('home')}
            onOpenVideoStudio={() => setIsVideoStudioHubOpen(true)}
          />
        );

      case 'home':
        return (
          <div className="min-h-screen relative font-sans bg-[#F4F7F5] dark:bg-[#14261C] pb-20 md:pb-0">
            <VerticalDock
              activeSection="home"
              isDarkMode={isDarkMode}
              onToggleDarkMode={handleToggleDarkMode}
              onOpenPrayerTimes={() => handleOpenPrayerGuide()}
              onOpenCalendar={() => setCurrentView('calendar')}
              onOpenQuran={() => handleOpenQuranPage()}
              onOpenQibla={() => setIsQiblaOpen(true)}
              onOpenDhikr={() => setIsDhikrOpen(true)}
              onOpenFasting={handleOpenFasting}
              onOpenFaith={handleOpenFaith}
              onOpenLibrary={canAccessLibrary ? () => handleOpenLibrary() : undefined}
            />

            <HomePage
              currentUser={currentUser}
              onLogout={handleLogout}
              onGoToLanding={() => setCurrentView('landing')}
              onOpenAuth={() => setCurrentView('login')}
              selectedCity={liveSelectedCity}
              onSelectCity={handleSelectCity}
              selectedMethod={selectedMethod}
              onSelectMethod={handleSelectMethod}
              selectedReciter={selectedReciter}
              onSelectReciter={handleSelectReciter}
              onOpenPrayerGuide={handleOpenPrayerGuide}
              onOpenCalendar={() => setCurrentView('calendar')}
              onOpenQuran={() => handleOpenQuranPage()}
              onOpenCinematicQuran={(surahNum) => handleOpenQuranPage(surahNum, true)}
              onOpenQibla={() => setIsQiblaOpen(true)}
              onOpenDhikr={() => setIsDhikrOpen(true)}
              onOpenFasting={handleOpenFasting}
              onOpenFaith={handleOpenFaith}
              onOpenLibrary={canAccessLibrary ? handleOpenLibrary : undefined}
              onOpenDonations={() => setIsDonationOpen(true)}
              onOpenAdhanModal={() => setIsAdhanModalOpen(true)}
              isDarkMode={isDarkMode}
              onToggleDarkMode={handleToggleDarkMode}
              subscriptionStatus={subscriptionStatus}
              onOpenVideoStudio={() => setIsVideoStudioHubOpen(true)}
              onOpenVideoPlans={() => setIsVideoPlansOpen(true)}
              onOpenAdminDashboard={() => setCurrentView('admin')}
              onOpenReportModal={() => setIsReportModalOpen(true)}
            />
          </div>
        );

      case 'landing':
      default: {
        return (
          <div className="min-h-screen relative font-sans text-neutral-900 dark:text-neutral-100 bg-[#F4F7F5] dark:bg-[#14261C] overflow-x-hidden selection:bg-emerald-600 selection:text-white transition-colors duration-200">
            {/* 1. TOP HERO ZONE (FULL-BLEED 100% WIDTH & HEIGHT COVERED BY USER BACKGROUND IMAGES) */}
            <div
              className={`relative w-full overflow-hidden transition-colors duration-700 ${
                isDarkMode ? 'bg-[#034223]' : 'bg-[#FEFEFE]'
              }`}
            >
              {/* Full-bleed background covering 100% of the Hero section with seamless natural cross-dissolve */}
              <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                {ALL_HERO_BACKGROUNDS.map((bgItem) => {
                  const isCurrent = bgItem.id === currentHeroBg.id;
                  const isPrev = bgItem.id === prevHeroBgId && !isCurrent;
                  // Only render active or cross-fading background to prevent downloading multiple images at once
                  if (!isCurrent && !isPrev) return null;
                  return (
                    <img
                      key={bgItem.id}
                      src={bgItem.src}
                      alt="Arrière-plan Sanctuaire Islamique"
                      loading={isCurrent ? 'eager' : 'lazy'}
                      decoding="async"
                      fetchPriority={isCurrent ? 'high' : 'auto'}
                      style={{
                        transition: isCurrent ? 'opacity 1800ms ease-in-out' : 'none',
                      }}
                      className={`absolute inset-0 w-full h-full object-cover object-center ${
                        isCurrent
                          ? 'z-20 opacity-100'
                          : isPrev
                            ? 'z-10 opacity-100'
                            : 'z-0 opacity-0'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Hero Content (Header + Hero Section) */}
              <div className="relative z-10 flex flex-col">
                <Header
                  selectedCity={liveSelectedCity}
                  onSelectCity={handleSelectCity}
                  selectedMethod={selectedMethod}
                  onSelectMethod={handleSelectMethod}
                  selectedReciter={selectedReciter}
                  onSelectReciter={handleSelectReciter}
                  onOpenPrayerGuide={() => handleOpenPrayerGuide()}
                  onOpenQuran={() => handleOpenQuranPage()}
                  onOpenFasting={handleOpenFasting}
                  onOpenFaith={handleOpenFaith}
                  onOpenLibrary={canAccessLibrary ? () => handleOpenLibrary() : undefined}
                  onOpenDonations={() => setIsDonationOpen(true)}
                  onOpenAuth={() => setCurrentView('login')}
                  currentUser={currentUser}
                  onLogout={handleLogout}
                  onGoToHome={handleAccederAuSite}
                  onOpenPrayerSettings={() => setIsPrayerSettingsOpen(true)}
                  onOpenAdminDashboard={() => setCurrentView('admin')}
                  onOpenVideoStudio={() => setIsVideoStudioHubOpen(true)}
                  onOpenVideoPlans={() => setIsVideoPlansOpen(true)}
                  onOpenReportModal={() => setIsReportModalOpen(true)}
                  isLanding={true}
                  isDarkMode={isDarkMode}
                  onToggleDarkMode={() => {
                    setPrevHeroBgId(currentHeroBg.id);
                    handleToggleDarkMode();
                  }}
                />

                <HeroSection
                  onOpenPrayerGuide={handleOpenPrayerGuide}
                  activePrayerKey={activePrayerKey}
                  onSelectPrayerKey={setActivePrayerKey}
                  onAccederSite={handleAccederAuSite}
                  isLightHeroBg={currentHeroBg.mode === 'white'}
                  selectedCity={liveSelectedCity}
                />
              </div>
            </div>

            {/* 2. REST OF THE LANDING PAGE - HARMONIOUS NOCTURNAL SANCTUARY BACKGROUND */}
            <main className="flex-1 w-full bg-[#F4F7F5] dark:bg-[#14261C] relative z-10 transition-colors duration-200">
              <VerseCard />

              <FeatureGrid
                onOpenPrayerGuide={() => handleOpenPrayerGuide()}
                onOpenQuran={() => handleOpenQuranPage()}
                onOpenQibla={() => setIsQiblaOpen(true)}
                onOpenDhikr={() => setIsDhikrOpen(true)}
              />

              <AppPreviewSection
                selectedCity={liveSelectedCity}
                onOpenPrayerGuide={() => handleOpenPrayerGuide()}
                onOpenQuran={() => handleOpenQuranPage()}
                onOpenQibla={() => setIsQiblaOpen(true)}
                onOpenDhikr={() => setIsDhikrOpen(true)}
              />

              <TrustHighlightsSection />

              <DonorReviewsSection
                currentUser={currentUser}
                hasMadeDonation={hasMadeDonation}
                cityName={selectedCity.name}
                onOpenAuth={() => setCurrentView('login')}
              />

              <FooterSection
                onOpenPrayerGuide={() => handleOpenPrayerGuide()}
                onOpenQuran={() => handleOpenQuranPage()}
                onOpenQibla={() => setIsQiblaOpen(true)}
                onOpenDhikr={() => setIsDhikrOpen(true)}
                onOpenReportModal={() => setIsReportModalOpen(true)}
              />
            </main>
          </div>
        );
      }
    }
  };

  return (
    <div
      className={`${
        currentView === 'quran'
          ? 'h-[100dvh] max-h-[100dvh] overflow-hidden'
          : 'min-h-screen overflow-x-hidden'
      } relative font-sans bg-[#F4F7F5] dark:bg-[#14261C] ${isDarkMode ? 'dark' : ''}`}
    >
      {/* Rapid, silky and snappy page appearance transition (instant response without sluggish delay) */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className={currentView === 'quran' ? 'w-full h-full overflow-hidden' : 'w-full min-h-screen'}
        >
          {renderCurrentView()}
        </motion.div>
      </AnimatePresence>

      {/* Floating Curved Bottom Navigation Bar (Visible in app views, STRICTLY HIDDEN on landing, login, quran, and reading pages) */}
      {currentView !== 'login' &&
        currentView !== 'landing' &&
        currentView !== 'quran' &&
        !isReadingBook &&
        !isQuranOpen && (
          <MobileBottomNav
            currentView={currentView}
            onGoToHome={() => {
              setIsReadingBook(false);
              setCurrentView('home');
            }}
            onOpenQuran={() => handleOpenQuranPage()}
            onOpenCinematicQuran={() => handleOpenQuranPage(undefined, true)}
            onOpenPrayerGuide={() => handleOpenPrayerGuide()}
            onOpenCalendar={() => setCurrentView('calendar')}
            onOpenQibla={() => setIsQiblaOpen(true)}
            onOpenDhikr={() => setIsDhikrOpen(true)}
            onOpenFasting={() => setCurrentView('fasting')}
            onOpenFaith={() => setCurrentView('faith')}
            onOpenLibrary={canAccessLibrary ? () => setCurrentView('library') : undefined}
            onOpenPrayerSettings={() => setIsPrayerSettingsOpen(true)}
            isDarkMode={isDarkMode}
            onToggleDarkMode={handleToggleDarkMode}
          />
        )}

      {/* Two Floating Draggable Interactive Widgets (Dons & Histoires écrites par l'auteur) - Présents sur mobile et desktop */}
      <AnimatePresence>
        {(currentView === 'home' || currentView === 'landing') && (
          <FloatingInteractiveWidgets
            key="floating-interactive-widgets"
            onOpenLibrary={canAccessLibrary ? () => handleOpenLibrary() : undefined}
            userEmail={currentUser?.email}
            userName={currentUser?.name}
          />
        )}
        {(currentView === 'home' || currentView === 'landing') && (
          <FloatingStudioPodcastButtons
            key="floating-studio-podcast-buttons"
            hasLibrary={Boolean(canAccessLibrary)}
            onOpenStudio={() => setIsVideoStudioHubOpen(true)}
            onOpenPodcast={() => setIsPodcastStudioOpen(true)}
          />
        )}
      </AnimatePresence>

      {/* Interactive Multi-Step Welcome Walkthrough / Welcome Back Overlay */}
      <AnimatePresence>
        {showWelcomeWalkthrough && (
          <WelcomeWalkthrough
            user={currentUser}
            isRegistered={isRegisteredWelcome}
            mode={welcomeMode}
            onComplete={handleCompleteWelcome}
            onSkip={handleCompleteWelcome}
          />
        )}
      </AnimatePresence>

      {/* Floating Theme Button (Bouton circulaire du même type avec badge) sur toutes les pages sauf le Coran, Admin et les pages de lecture */}
      <AnimatePresence>
        {currentView !== 'quran' && currentView !== 'admin' && !isReadingBook && (
          <FloatingThemeButton
            isDarkMode={isDarkMode}
            onToggle={handleToggleDarkMode}
          />
        )}
      </AnimatePresence>

      {/* Global Interactive Modals */}
      <PrayerGuideModal
        isOpen={isPrayerGuideOpen}
        onClose={() => setIsPrayerGuideOpen(false)}
        initialPrayerKey={activePrayerKey}
        selectedCity={liveSelectedCity}
      />

      <QuranModal
        isOpen={isQuranOpen}
        onClose={() => setIsQuranOpen(false)}
        selectedReciter={selectedReciter}
        currentUser={currentUser}
      />

      <QiblaModal
        isOpen={isQiblaOpen}
        onClose={() => setIsQiblaOpen(false)}
        selectedCity={liveSelectedCity}
        selectedMethod={selectedMethod}
        onSelectCity={handleSelectCity}
        onOpenPrayerSettings={() => setIsPrayerSettingsOpen(true)}
      />

      <DhikrModal
        isOpen={isDhikrOpen}
        onClose={() => setIsDhikrOpen(false)}
      />

      <PrayerTimeSettingsModal
        isOpen={isPrayerSettingsOpen}
        onClose={() => setIsPrayerSettingsOpen(false)}
        selectedCity={liveSelectedCity}
        selectedMethod={selectedMethod}
        onSelectMethod={handleSelectMethod}
        offsets={prayerOffsets}
        onSaveOffsets={handleSavePrayerOffsets}
        currentAsrMethod={asrMethod}
      />

      {/* Modal de Dons Multi-Canaux (Wave, DunyaPay, Cartes & Supabase) */}
      <DonationModal
        isOpen={isDonationOpen}
        onClose={() => setIsDonationOpen(false)}
        userEmail={currentUser?.email}
        userName={currentUser?.name}
      />

      {/* Modal d'Alerte et Sons Gratuits de l'Adhan */}
      <AdhanAlertModal
        isOpen={isAdhanModalOpen}
        onClose={() => setIsAdhanModalOpen(false)}
        selectedCity={liveSelectedCity}
      />

      {/* Persistent 5-minute Guest Reminder for unauthenticated visitors (hidden in Quran & reading views) */}
      {currentView !== 'quran' && !isReadingBook && (
        <GuestAccountReminderToast
          currentUser={currentUser}
          currentView={currentView}
          onOpenSignUp={() => setCurrentView('login')}
        />
      )}

      {/* Studio Videos Hub (lists all created videos before entering the editor) */}
      <StudioVideosHubModal
        isOpen={isVideoStudioHubOpen}
        onClose={() => {
          setIsVideoStudioHubOpen(false);
          window.dispatchEvent(new Event('sanctuaire-studio-hub-closed'));
        }}
        onOpenEditor={(bundle) => {
          setStudioDraftRequest({ mode: 'new', bundle, nonce: Date.now() });
          setIsVideoStudioOpen(true);
        }}
        onResumeDraft={(draftId) => {
          setStudioDraftRequest({ mode: 'resume', draftId, nonce: Date.now() });
          setIsVideoStudioOpen(true);
        }}
        onOpenPlansModal={() => setIsVideoPlansOpen(true)}
        subscriptionStatus={subscriptionStatus}
      />

      {/* Global Video Creation Studio (opened from Studio Hub) */}
      <MobileVerseVideoStudio
        isOpen={isVideoStudioOpen}
        onClose={() => setIsVideoStudioOpen(false)}
        initialSurahNum={selectedSurahForPage || 1}
        initialReciter={selectedReciter}
        onSyncReciter={handleSelectReciter}
        currentUser={currentUser}
        subscriptionStatus={subscriptionStatus}
        onOpenAuth={() => {
          setIsVideoStudioOpen(false);
          setIsVideoStudioHubOpen(false);
          setCurrentView('login');
        }}
        onOpenPlansModal={() => setIsVideoPlansOpen(true)}
        onRefreshSubscription={refreshSubscription}
        draftRequest={studioDraftRequest}
      />

      {/* Global Podcast Audio Studio */}
      <PodcastStudioModal
        isOpen={isPodcastStudioOpen}
        onClose={() => setIsPodcastStudioOpen(false)}
        initialReciterId={selectedReciter?.id}
      />

      {/* Video Subscription Plans Modal */}
      <VideoPlansModal
        isOpen={isVideoPlansOpen}
        onClose={() => setIsVideoPlansOpen(false)}
        isDarkMode={isDarkMode}
        currentUser={currentUser}
        subscriptionStatus={subscriptionStatus}
        onRequestAuth={() => {
          setIsVideoPlansOpen(false);
          setCurrentView('login');
        }}
        onPlanActivated={(nextStatus) => {
          setSubscriptionStatus(nextStatus);
          window.dispatchEvent(new Event('sanctuaire-subscription-updated'));
        }}
      />

      {/* User Report Issue Modal (Signalements) */}
      <ReportIssueModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        isDarkMode={isDarkMode}
        currentUser={currentUser}
        pageContext={currentView}
      />

      {/* Persistent Global Video Export Progress Bar (continues across Home, Books/Library, and mobile recent tasks) */}
      <BackgroundVideoExportBar />
    </div>
  );
}
