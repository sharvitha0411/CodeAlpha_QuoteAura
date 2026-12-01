import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AchievementCelebration } from './components/AchievementCelebration';
import { AchievementsView } from './components/AchievementsView';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { BlindRevealView } from './components/BlindRevealView';
import { CategoryTabs } from './components/CategoryTabs';
import { ChooseYourStoryView } from './components/ChooseYourStoryView';
import { CollectiblesView } from './components/CollectiblesView';
import { ColorEmotionView } from './components/ColorEmotionView';
import { CulturesQuotesView } from './components/CulturesQuotesView';
import { CustomQuoteSection } from './components/CustomQuoteSection';
import { DailyChallengeSection } from './components/DailyChallengeSection';
import { DailyQuoteSection } from './components/DailyQuoteSection';
import { DecisionCompassView } from './components/DecisionCompassView';
import { FavoritesView } from './components/FavoritesView';
import { FeatureHubView } from './components/FeatureHubView';
import { GoalTrackerView } from './components/GoalTrackerView';
import { HistoryView } from './components/HistoryView';
import { InspirationDnaView } from './components/InspirationDnaView';
import { InspirationGalaxyView } from './components/InspirationGalaxyView';
import { JournalView } from './components/JournalView';
import { Journey30View } from './components/Journey30View';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MobileMoreView } from './components/MobileMoreView';
import { MoodCalendarView } from './components/MoodCalendarView';
import { MoodQuoteSection } from './components/MoodQuoteSection';
import { PosterStudioView } from './components/PosterStudioView';
import { QuoteAuraLogo } from './components/QuoteAuraLogo';
import { QuoteCard } from './components/QuoteCard';
import { QuoteFortuneBoxView } from './components/QuoteFortuneBoxView';
import { QuoteMatchmakerView } from './components/QuoteMatchmakerView';
import { QuotePuzzleView } from './components/QuotePuzzleView';
import { QuoteRemixView } from './components/QuoteRemixView';
import { QuoteSwipeView } from './components/QuoteSwipeView';
import { ScrapbookView } from './components/ScrapbookView';
import { SecretMessageView } from './components/SecretMessageView';
import { ShareModal } from './components/ShareModal';
import { SidebarNav } from './components/SidebarNav';
import { SoundscapeView } from './components/SoundscapeView';
import { StreakWidget } from './components/StreakWidget';
import { ThenVsNowView } from './components/ThenVsNowView';
import { TimeCapsuleView } from './components/TimeCapsuleView';
import { TimeTravelView } from './components/TimeTravelView';
import { Toast } from './components/Toast';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ACHIEVEMENTS, evaluateAchievements } from './data/achievements';
import { CollectibleEvalContext } from './data/experiencesData';
import {
  QUOTES,
  getDailyChallenge,
  getDailyQuote,
  getQuoteById,
  getQuotesByCategory,
  getRandomQuote,
  getRandomQuoteForMood,
} from './data/quotes';
import {
  AchievementProgressSnapshot,
  AchievementState,
  CalendarMoodType,
  CategoryFilter,
  ExperienceStats,
  HistoryEntry,
  JournalEntry,
  JournalQuoteSnapshot,
  Journey30State,
  MatchmakerPreferences,
  MoodCalendarEntry,
  MoodType,
  PersonalGoal,
  PuzzleMode,
  PuzzleStats,
  Quote,
  QuoteCategory,
  QuoteRemixItem,
  SavedColorArtwork,
  ScrapbookPage,
  SecretMessagePayload,
  StreakData,
  SwipeDiscoveryState,
  ThemeMode,
  ThenVsNowComparison,
  TimeCapsule,
  ToastMessage,
  UnlockedAchievementNotice,
  ViewMode,
} from './types/quote';
import { decodeSecretMessagePayload } from './utils/creativeCanvas';
import { computeInspirationDna } from './utils/inspirationDna';
import { createDefaultScrapbookPage } from './utils/scrapbook';
import { deleteScrapbookImage } from './utils/scrapbookMedia';
import {
  registerAndroidBackHandler,
  syncAndroidStatusBar,
} from './utils/nativeAndroid';
import { copyTextToClipboard, formatQuoteForShare } from './utils/share';
import {
  computeUpdatedStreak,
  getLocalDateKey,
  loadAchievementState,
  loadChallengeCompletion,
  loadCustomQuotes,
  loadExperienceStats,
  loadFavorites,
  loadGoals,
  loadHistory,
  loadJournalEntries,
  loadJourney30State,
  loadMatchmakerPreferences,
  loadMoodCalendarEntries,
  loadPuzzleStats,
  loadQuoteRemixes,
  loadSavedColorArtworks,
  loadScrapbookPages,
  loadSecretMessages,
  loadSelectedCategory,
  loadStreak,
  loadSwipeDiscoveryState,
  loadTheme,
  loadThenVsNowComparisons,
  loadTimeCapsules,
  saveAchievementState,
  saveChallengeCompletion,
  saveCustomQuotes,
  saveExperienceStats,
  saveFavorites,
  saveGoals,
  saveHistory,
  saveJournalEntries,
  saveJourney30State,
  saveMatchmakerPreferences,
  saveMoodCalendarEntries,
  savePuzzleStats,
  saveQuoteRemixes,
  saveSavedColorArtworks,
  saveScrapbookPages,
  saveSecretMessages,
  saveSelectedCategory,
  saveStreak,
  saveSwipeDiscoveryState,
  saveTheme,
  saveThenVsNowComparisons,
  saveTimeCapsules,
} from './utils/storage';

const SESSION_WELCOME_KEY = 'quoteaura:entered-session:v1';

export default function App() {
  const shouldReduceMotion = useReducedMotion();
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [incomingSecretMessage, setIncomingSecretMessage] =
    useState<SecretMessagePayload | null>(() => {
      if (typeof window === 'undefined') return null;
      return window.location.hash.startsWith('#secret=')
        ? decodeSecretMessagePayload(window.location.hash)
        : null;
    });

  const [hasEnteredApp, setHasEnteredApp] = useState<boolean>(() => {
    try {
      if (
        typeof window !== 'undefined' &&
        window.location.hash.startsWith('#secret=') &&
        decodeSecretMessagePayload(window.location.hash)
      ) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  });
  const [activeView, setActiveView] = useState<ViewMode>(() => {
    if (
      typeof window !== 'undefined' &&
      window.location.hash.startsWith('#secret=') &&
      decodeSecretMessagePayload(window.location.hash)
    ) {
      return 'secret-message';
    }
    return 'discover';
  });
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>(() =>
    loadSelectedCategory()
  );

  const [customQuotes, setCustomQuotes] = useState<Quote[]>(() =>
    loadCustomQuotes()
  );

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => loadFavorites());
  const [historyEntries, setHistoryEntries] = useState<HistoryEntry[]>(() =>
    loadHistory()
  );
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() =>
    loadJournalEntries()
  );
  const [moodCalendarEntries, setMoodCalendarEntries] = useState<
    Record<string, MoodCalendarEntry>
  >(() => loadMoodCalendarEntries());
  const [capsules, setCapsules] = useState<TimeCapsule[]>(() =>
    loadTimeCapsules()
  );
  const [puzzleStats, setPuzzleStats] = useState<PuzzleStats>(() =>
    loadPuzzleStats()
  );
  const [scrapbookPages, setScrapbookPages] = useState<ScrapbookPage[]>(() => {
    const loaded = loadScrapbookPages();
    if (loaded.length > 0) return loaded;
    const starter = createDefaultScrapbookPage(getDailyQuote());
    saveScrapbookPages([starter]);
    return [starter];
  });
  const [matchmakerPrefs, setMatchmakerPrefs] = useState<MatchmakerPreferences>(
    () => loadMatchmakerPreferences()
  );
  const [goals, setGoals] = useState<PersonalGoal[]>(() => loadGoals());
  const [thenVsNowComparisons, setThenVsNowComparisons] = useState<
    ThenVsNowComparison[]
  >(() => loadThenVsNowComparisons());
  const [savedArtworks, setSavedArtworks] = useState<SavedColorArtwork[]>(() =>
    loadSavedColorArtworks()
  );
  const [journey30State, setJourney30State] = useState<Journey30State>(() =>
    loadJourney30State()
  );
  const [secretMessages, setSecretMessages] = useState<SecretMessagePayload[]>(
    () => loadSecretMessages()
  );
  const [quoteRemixes, setQuoteRemixes] = useState<QuoteRemixItem[]>(() =>
    loadQuoteRemixes()
  );
  const [swipeDiscovery, setSwipeDiscovery] = useState<SwipeDiscoveryState>(
    () => loadSwipeDiscoveryState()
  );
  const [swipeUndoStack, setSwipeUndoStack] = useState<
    Array<{ id: string; action: 'save' | 'skip' }>
  >([]);
  const [experienceStats, setExperienceStats] = useState<ExperienceStats>(() =>
    loadExperienceStats()
  );
  const [journalDraftQuote, setJournalDraftQuote] = useState<Quote | null>(null);
  const [journalDraftMood, setJournalDraftMood] = useState<MoodType | null>(null);
  const [journalComposerTrigger, setJournalComposerTrigger] = useState(0);

  // Initialize first random quote on app open
  const [currentQuote, setCurrentQuote] = useState<Quote>(() => {
    const initialCategory = loadSelectedCategory();
    const initialCustom = loadCustomQuotes();
    return getRandomQuote(initialCategory, undefined, initialCustom);
  });

  const [selectedMood, setSelectedMood] = useState<MoodType | null>(null);
  const [moodQuote, setMoodQuote] = useState<Quote | null>(null);

  const [streak, setStreak] = useState<StreakData>(() => {
    const loaded = loadStreak();
    const { next, changed } = computeUpdatedStreak(loaded);
    if (changed) {
      saveStreak(next);
    }
    return next;
  });

  const todayDateKey = useMemo(() => getLocalDateKey(), []);
  const dailyChallenge = useMemo(() => getDailyChallenge(), []);
  const [challengeCompleted, setChallengeCompleted] = useState<boolean>(() =>
    loadChallengeCompletion(getLocalDateKey(), getDailyChallenge().id)
  );

  const [achievementState, setAchievementState] = useState<AchievementState>(
    () => {
      const loaded = loadAchievementState();
      const todayKey = getLocalDateKey();
      const todayDone = loadChallengeCompletion(
        todayKey,
        getDailyChallenge().id
      );
      const completedChallengeDates =
        todayDone && !loaded.completedChallengeDates.includes(todayKey)
          ? [...loaded.completedChallengeDates, todayKey]
          : loaded.completedChallengeDates;

      const initFavorites = loadFavorites();
      const initHistory = loadHistory();
      const initJournal = loadJournalEntries();
      const initMoods = loadMoodCalendarEntries();
      const initStreak = computeUpdatedStreak(loadStreak()).next;

      const initialSnapshot: AchievementProgressSnapshot = {
        quotesViewedCount: Math.max(initHistory.length, 1),
        favoritesCount: initFavorites.length,
        bestStreak: Math.max(initStreak.currentStreak, initStreak.longestStreak),
        journalCount: initJournal.length,
        challengesCompletedCount: completedChallengeDates.length,
        moodsRecordedCount: Object.keys(initMoods).length,
        postersCreatedCount: loaded.postersCreatedCount,
      };

      const baseState: AchievementState = {
        ...loaded,
        completedChallengeDates,
      };

      const { nextUnlockedAtById, changed } = evaluateAchievements(
        initialSnapshot,
        baseState
      );

      const syncedState: AchievementState = {
        ...baseState,
        unlockedAtById: nextUnlockedAtById,
      };

      if (
        changed ||
        completedChallengeDates.length !== loaded.completedChallengeDates.length
      ) {
        saveAchievementState(syncedState);
      }

      return syncedState;
    }
  );
  const [celebrationQueue, setCelebrationQueue] = useState<
    UnlockedAchievementNotice[]
  >([]);

  const [shareQuote, setShareQuote] = useState<Quote | null>(null);
  const [justCopiedId, setJustCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const initializedHistoryRef = useRef(false);
  const checkedCapsulesOnOpenRef = useRef(false);

  const showToast = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'success') => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), message, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 2800);
    },
    []
  );

  // Sync dark mode class on <html>, meta theme-color, and Android StatusBar
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        !hasEnteredApp ? '#f6eada' : theme === 'dark' ? '#14111d' : '#fbf7f1'
      );
    }
    void syncAndroidStatusBar(theme, !hasEnteredApp);
    saveTheme(theme);
    if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          type: 'quoteaura:chrome',
          theme,
          isWelcome: !hasEnteredApp,
        },
        window.location.origin
      );
    }
  }, [theme, hasEnteredApp]);

  // Android hardware Back button navigation
  useEffect(() => {
    return registerAndroidBackHandler(() => {
      if (shareQuote !== null) {
        setShareQuote(null);
        return true;
      }
      if (!hasEnteredApp) {
        return false;
      }
      const isRootTab =
        activeView === 'discover' ||
        activeView === 'daily' ||
        activeView === 'favorites' ||
        activeView === 'journal' ||
        activeView === 'more';

      if (!isRootTab) {
        setActiveView('more');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return true;
      }
      if (activeView !== 'discover') {
        setActiveView('discover');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return true;
      }
      return false;
    });
  }, [hasEnteredApp, activeView, shareQuote]);

  // Scroll to top when navigating between app views on mobile
  const handleNavigateView = useCallback((view: ViewMode) => {
    setActiveView(view);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const recordStreakVisit = useCallback(() => {
    setStreak((prev) => {
      const { next, changed } = computeUpdatedStreak(prev);
      if (!changed) {
        return prev;
      }
      saveStreak(next);
      return next;
    });
  }, []);

  const recordHistory = useCallback(
    (quote: Quote) => {
      recordStreakVisit();
      setHistoryEntries((prev) => {
        // Avoid duplicate consecutive entries for the same quote
        if (prev.length > 0 && prev[0].quoteId === quote.id) {
          return prev;
        }
        const next: HistoryEntry[] = [
          { quoteId: quote.id, viewedAt: new Date().toISOString() },
          ...prev,
        ].slice(0, 60);
        saveHistory(next);
        return next;
      });
    },
    [recordStreakVisit]
  );

  // Record initial quote shown when the app opens
  useEffect(() => {
    if (!initializedHistoryRef.current) {
      initializedHistoryRef.current = true;
      recordHistory(currentQuote);
    }
  }, [currentQuote, recordHistory]);

  // Check unlocked time capsules whenever the app opens
  useEffect(() => {
    if (checkedCapsulesOnOpenRef.current) return;
    checkedCapsulesOnOpenRef.current = true;
    const readyUnread = capsules.filter(
      (c) => c.unlockDate <= todayDateKey && !c.isRead
    );
    if (readyUnread.length > 0) {
      showToast(
        readyUnread.length === 1
          ? '1 unlocked time capsule is waiting for you in Capsules!'
          : `${readyUnread.length} unlocked time capsules are waiting in Capsules!`,
        'info'
      );
    }
  }, [capsules, todayDateKey, showToast]);

  const handleNewQuote = useCallback(() => {
    const nextQuote = getRandomQuote(
      selectedCategory,
      currentQuote.id,
      customQuotes
    );
    setCurrentQuote(nextQuote);
    recordHistory(nextQuote);
    setJustCopiedId(null);
  }, [selectedCategory, currentQuote.id, customQuotes, recordHistory]);

  const handleSelectCategory = useCallback(
    (category: CategoryFilter) => {
      setSelectedCategory(category);
      saveSelectedCategory(category);
      const nextQuote = getRandomQuote(category, currentQuote.id, customQuotes);
      setCurrentQuote(nextQuote);
      recordHistory(nextQuote);
      setJustCopiedId(null);
    },
    [currentQuote.id, customQuotes, recordHistory]
  );

  const handleSelectMood = useCallback(
    (mood: MoodType) => {
      const nextQuote = getRandomQuoteForMood(
        mood,
        mood === selectedMood ? moodQuote?.id : undefined,
        customQuotes
      );
      setSelectedMood(mood);
      setMoodQuote(nextQuote);
      recordHistory(nextQuote);
    },
    [selectedMood, moodQuote?.id, customQuotes, recordHistory]
  );

  const handleNextMoodQuote = useCallback(() => {
    if (!selectedMood) return;
    const nextQuote = getRandomQuoteForMood(
      selectedMood,
      moodQuote?.id,
      customQuotes
    );
    setMoodQuote(nextQuote);
    recordHistory(nextQuote);
  }, [selectedMood, moodQuote?.id, customQuotes, recordHistory]);

  const handleToggleFavorite = useCallback(
    (quote: Quote) => {
      setFavoriteIds((prev) => {
        const exists = prev.includes(quote.id);
        const next = exists
          ? prev.filter((id) => id !== quote.id)
          : [quote.id, ...prev];
        const saved = saveFavorites(next);
        if (!saved) {
          showToast('Could not persist favorites locally.', 'error');
        } else {
          showToast(
            exists ? 'Removed from favorites.' : 'Saved to favorites.',
            exists ? 'info' : 'success'
          );
        }
        return next;
      });
    },
    [showToast]
  );

  const handleCopyQuote = useCallback(
    async (quote: Quote) => {
      const formatted = formatQuoteForShare(quote);
      const ok = await copyTextToClipboard(formatted);
      if (ok) {
        setJustCopiedId(quote.id);
        if (copyTimerRef.current) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => {
          setJustCopiedId(null);
        }, 2000);
        showToast('Quote copied to clipboard.', 'success');
      } else {
        showToast('Clipboard access failed. Please copy manually.', 'error');
      }
    },
    [showToast]
  );

  const handleClearHistory = useCallback(() => {
    setHistoryEntries([]);
    saveHistory([]);
    showToast('Quote history cleared.', 'info');
  }, [showToast]);

  const handleOpenInReader = useCallback(
    (quote: Quote) => {
      setCurrentQuote(quote);
      recordHistory(quote);
      setActiveView('discover');
    },
    [recordHistory]
  );

  // Keyboard shortcut: Spacebar for a new quote on Discover
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!hasEnteredApp || activeView !== 'discover' || shareQuote !== null) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        tag === 'BUTTON' ||
        tag === 'A'
      ) {
        return;
      }
      if (event.code === 'Space') {
        event.preventDefault();
        handleNewQuote();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasEnteredApp, activeView, shareQuote, handleNewQuote]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const allQuotes = useMemo(
    () => [...customQuotes, ...QUOTES],
    [customQuotes]
  );

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const favoriteQuotes = useMemo(() => {
    return favoriteIds
      .map((id) => getQuoteById(id, customQuotes))
      .filter((quote): quote is Quote => Boolean(quote));
  }, [favoriteIds, customQuotes]);

  const dailyQuote = useMemo(() => getDailyQuote(), []);
  const categoryPoolSize = useMemo(
    () => getQuotesByCategory(selectedCategory, customQuotes).length,
    [selectedCategory, customQuotes]
  );

  const handleAddCustomQuote = useCallback(
    (input: { text: string; author: string; category: QuoteCategory }) => {
      const newQuote: Quote = {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        text: input.text,
        author: input.author,
        category: input.category,
        isCustom: true,
        createdAt: new Date().toISOString(),
      };
      setCustomQuotes((prev) => {
        const next = [newQuote, ...prev];
        saveCustomQuotes(next);
        return next;
      });
      setCurrentQuote(newQuote);
      recordHistory(newQuote);
      showToast('Custom quote saved to your collection!', 'success');
    },
    [recordHistory, showToast]
  );

  const handleDeleteCustomQuote = useCallback(
    (id: string) => {
      const updatedCustom = customQuotes.filter((q) => q.id !== id);
      setCustomQuotes(updatedCustom);
      saveCustomQuotes(updatedCustom);

      setFavoriteIds((prev) => {
        if (!prev.includes(id)) return prev;
        const nextFavs = prev.filter((favId) => favId !== id);
        saveFavorites(nextFavs);
        return nextFavs;
      });

      setHistoryEntries((prev) => {
        if (!prev.some((entry) => entry.quoteId === id)) return prev;
        const nextHistory = prev.filter((entry) => entry.quoteId !== id);
        saveHistory(nextHistory);
        return nextHistory;
      });

      if (currentQuote.id === id) {
        setCurrentQuote(getRandomQuote(selectedCategory, id, updatedCustom));
      }
      if (moodQuote?.id === id && selectedMood) {
        setMoodQuote(getRandomQuoteForMood(selectedMood, id, updatedCustom));
      }
      if (shareQuote?.id === id) {
        setShareQuote(null);
      }

      showToast('Custom quote deleted.', 'info');
    },
    [
      customQuotes,
      currentQuote.id,
      selectedCategory,
      moodQuote?.id,
      selectedMood,
      shareQuote?.id,
      showToast,
    ]
  );

  const achievementSnapshot: AchievementProgressSnapshot = useMemo(
    () => ({
      quotesViewedCount: Math.max(historyEntries.length, 1),
      favoritesCount: favoriteIds.length,
      bestStreak: Math.max(streak.currentStreak, streak.longestStreak),
      journalCount: journalEntries.length,
      challengesCompletedCount:
        achievementState.completedChallengeDates.length,
      moodsRecordedCount: Object.keys(moodCalendarEntries).length,
      postersCreatedCount: achievementState.postersCreatedCount,
    }),
    [
      historyEntries.length,
      favoriteIds.length,
      streak.currentStreak,
      streak.longestStreak,
      journalEntries.length,
      achievementState.completedChallengeDates.length,
      moodCalendarEntries,
      achievementState.postersCreatedCount,
    ]
  );

  // Automatically unlock newly met achievements & queue celebratory animations
  useEffect(() => {
    const nowIso = new Date().toISOString();
    const { nextUnlockedAtById, newlyUnlocked, changed } =
      evaluateAchievements(achievementSnapshot, achievementState, nowIso);

    if (!changed) return;

    const updatedState: AchievementState = {
      ...achievementState,
      unlockedAtById: nextUnlockedAtById,
    };
    saveAchievementState(updatedState);
    setAchievementState(updatedState);

    if (newlyUnlocked.length > 0) {
      setCelebrationQueue((prev) => {
        const existingIds = new Set(prev.map((n) => n.achievement.id));
        const additions = newlyUnlocked
          .filter((a) => !existingIds.has(a.id))
          .map((achievement) => ({ achievement, unlockedAt: nowIso }));
        return additions.length > 0 ? [...prev, ...additions] : prev;
      });
    }
  }, [achievementSnapshot, achievementState]);

  // Auto-advance celebration queue every 4.5 seconds
  useEffect(() => {
    if (celebrationQueue.length === 0) return;
    const timer = window.setTimeout(() => {
      setCelebrationQueue((prev) => prev.slice(1));
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [celebrationQueue]);

  const handleToggleChallengeComplete = useCallback(() => {
    setChallengeCompleted((prev) => {
      const next = !prev;
      const saved = saveChallengeCompletion({
        dateKey: todayDateKey,
        challengeId: dailyChallenge.id,
        completed: next,
      });
      if (!saved) {
        showToast('Could not save challenge status locally.', 'error');
      } else {
        showToast(
          next
            ? "Today's inspiration challenge completed!"
            : 'Challenge marked as incomplete.',
          next ? 'success' : 'info'
        );
      }

      setAchievementState((prevState) => {
        const hasToday =
          prevState.completedChallengeDates.includes(todayDateKey);
        if (next && !hasToday) {
          const updated: AchievementState = {
            ...prevState,
            completedChallengeDates: [
              ...prevState.completedChallengeDates,
              todayDateKey,
            ],
          };
          saveAchievementState(updated);
          return updated;
        }
        if (!next && hasToday) {
          const updated: AchievementState = {
            ...prevState,
            completedChallengeDates: prevState.completedChallengeDates.filter(
              (d) => d !== todayDateKey
            ),
          };
          saveAchievementState(updated);
          return updated;
        }
        return prevState;
      });

      return next;
    });
  }, [todayDateKey, dailyChallenge.id, showToast]);

  const handlePosterCreated = useCallback(() => {
    setAchievementState((prev) => {
      const updated: AchievementState = {
        ...prev,
        postersCreatedCount: prev.postersCreatedCount + 1,
      };
      saveAchievementState(updated);
      return updated;
    });
  }, []);

  const handleStartJournalFromQuote = useCallback(
    (quote: Quote, mood?: MoodType) => {
      setJournalDraftQuote(quote);
      setJournalDraftMood(mood ?? null);
      setJournalComposerTrigger((prev) => prev + 1);
      setActiveView('journal');
      window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
    },
    [shouldReduceMotion]
  );

  const handleConsumeJournalDraft = useCallback(() => {
    setJournalComposerTrigger(0);
  }, []);

  const handleSaveJournalEntry = useCallback(
    (payload: {
      id?: string;
      reflection: string;
      mood: MoodType;
      quote: JournalQuoteSnapshot | null;
      entryDate: string;
    }) => {
      const nowIso = new Date().toISOString();
      if (payload.id) {
        setJournalEntries((prev) => {
          const next = prev.map((entry) =>
            entry.id === payload.id
              ? {
                  ...entry,
                  reflection: payload.reflection,
                  mood: payload.mood,
                  quote: payload.quote,
                  entryDate: payload.entryDate,
                  updatedAt: nowIso,
                }
              : entry
          );
          const saved = saveJournalEntries(next);
          if (!saved) {
            showToast('Could not save journal entry locally.', 'error');
          } else {
            showToast('Journal entry updated.', 'success');
          }
          return next;
        });
      } else {
        const newEntry: JournalEntry = {
          id: `journal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          reflection: payload.reflection,
          mood: payload.mood,
          quote: payload.quote,
          entryDate: payload.entryDate,
          createdAt: nowIso,
        };
        setJournalEntries((prev) => {
          const next = [newEntry, ...prev];
          const saved = saveJournalEntries(next);
          if (!saved) {
            showToast('Could not save journal entry locally.', 'error');
          } else {
            showToast('Saved to your Quote Journal.', 'success');
          }
          return next;
        });
      }
    },
    [showToast]
  );

  const handleDeleteJournalEntry = useCallback(
    (id: string) => {
      setJournalEntries((prev) => {
        const next = prev.filter((entry) => entry.id !== id);
        const saved = saveJournalEntries(next);
        if (!saved) {
          showToast('Could not update journal storage.', 'error');
        } else {
          showToast('Journal entry deleted.', 'info');
        }
        return next;
      });
    },
    [showToast]
  );

  const handleSaveMoodCalendarEntry = useCallback(
    (payload: { dateKey: string; mood: CalendarMoodType; note: string }) => {
      setMoodCalendarEntries((prev) => {
        const hadExisting = Boolean(prev[payload.dateKey]);
        const next: Record<string, MoodCalendarEntry> = {
          ...prev,
          [payload.dateKey]: {
            dateKey: payload.dateKey,
            mood: payload.mood,
            note: payload.note,
            updatedAt: new Date().toISOString(),
          },
        };
        const saved = saveMoodCalendarEntries(next);
        if (!saved) {
          showToast('Could not save mood entry locally.', 'error');
        } else {
          showToast(
            hadExisting
              ? 'Mood entry updated for this date.'
              : 'Mood logged on your calendar.',
            'success'
          );
        }
        return next;
      });
    },
    [showToast]
  );

  const handleDeleteMoodCalendarEntry = useCallback(
    (dateKey: string) => {
      setMoodCalendarEntries((prev) => {
        if (!prev[dateKey]) return prev;
        const next = { ...prev };
        delete next[dateKey];
        const saved = saveMoodCalendarEntries(next);
        if (!saved) {
          showToast('Could not update mood calendar storage.', 'error');
        } else {
          showToast('Mood entry removed.', 'info');
        }
        return next;
      });
    },
    [showToast]
  );

  const handleCreateCapsule = useCallback(
    (payload: {
      message: string;
      quote: JournalQuoteSnapshot | null;
      unlockDate: string;
    }) => {
      const newCapsule: TimeCapsule = {
        id: `capsule-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        message: payload.message,
        quote: payload.quote,
        unlockDate: payload.unlockDate,
        createdAt: new Date().toISOString(),
        isOpened: false,
        isRead: false,
      };
      setCapsules((prev) => {
        const next = [newCapsule, ...prev];
        const saved = saveTimeCapsules(next);
        if (!saved) {
          showToast('Could not save time capsule locally.', 'error');
        } else {
          showToast('Time capsule sealed for your future self!', 'success');
        }
        return next;
      });
    },
    [showToast]
  );

  const handleOpenCapsule = useCallback((id: string) => {
    setCapsules((prev) => {
      let changed = false;
      const next = prev.map((c) => {
        if (c.id === id && !c.isOpened) {
          changed = true;
          return {
            ...c,
            isOpened: true,
            openedAt: new Date().toISOString(),
          };
        }
        return c;
      });
      if (changed) {
        saveTimeCapsules(next);
      }
      return changed ? next : prev;
    });
  }, []);

  const handleToggleReadCapsule = useCallback(
    (id: string) => {
      setCapsules((prev) => {
        let nextIsRead = false;
        const next = prev.map((c) => {
          if (c.id === id) {
            nextIsRead = !c.isRead;
            return { ...c, isRead: nextIsRead };
          }
          return c;
        });
        const saved = saveTimeCapsules(next);
        if (!saved) {
          showToast('Could not update capsule status.', 'error');
        } else {
          showToast(
            nextIsRead ? 'Capsule marked as read.' : 'Capsule marked as unread.',
            'info'
          );
        }
        return next;
      });
    },
    [showToast]
  );

  const handleDeleteCapsule = useCallback(
    (id: string) => {
      setCapsules((prev) => {
        const next = prev.filter((c) => c.id !== id);
        const saved = saveTimeCapsules(next);
        if (!saved) {
          showToast('Could not update capsule storage.', 'error');
        } else {
          showToast('Time capsule deleted.', 'info');
        }
        return next;
      });
    },
    [showToast]
  );

  const handleRecordPuzzleGameComplete = useCallback(
    (payload: { mode: PuzzleMode; score: number; correctCount: number }) => {
      setPuzzleStats((prev) => {
        const next: PuzzleStats = {
          gamesPlayed: prev.gamesPlayed + 1,
          bestScore: Math.max(prev.bestScore, payload.score),
          totalScore: prev.totalScore + payload.score,
          totalCorrect: prev.totalCorrect + payload.correctCount,
          bestScoreByMode: {
            ...prev.bestScoreByMode,
            [payload.mode]: Math.max(
              prev.bestScoreByMode[payload.mode] ?? 0,
              payload.score
            ),
          },
          gamesPlayedByMode: {
            ...prev.gamesPlayedByMode,
            [payload.mode]: (prev.gamesPlayedByMode[payload.mode] ?? 0) + 1,
          },
        };
        savePuzzleStats(next);
        return next;
      });
    },
    []
  );

  const cleanupOrphanScrapbookImages = useCallback(
    (previousPages: ScrapbookPage[], nextPages: ScrapbookPage[]) => {
      const nextUsedIds = new Set<string>();
      for (const page of nextPages) {
        for (const el of page.elements) {
          if (el.type === 'image' && el.imageId) {
            nextUsedIds.add(el.imageId);
          }
        }
      }
      for (const page of previousPages) {
        for (const el of page.elements) {
          if (el.type === 'image' && el.imageId && !nextUsedIds.has(el.imageId)) {
            void deleteScrapbookImage(el.imageId);
          }
        }
      }
    },
    []
  );

  const handleCreateScrapbookPage = useCallback(() => {
    setScrapbookPages((prev) => {
      const nowIso = new Date().toISOString();
      const newPage: ScrapbookPage = {
        id: `scrap-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: `Scrapbook Page ${prev.length + 1}`,
        background: 'cream-linen',
        elements: [],
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      const next = [newPage, ...prev];
      const saved = saveScrapbookPages(next);
      if (!saved) {
        showToast('Local storage is nearly full — new page kept in session.', 'info');
      } else {
        showToast('Created a new scrapbook page!', 'success');
      }
      return next;
    });
  }, [showToast]);

  const handleUpdateScrapbookPage = useCallback(
    (updatedPage: ScrapbookPage) => {
      setScrapbookPages((prev) => {
        const next = prev.map((p) => (p.id === updatedPage.id ? updatedPage : p));
        const saved = saveScrapbookPages(next);
        if (!saved) {
          showToast('Could not persist scrapbook changes locally.', 'error');
        }
        cleanupOrphanScrapbookImages(prev, next);
        return next;
      });
    },
    [cleanupOrphanScrapbookImages, showToast]
  );

  const handleDuplicateScrapbookPage = useCallback(
    (pageId: string) => {
      setScrapbookPages((prev) => {
        const target = prev.find((p) => p.id === pageId);
        if (!target) return prev;
        const nowIso = new Date().toISOString();
        const copy: ScrapbookPage = {
          ...target,
          id: `scrap-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: `${target.title || 'Scrapbook Page'} (Copy)`,
          createdAt: nowIso,
          updatedAt: nowIso,
          elements: target.elements.map((el, idx) => ({
            ...el,
            id: `${el.type}-${Date.now()}-${idx}-${Math.random()
              .toString(36)
              .slice(2, 5)}`,
          })),
        };
        const next = [copy, ...prev];
        const saved = saveScrapbookPages(next);
        if (!saved) {
          showToast('Local storage limit reached while saving duplicate.', 'error');
        } else {
          showToast('Scrapbook page duplicated!', 'success');
        }
        return next;
      });
    },
    [showToast]
  );

  const handleDeleteScrapbookPage = useCallback(
    (pageId: string) => {
      setScrapbookPages((prev) => {
        const next = prev.filter((p) => p.id !== pageId);
        const saved = saveScrapbookPages(next);
        if (!saved) {
          showToast('Could not update scrapbook storage.', 'error');
        } else {
          showToast('Scrapbook page deleted.', 'info');
        }
        cleanupOrphanScrapbookImages(prev, next);
        return next;
      });
    },
    [cleanupOrphanScrapbookImages, showToast]
  );

  const handleSaveMatchmakerPreferences = useCallback(
    (next: MatchmakerPreferences, toastMessage?: string) => {
      setMatchmakerPrefs(next);
      saveMatchmakerPreferences(next);
      if (toastMessage) {
        showToast(toastMessage, 'success');
      }
    },
    [showToast]
  );

  const handleCreateGoal = useCallback(
    (
      goalData: Omit<
        PersonalGoal,
        'id' | 'createdAt' | 'updatedAt' | 'isCompleted' | 'completedAt'
      >
    ) => {
      const nowIso = new Date().toISOString();
      const newGoal: PersonalGoal = {
        ...goalData,
        id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        isCompleted: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setGoals((prev) => {
        const next = [newGoal, ...prev];
        saveGoals(next);
        return next;
      });
      showToast('Goal created! Stay inspired.', 'success');
    },
    [showToast]
  );

  const handleUpdateGoal = useCallback(
    (updatedGoal: PersonalGoal, toastMessage?: string) => {
      setGoals((prev) => {
        const next = prev.map((g) =>
          g.id === updatedGoal.id ? updatedGoal : g
        );
        saveGoals(next);
        return next;
      });
      if (toastMessage) {
        showToast(toastMessage, 'success');
      }
    },
    [showToast]
  );

  const handleCompleteGoal = useCallback(
    (goalId: string): PersonalGoal | null => {
      const target = goals.find((g) => g.id === goalId);
      if (!target) return null;
      const nowIso = new Date().toISOString();
      const completedGoal: PersonalGoal = {
        ...target,
        isCompleted: true,
        completedAt: nowIso,
        updatedAt: nowIso,
        manualProgress: 100,
        milestones: target.milestones.map((m) => ({ ...m, completed: true })),
      };
      setGoals((prev) => {
        const next = prev.map((g) => (g.id === goalId ? completedGoal : g));
        saveGoals(next);
        return next;
      });
      showToast('Goal completed! Congratulations!', 'success');
      return completedGoal;
    },
    [goals, showToast]
  );

  const handleReopenGoal = useCallback(
    (goalId: string) => {
      const nowIso = new Date().toISOString();
      setGoals((prev) => {
        const next = prev.map((g) =>
          g.id === goalId
            ? {
                ...g,
                isCompleted: false,
                completedAt: undefined,
                updatedAt: nowIso,
              }
            : g
        );
        saveGoals(next);
        return next;
      });
      showToast('Goal reopened as active.', 'info');
    },
    [showToast]
  );

  const handleDeleteGoal = useCallback(
    (goalId: string) => {
      setGoals((prev) => {
        const next = prev.filter((g) => g.id !== goalId);
        saveGoals(next);
        return next;
      });
      showToast('Goal deleted.', 'info');
    },
    [showToast]
  );

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      showToast(
        next === 'dark' ? 'Dark mode enabled.' : 'Light mode enabled.',
        'info'
      );
      return next;
    });
  }, [showToast]);

  const unlockedAchievementsCount = Object.keys(
    achievementState.unlockedAtById
  ).length;

  const readyUnreadCapsulesCount = useMemo(
    () =>
      capsules.filter((c) => c.unlockDate <= todayDateKey && !c.isRead).length,
    [capsules, todayDateKey]
  );

  const activeGoalsCount = useMemo(
    () => goals.filter((g) => !g.isCompleted).length,
    [goals]
  );

  // Listen for #secret=... hash changes in the URL
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash.startsWith('#secret=')) {
        const decoded = decodeSecretMessagePayload(window.location.hash);
        if (decoded) {
          setIncomingSecretMessage(decoded);
          setActiveView('secret-message');
          setHasEnteredApp(true);
        }
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleSaveExternalQuoteToFavorites = useCallback(
    (quote: Quote) => {
      const existsInBuiltIn = QUOTES.some((q) => q.id === quote.id);
      if (!existsInBuiltIn) {
        setCustomQuotes((prev) => {
          if (prev.some((q) => q.id === quote.id)) return prev;
          const next = [{ ...quote, isCustom: true }, ...prev];
          saveCustomQuotes(next);
          return next;
        });
      }
      handleToggleFavorite(quote);
    },
    [handleToggleFavorite]
  );

  const handleCopyRawText = useCallback(
    async (text: string) => {
      const ok = await copyTextToClipboard(text);
      showToast(
        ok ? 'Copied to clipboard.' : 'Clipboard access failed.',
        ok ? 'success' : 'error'
      );
    },
    [showToast]
  );

  const handleRecordFortuneOpened = useCallback(() => {
    setExperienceStats((prev) => {
      const next = { ...prev, fortunesOpened: prev.fortunesOpened + 1 };
      saveExperienceStats(next);
      return next;
    });
  }, []);

  const handleRecordBlindReveal = useCallback(() => {
    setExperienceStats((prev) => {
      const next = { ...prev, blindRevealsCount: prev.blindRevealsCount + 1 };
      saveExperienceStats(next);
      return next;
    });
  }, []);

  const handleRecordStoryCompleted = useCallback(() => {
    setExperienceStats((prev) => {
      const next = { ...prev, storiesCompleted: prev.storiesCompleted + 1 };
      saveExperienceStats(next);
      return next;
    });
  }, []);

  const handleSaveComparison = useCallback(
    (item: Omit<ThenVsNowComparison, 'id' | 'updatedAt'>) => {
      const nextItem: ThenVsNowComparison = {
        ...item,
        id: `tvn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        updatedAt: new Date().toISOString(),
      };
      setThenVsNowComparisons((prev) => {
        const next = [nextItem, ...prev];
        saveThenVsNowComparisons(next);
        return next;
      });
      showToast('Then vs. Now reflection saved!', 'success');
    },
    [showToast]
  );

  const handleDeleteComparison = useCallback(
    (id: string) => {
      setThenVsNowComparisons((prev) => {
        const next = prev.filter((c) => c.id !== id);
        saveThenVsNowComparisons(next);
        return next;
      });
      showToast('Comparison removed.', 'info');
    },
    [showToast]
  );

  const handleSwipeDecision = useCallback(
    (quote: Quote, action: 'save' | 'skip') => {
      setSwipeDiscovery((prev) => {
        const next: SwipeDiscoveryState = {
          savedIds:
            action === 'save' && !prev.savedIds.includes(quote.id)
              ? [quote.id, ...prev.savedIds]
              : prev.savedIds,
          skippedIds:
            action === 'skip' && !prev.skippedIds.includes(quote.id)
              ? [quote.id, ...prev.skippedIds]
              : prev.skippedIds,
          totalSwiped: prev.totalSwiped + 1,
        };
        saveSwipeDiscoveryState(next);
        return next;
      });
      setSwipeUndoStack((prev) => [...prev, { id: quote.id, action }]);
      if (action === 'save' && !favoriteSet.has(quote.id)) {
        handleToggleFavorite(quote);
      }
      recordHistory(quote);
    },
    [favoriteSet, handleToggleFavorite, recordHistory]
  );

  const handleUndoSwipe = useCallback(() => {
    setSwipeUndoStack((prevStack) => {
      if (prevStack.length === 0) return prevStack;
      const last = prevStack[prevStack.length - 1];
      setSwipeDiscovery((prev) => {
        const next: SwipeDiscoveryState = {
          savedIds:
            last.action === 'save'
              ? prev.savedIds.filter((id) => id !== last.id)
              : prev.savedIds,
          skippedIds:
            last.action === 'skip'
              ? prev.skippedIds.filter((id) => id !== last.id)
              : prev.skippedIds,
          totalSwiped: Math.max(0, prev.totalSwiped - 1),
        };
        saveSwipeDiscoveryState(next);
        return next;
      });
      showToast('Last swipe undone.', 'info');
      return prevStack.slice(0, -1);
    });
  }, [showToast]);

  const handleResetSwipeDeck = useCallback(() => {
    const empty: SwipeDiscoveryState = {
      savedIds: [],
      skippedIds: [],
      totalSwiped: 0,
    };
    setSwipeDiscovery(empty);
    setSwipeUndoStack([]);
    saveSwipeDiscoveryState(empty);
    showToast('Swipe deck reset!', 'info');
  }, [showToast]);

  const handleSaveArtwork = useCallback(
    (art: Omit<SavedColorArtwork, 'id' | 'createdAt'>) => {
      const nextItem: SavedColorArtwork = {
        ...art,
        id: `art-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      setSavedArtworks((prev) => {
        const next = [nextItem, ...prev];
        saveSavedColorArtworks(next);
        return next;
      });
      showToast('Color Emotion artwork saved!', 'success');
    },
    [showToast]
  );

  const handleDeleteArtwork = useCallback(
    (id: string) => {
      setSavedArtworks((prev) => {
        const next = prev.filter((a) => a.id !== id);
        saveSavedColorArtworks(next);
        return next;
      });
      showToast('Artwork deleted.', 'info');
    },
    [showToast]
  );

  const handleCompleteJourneyDay = useCallback(
    (day: number, note: string) => {
      const todayKey = getLocalDateKey();
      setJourney30State((prev) => {
        const completedDays = prev.completedDays.includes(day)
          ? prev.completedDays
          : [...prev.completedDays, day].sort((a, b) => a - b);
        const notesByDay = { ...prev.notesByDay };
        if (note) {
          notesByDay[day] = note;
        }
        const diff =
          prev.lastCompletedDate === todayKey ? 0 : 1;
        const next: Journey30State = {
          completedDays,
          notesByDay,
          lastCompletedDate: todayKey,
          streakDays:
            prev.lastCompletedDate === null
              ? 1
              : Math.max(completedDays.length, prev.streakDays + diff),
        };
        saveJourney30State(next);
        return next;
      });
      showToast(`Day ${day} of your 30-Day Journey completed!`, 'success');
    },
    [showToast]
  );

  const handleSaveJourneyNote = useCallback(
    (day: number, note: string) => {
      setJourney30State((prev) => {
        const next: Journey30State = {
          ...prev,
          notesByDay: { ...prev.notesByDay, [day]: note },
        };
        saveJourney30State(next);
        return next;
      });
      showToast(`Note saved for Day ${day}.`, 'success');
    },
    [showToast]
  );

  const handleSaveSecretMessage = useCallback((payload: SecretMessagePayload) => {
    setSecretMessages((prev) => {
      if (prev.some((m) => m.id === payload.id)) return prev;
      const next = [payload, ...prev];
      saveSecretMessages(next);
      return next;
    });
  }, []);

  const handleDeleteSecretMessage = useCallback(
    (id: string) => {
      setSecretMessages((prev) => {
        const next = prev.filter((m) => m.id !== id);
        saveSecretMessages(next);
        return next;
      });
      showToast('Sealed message removed from history.', 'info');
    },
    [showToast]
  );

  const handleClearIncomingSecret = useCallback(() => {
    setIncomingSecretMessage(null);
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#secret=')) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`
      );
    }
  }, []);

  const handleSaveRemixToFavorites = useCallback(
    (remix: QuoteRemixItem) => {
      setQuoteRemixes((prev) => {
        const next = [remix, ...prev];
        saveQuoteRemixes(next);
        return next;
      });
      const remixQuote: Quote = {
        id: remix.id,
        text: remix.text,
        author: remix.authorLabel,
        category: 'Wisdom',
        isCustom: true,
        createdAt: remix.createdAt,
      };
      setCustomQuotes((prev) => {
        const next = [remixQuote, ...prev];
        saveCustomQuotes(next);
        return next;
      });
      setFavoriteIds((prev) => {
        if (prev.includes(remix.id)) return prev;
        const next = [remix.id, ...prev];
        saveFavorites(next);
        return next;
      });
      showToast('Original quote remix saved to Favorites!', 'success');
    },
    [showToast]
  );

  const handleDeleteRemix = useCallback(
    (id: string) => {
      setQuoteRemixes((prev) => {
        const next = prev.filter((r) => r.id !== id);
        saveQuoteRemixes(next);
        return next;
      });
      showToast('Remix removed.', 'info');
    },
    [showToast]
  );

  const collectibleEvalContext: CollectibleEvalContext = useMemo(
    () => ({
      snapshot: achievementSnapshot,
      experienceStats,
      journeyCompletedDays: journey30State.completedDays.length,
      goalsCompleted: goals.filter((g) => g.isCompleted).length,
      remixesCount: quoteRemixes.length,
      artworksCount: savedArtworks.length,
      puzzleGamesPlayed: puzzleStats.gamesPlayed,
    }),
    [
      achievementSnapshot,
      experienceStats,
      journey30State.completedDays.length,
      goals,
      quoteRemixes.length,
      savedArtworks.length,
      puzzleStats.gamesPlayed,
    ]
  );

  const inspirationDnaProfile = useMemo(
    () =>
      computeInspirationDna({
        favoriteQuotes,
        journalEntries,
        moodCalendarEntries,
        historyEntries,
        goals,
        achievementState,
        journey30: journey30State,
        swipeDiscovery,
        remixesCount: quoteRemixes.length,
        artworksCount: savedArtworks.length,
        scrapbookPagesCount: scrapbookPages.length,
        puzzleGamesPlayed: puzzleStats.gamesPlayed,
        streakBest: Math.max(streak.currentStreak, streak.longestStreak),
      }),
    [
      favoriteQuotes,
      journalEntries,
      moodCalendarEntries,
      historyEntries,
      goals,
      achievementState,
      journey30State,
      swipeDiscovery,
      quoteRemixes.length,
      savedArtworks.length,
      scrapbookPages.length,
      puzzleStats.gamesPlayed,
      streak.currentStreak,
      streak.longestStreak,
    ]
  );

  const handleExploreApp = useCallback(() => {
    try {
      if (typeof window !== 'undefined' && window.sessionStorage) {
        window.sessionStorage.setItem(SESSION_WELCOME_KEY, 'true');
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    } catch {
      // ignore storage errors
    }
    setActiveView('discover');
    setHasEnteredApp(true);
  }, []);

  const handleLogout = useCallback(() => {
    try {
      if (typeof window !== 'undefined' && window.sessionStorage) {
        window.sessionStorage.removeItem(SESSION_WELCOME_KEY);
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    } catch {
      // ignore storage errors
    }
    setActiveView('discover');
    setHasEnteredApp(false);
  }, []);

  return (
    <AnimatePresence mode="wait">
      {!hasEnteredApp ? (
        <WelcomeScreen
          key="welcome"
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onExplore={handleExploreApp}
        />
      ) : (
        <motion.div
          key="main-app"
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{
            duration: shouldReduceMotion ? 0.15 : 0.4,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="relative min-h-screen flex flex-col lg:flex-row bg-[#fbf7f1] text-[#241934] dark:bg-[#13111a] dark:text-[#f6f4f0] transition-colors duration-200"
        >
          <AmbientBackdrop />

      <SidebarNav
        activeView={activeView}
        onChangeView={handleNavigateView}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onLogout={handleLogout}
        favoritesCount={favoriteQuotes.length}
        historyCount={historyEntries.length}
        journalCount={journalEntries.length}
        achievementsUnlockedCount={unlockedAchievementsCount}
        capsulesUnlockedUnreadCount={readyUnreadCapsulesCount}
        activeGoalsCount={activeGoalsCount}
        streakDays={streak.currentStreak}
        challengeCompleted={challengeCompleted}
        journeyCompletedDays={journey30State.completedDays.length}
      />

      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-5 pb-[calc(6rem+var(--app-safe-bottom,0px))] sm:px-8 sm:py-8 sm:pb-24 lg:pb-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeView}
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{
                duration: shouldReduceMotion ? 0.12 : 0.2,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {activeView === 'discover' && (
                <div className="mx-auto max-w-3xl space-y-6 sm:space-y-7">
                  {/* Editorial hero & category filter */}
                  <div className="space-y-4 text-center">
                    <div className="space-y-2">
                      <div
                        aria-hidden="true"
                        className="flex items-center justify-center gap-3"
                      >
                        <span className="h-px w-10 bg-gradient-to-r from-transparent via-[#c99442]/55 to-[#8e72dc]/60" />
                        <svg
                          viewBox="0 0 16 16"
                          className="h-3.5 w-3.5 text-[#c99442] dark:text-[#e2b86d]"
                        >
                          <path
                            d="M8 0.5L9.7 6.3L15.5 8L9.7 9.7L8 15.5L6.3 9.7L0.5 8L6.3 6.3L8 0.5Z"
                            fill="currentColor"
                          />
                        </svg>
                        <span className="h-px w-10 bg-gradient-to-l from-transparent via-[#c99442]/55 to-[#8e72dc]/60" />
                      </div>

                      <h1 className="font-serif text-[2rem] sm:text-[2.65rem] font-semibold tracking-tight leading-tight text-[#241934] dark:text-[#f7f4ef] text-balance">
                        A little inspiration, every day.
                      </h1>
                      <p className="mx-auto max-w-xl text-sm sm:text-base text-[#5c4f6c] dark:text-[#b7afc9]">
                        Discover words that inspire your next chapter.
                      </p>
                    </div>

                    <CategoryTabs
                      selectedCategory={selectedCategory}
                      onSelectCategory={handleSelectCategory}
                    />
                  </div>

                  {/* Dominant focal Quote Card */}
                  <QuoteCard
                    quote={currentQuote}
                    selectedCategory={selectedCategory}
                    poolSize={categoryPoolSize}
                    isFavorite={favoriteSet.has(currentQuote.id)}
                    justCopied={justCopiedId === currentQuote.id}
                    onNewQuote={handleNewQuote}
                    onToggleFavorite={handleToggleFavorite}
                    onCopy={handleCopyQuote}
                    onShare={setShareQuote}
                    onJournal={(q) => handleStartJournalFromQuote(q)}
                  />

                  {/* Custom Quote Creator & Manager */}
                  <CustomQuoteSection
                    customQuotes={customQuotes}
                    existingQuotes={allQuotes}
                    onAddCustomQuote={handleAddCustomQuote}
                    onDeleteCustomQuote={handleDeleteCustomQuote}
                    onSelectQuote={handleOpenInReader}
                  />
                </div>
              )}

              {activeView === 'mood-quotes' && (
                <div className="mx-auto max-w-3xl space-y-6">
                  <div className="space-y-1.5 text-center">
                    <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
                      Mood-Based Quotes
                    </h1>
                    <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
                      Choose how you feel right now to receive a grounded
                      reflection.
                    </p>
                  </div>

                  <MoodQuoteSection
                    selectedMood={selectedMood}
                    moodQuote={moodQuote}
                    isFavorite={moodQuote ? favoriteSet.has(moodQuote.id) : false}
                    onSelectMood={handleSelectMood}
                    onNextMoodQuote={handleNextMoodQuote}
                    onToggleFavorite={handleToggleFavorite}
                    onCopy={handleCopyQuote}
                    onShare={setShareQuote}
                    onJournal={(q, mood) => handleStartJournalFromQuote(q, mood)}
                  />
                </div>
              )}

              {activeView === 'daily-challenge' && (
                <div className="mx-auto max-w-3xl space-y-6">
                  <div className="space-y-1.5 text-center">
                    <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
                      Daily Challenge
                    </h1>
                    <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
                      One intentional prompt each day to turn reflection into
                      habit.
                    </p>
                  </div>

                  <DailyChallengeSection
                    challenge={dailyChallenge}
                    completed={challengeCompleted}
                    onToggleComplete={handleToggleChallengeComplete}
                  />

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveView('daily')}
                      className="rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1d1c24] px-4 py-2 text-xs font-medium text-[#323039] dark:text-[#ece9e2] hover:bg-[#f4eee5] dark:hover:bg-[#262430] transition-colors cursor-pointer"
                    >
                      Open Daily Quote
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveView('achievements')}
                      className="rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1d1c24] px-4 py-2 text-xs font-medium text-[#323039] dark:text-[#ece9e2] hover:bg-[#f4eee5] dark:hover:bg-[#262430] transition-colors cursor-pointer"
                    >
                      View Challenge Achievements
                    </button>
                  </div>
                </div>
              )}

              {activeView === 'streak' && (
                <div className="mx-auto max-w-3xl space-y-6">
                  <div className="space-y-1.5 text-center">
                    <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
                      Quote Streak
                    </h1>
                    <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
                      Consistent daily visits build lasting perspective and unlock
                      milestones.
                    </p>
                  </div>

                  <StreakWidget streak={streak} />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-5 space-y-2">
                      <p className="text-xs font-medium text-[#6c6876] dark:text-[#9c98a8]">
                        Quotes Explored
                      </p>
                      <p className="font-serif text-3xl font-semibold tabular-nums text-[#1f2024] dark:text-[#f6f4f0]">
                        {historyEntries.length}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveView('discover')}
                        className="text-xs font-medium text-[#5b49be] dark:text-[#b9acff] hover:underline cursor-pointer"
                      >
                        Read a new quote →
                      </button>
                    </div>

                    <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-5 space-y-2">
                      <p className="text-xs font-medium text-[#6c6876] dark:text-[#9c98a8]">
                        Unlocked Achievements
                      </p>
                      <p className="font-serif text-3xl font-semibold tabular-nums text-[#1f2024] dark:text-[#f6f4f0]">
                        {unlockedAchievementsCount}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveView('achievements')}
                        className="text-xs font-medium text-[#5b49be] dark:text-[#b9acff] hover:underline cursor-pointer"
                      >
                        Explore streak badges →
                      </button>
                    </div>
                  </div>
                </div>
              )}

            {activeView === 'daily' && (
              <div className="mx-auto max-w-3xl space-y-8">
                <DailyQuoteSection
                  dailyQuote={dailyQuote}
                  isFavorite={favoriteSet.has(dailyQuote.id)}
                  onToggleFavorite={handleToggleFavorite}
                  onCopy={handleCopyQuote}
                  onShare={setShareQuote}
                  onJournal={(q) => handleStartJournalFromQuote(q)}
                  onInspectInHome={handleOpenInReader}
                  variant="full"
                />

                <DailyChallengeSection
                  challenge={dailyChallenge}
                  completed={challengeCompleted}
                  onToggleComplete={handleToggleChallengeComplete}
                />
              </div>
            )}

            {activeView === 'favorites' && (
              <FavoritesView
                favoriteQuotes={favoriteQuotes}
                onToggleFavorite={handleToggleFavorite}
                onCopy={handleCopyQuote}
                onShare={setShareQuote}
                onJournal={(q) => handleStartJournalFromQuote(q)}
                onSelectQuote={handleOpenInReader}
                onNavigateHome={() => setActiveView('discover')}
              />
            )}

            {activeView === 'history' && (
              <HistoryView
                historyEntries={historyEntries}
                customQuotes={customQuotes}
                favoriteIds={favoriteSet}
                onToggleFavorite={handleToggleFavorite}
                onCopy={handleCopyQuote}
                onShare={setShareQuote}
                onSelectQuote={handleOpenInReader}
                onClearHistory={handleClearHistory}
                onNavigateHome={() => setActiveView('discover')}
              />
            )}

            {activeView === 'journal' && (
              <JournalView
                entries={journalEntries}
                allQuotes={allQuotes}
                currentHomeQuote={currentQuote}
                dailyQuote={dailyQuote}
                draftQuote={journalDraftQuote}
                draftMood={journalDraftMood}
                composerTrigger={journalComposerTrigger}
                onConsumeDraft={handleConsumeJournalDraft}
                onSaveEntry={handleSaveJournalEntry}
                onDeleteEntry={handleDeleteJournalEntry}
                onOpenQuoteInHome={handleOpenInReader}
              />
            )}

            {activeView === 'mood-calendar' && (
              <MoodCalendarView
                entries={moodCalendarEntries}
                onSaveEntry={handleSaveMoodCalendarEntry}
                onDeleteEntry={handleDeleteMoodCalendarEntry}
              />
            )}

            {activeView === 'poster-studio' && (
              <PosterStudioView
                allQuotes={allQuotes}
                favoriteQuotes={favoriteQuotes}
                currentHomeQuote={currentQuote}
                dailyQuote={dailyQuote}
                onPosterCreated={handlePosterCreated}
                onNotify={showToast}
              />
            )}

            {activeView === 'achievements' && (
              <AchievementsView
                unlockedAtById={achievementState.unlockedAtById}
                snapshot={achievementSnapshot}
              />
            )}

            {activeView === 'capsules' && (
              <TimeCapsuleView
                capsules={capsules}
                allQuotes={allQuotes}
                currentHomeQuote={currentQuote}
                dailyQuote={dailyQuote}
                onCreateCapsule={handleCreateCapsule}
                onOpenCapsule={handleOpenCapsule}
                onToggleReadCapsule={handleToggleReadCapsule}
                onDeleteCapsule={handleDeleteCapsule}
              />
            )}

            {activeView === 'compass' && (
              <DecisionCompassView
                allQuotes={allQuotes}
                favoriteIds={favoriteSet}
                justCopiedId={justCopiedId}
                onToggleFavorite={handleToggleFavorite}
                onCopy={handleCopyQuote}
                onShare={setShareQuote}
                onJournal={(q) => handleStartJournalFromQuote(q)}
                onSelectQuoteInHome={handleOpenInReader}
              />
            )}

            {activeView === 'puzzle' && (
              <QuotePuzzleView
                allQuotes={allQuotes}
                stats={puzzleStats}
                favoriteIds={favoriteSet}
                justCopiedId={justCopiedId}
                onRecordGameComplete={handleRecordPuzzleGameComplete}
                onToggleFavorite={handleToggleFavorite}
                onCopy={handleCopyQuote}
                onShare={setShareQuote}
              />
            )}

            {activeView === 'scrapbook' && (
              <ScrapbookView
                pages={scrapbookPages}
                allQuotes={allQuotes}
                currentHomeQuote={currentQuote}
                onCreatePage={handleCreateScrapbookPage}
                onUpdatePage={handleUpdateScrapbookPage}
                onDuplicatePage={handleDuplicateScrapbookPage}
                onDeletePage={handleDeleteScrapbookPage}
                onNotify={showToast}
              />
            )}

            {activeView === 'matchmaker' && (
              <QuoteMatchmakerView
                allQuotes={allQuotes}
                favoriteQuotes={favoriteQuotes}
                favoriteIds={favoriteSet}
                historyEntries={historyEntries}
                preferences={matchmakerPrefs}
                justCopiedId={justCopiedId}
                onSavePreferences={handleSaveMatchmakerPreferences}
                onToggleFavorite={handleToggleFavorite}
                onCopy={handleCopyQuote}
                onShare={setShareQuote}
                onJournal={(q) => handleStartJournalFromQuote(q)}
              />
            )}

            {activeView === 'goals' && (
              <GoalTrackerView
                goals={goals}
                allQuotes={allQuotes}
                favoriteQuotes={favoriteQuotes}
                currentHomeQuote={currentQuote}
                dailyQuote={dailyQuote}
                onCreateGoal={handleCreateGoal}
                onUpdateGoal={handleUpdateGoal}
                onCompleteGoal={handleCompleteGoal}
                onReopenGoal={handleReopenGoal}
                onDeleteGoal={handleDeleteGoal}
              />
            )}

            {activeView === 'feature-hub' && (
              <FeatureHubView onNavigate={setActiveView} />
            )}

            {activeView === 'galaxy' && (
              <InspirationGalaxyView
                snapshot={achievementSnapshot}
                goalsCount={goals.length}
                goalsCompletedCount={goals.filter((g) => g.isCompleted).length}
                capsulesCount={capsules.length}
                journeyCompletedDays={journey30State.completedDays.length}
                puzzleGamesPlayed={puzzleStats.gamesPlayed}
                unlockedAchievementsCount={unlockedAchievementsCount}
                totalAchievementsCount={ACHIEVEMENTS.length}
                onNavigate={setActiveView}
              />
            )}

            {activeView === 'fortune-box' && (
              <QuoteFortuneBoxView
                allQuotes={allQuotes}
                favoriteIds={favoriteSet}
                fortunesOpenedCount={experienceStats.fortunesOpened}
                onRecordFortuneOpened={handleRecordFortuneOpened}
                onToggleFavorite={handleToggleFavorite}
                onCopy={handleCopyQuote}
              />
            )}

            {activeView === 'then-vs-now' && (
              <ThenVsNowView
                journalEntries={journalEntries}
                comparisons={thenVsNowComparisons}
                onSaveComparison={handleSaveComparison}
                onDeleteComparison={handleDeleteComparison}
                onNavigate={setActiveView}
              />
            )}

            {activeView === 'swipe-discovery' && (
              <QuoteSwipeView
                allQuotes={allQuotes}
                favoriteIds={favoriteSet}
                swipeState={swipeDiscovery}
                onSwipeDecision={handleSwipeDecision}
                onUndoSwipe={handleUndoSwipe}
                onResetSwipeDeck={handleResetSwipeDeck}
              />
            )}

            {activeView === 'choose-story' && (
              <ChooseYourStoryView
                allQuotes={allQuotes}
                favoriteIds={favoriteSet}
                storiesCompletedCount={experienceStats.storiesCompleted}
                onRecordStoryCompleted={handleRecordStoryCompleted}
                onToggleFavorite={handleToggleFavorite}
                onCopy={handleCopyQuote}
              />
            )}

            {activeView === 'collectibles' && (
              <CollectiblesView evalContext={collectibleEvalContext} />
            )}

            {activeView === 'cultures' && (
              <CulturesQuotesView
                favoriteIds={favoriteSet}
                onSaveCulturalQuote={handleSaveExternalQuoteToFavorites}
                onCopyText={handleCopyRawText}
              />
            )}

            {activeView === 'soundscape' && (
              <SoundscapeView
                allQuotes={allQuotes}
                favoriteIds={favoriteSet}
                onToggleFavorite={handleToggleFavorite}
              />
            )}

            {activeView === 'color-emotion' && (
              <ColorEmotionView
                allQuotes={allQuotes}
                currentHomeQuote={currentQuote}
                savedArtworks={savedArtworks}
                onSaveArtwork={handleSaveArtwork}
                onDeleteArtwork={handleDeleteArtwork}
                onNotify={showToast}
              />
            )}

            {activeView === 'journey-30' && (
              <Journey30View
                allQuotes={allQuotes}
                journeyState={journey30State}
                onCompleteDay={handleCompleteJourneyDay}
                onSaveDayNote={handleSaveJourneyNote}
              />
            )}

            {activeView === 'secret-message' && (
              <SecretMessageView
                allQuotes={allQuotes}
                currentHomeQuote={currentQuote}
                savedMessages={secretMessages}
                incomingSecret={incomingSecretMessage}
                onClearIncomingSecret={handleClearIncomingSecret}
                onSaveSecretMessage={handleSaveSecretMessage}
                onDeleteSecretMessage={handleDeleteSecretMessage}
                onNotify={showToast}
              />
            )}

            {activeView === 'blind-reveal' && (
              <BlindRevealView
                allQuotes={allQuotes}
                favoriteIds={favoriteSet}
                blindRevealsCount={experienceStats.blindRevealsCount}
                onRecordBlindReveal={handleRecordBlindReveal}
                onToggleFavorite={handleToggleFavorite}
                onCopy={handleCopyQuote}
              />
            )}

            {activeView === 'inspiration-dna' && (
              <InspirationDnaView
                profile={inspirationDnaProfile}
                onNavigate={setActiveView}
              />
            )}

            {activeView === 'time-travel' && (
              <TimeTravelView
                historyEntries={historyEntries}
                customQuotes={customQuotes}
                journalEntries={journalEntries}
                moodCalendarEntries={moodCalendarEntries}
                achievementState={achievementState}
                capsules={capsules}
                goals={goals}
                onOpenQuoteInHome={handleOpenInReader}
                onNavigate={setActiveView}
              />
            )}

            {activeView === 'quote-remix' && (
              <QuoteRemixView
                allQuotes={allQuotes}
                remixes={quoteRemixes}
                onSaveRemixToFavorites={handleSaveRemixToFavorites}
                onDeleteRemix={handleDeleteRemix}
                onNotify={showToast}
              />
            )}

            {activeView === 'more' && (
              <MobileMoreView
                theme={theme}
                onToggleTheme={handleToggleTheme}
                onLogout={handleLogout}
                onNavigate={handleNavigateView}
                favoritesCount={favoriteQuotes.length}
                historyCount={historyEntries.length}
                journalCount={journalEntries.length}
                achievementsUnlockedCount={unlockedAchievementsCount}
                capsulesUnlockedUnreadCount={readyUnreadCapsulesCount}
                activeGoalsCount={activeGoalsCount}
                streakDays={streak.currentStreak}
                challengeCompleted={challengeCompleted}
                journeyCompletedDays={journey30State.completedDays.length}
              />
            )}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="hidden lg:block border-t border-[#e8dce4] dark:border-[#2a2538] py-5">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 text-xs text-[#6f6180] dark:text-[#a69eb9] sm:flex-row sm:px-8">
            <div className="flex items-center gap-3">
              <QuoteAuraLogo size="sm" layout="horizontal" />
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {allQuotes.length} Curated Quotes
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 text-center sm:text-right">
              <span>
                Favorites, journal, capsules, scrapbook, goals, achievements & history saved locally
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={handleLogout}
                className="font-medium text-[#5e41b3] hover:underline dark:text-[#c4b5fd] cursor-pointer"
              >
                Log out
              </button>
            </div>
          </div>
        </footer>
      </div>

      <MobileBottomNav
        activeView={activeView}
        onChangeView={handleNavigateView}
        favoritesCount={favoriteQuotes.length}
        capsulesUnlockedUnreadCount={readyUnreadCapsulesCount}
      />

      <ShareModal
        quote={shareQuote}
        theme={theme}
        onClose={() => setShareQuote(null)}
        onCopy={handleCopyQuote}
        onNotify={showToast}
      />

      <AchievementCelebration
        notice={celebrationQueue[0] ?? null}
        onDismiss={() => setCelebrationQueue((prev) => prev.slice(1))}
        onOpenAchievements={() => {
          setCelebrationQueue([]);
          handleNavigateView('achievements');
        }}
      />

      <Toast toast={toast} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
