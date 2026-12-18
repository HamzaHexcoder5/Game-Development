import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { STORE_ITEMS, TOURNAMENTS } from '../data/demo';
import type { JackarooSession } from '../jackaroo/data';

export type Screen =
  | 'home'
  | 'games'
  | 'rooms'
  | 'jackaroo'
  | 'jackarooTable'
  | 'tournaments'
  | 'leaderboards'
  | 'friends'
  | 'messages'
  | 'chat'
  | 'notifications'
  | 'store'
  | 'profile'
  | 'rewards'
  | 'achievements'
  | 'settings';

export type NotifKind =
  | 'tournament'
  | 'gift'
  | 'friend'
  | 'reward'
  | 'store'
  | 'system';

export type NotifItem = {
  id: string;
  kind: NotifKind;
  title: string;
  body: string;
  time: string;
  unread: boolean;
};

export type ChatMsg = {
  id: string;
  from: 'me' | 'them';
  text: string;
  time: string;
};

export type Thread = {
  id: string;
  name: string;
  role: string;
  online: boolean;
  unread: number;
  messages: ChatMsg[];
};

const INITIAL_NOTIFICATIONS: NotifItem[] = [
  {
    id: 'n1',
    kind: 'tournament',
    title: 'Royal Majlis Championship is live',
    body: 'The final table is in progress. 8 of 8 seats are filled — spectate now.',
    time: '12 min ago',
    unread: true,
  },
  {
    id: 'n2',
    kind: 'tournament',
    title: 'Desert Falcon Cup registration is open',
    body: '6 of 16 seats taken. Entry 100 coins · Prize pool 20,000.',
    time: '1 hour ago',
    unread: true,
  },
  {
    id: 'n3',
    kind: 'friend',
    title: 'خالد sent you a friend request',
    body: 'Level 22 · loves Classic Room tables.',
    time: '3 hours ago',
    unread: true,
  },
  {
    id: 'n4',
    kind: 'reward',
    title: 'Daily reward is ready',
    body: 'Claim your streak reward from the Daily Rewards card.',
    time: '5 hours ago',
    unread: true,
  },
  {
    id: 'n5',
    kind: 'store',
    title: 'Royal Chest is 20% off',
    body: 'Limited offer — 520 diamonds instead of 650.',
    time: 'Yesterday',
    unread: false,
  },
  {
    id: 'n6',
    kind: 'system',
    title: 'Welcome to NOIRVALE',
    body: 'This is a demonstration build. Virtual coins and diamonds have no cash value.',
    time: '2 days ago',
    unread: false,
  },
];

const INITIAL_THREADS: Thread[] = [
  {
    id: 'abufahad',
    name: 'أبو فهد',
    role: 'Level 31 · Royal Majlis',
    online: true,
    unread: 2,
    messages: [
      { id: 'm1', from: 'them', text: 'GG! That last Jackaroo call was wild.', time: '10:42' },
      { id: 'm2', from: 'me', text: 'Haha you almost caught me 😄', time: '10:43' },
      { id: 'm3', from: 'them', text: 'Rematch in the Classic Room tonight?', time: '10:44' },
      { id: 'm4', from: 'them', text: 'Desert Falcon Cup is open too 👀', time: '10:44' },
    ],
  },
  {
    id: 'noura',
    name: 'نورة',
    role: 'Level 27 · Classic Room',
    online: true,
    unread: 1,
    messages: [
      { id: 'm1', from: 'them', text: 'Did you see the new Desert Gold Frame?', time: '09:15' },
      { id: 'm2', from: 'me', text: 'Not yet — checking the Store now.', time: '09:18' },
      { id: 'm3', from: 'them', text: 'It looks stunning on the royal table ✨', time: '09:19' },
    ],
  },
  {
    id: 'saqr',
    name: 'صقر',
    role: 'Level 25 · Pro Room',
    online: false,
    unread: 0,
    messages: [
      { id: 'm1', from: 'them', text: 'Pro Room stakes are 50K – 500K now.', time: 'Yesterday' },
      { id: 'm2', from: 'me', text: 'Perfect, I will join after the tournament.', time: 'Yesterday' },
    ],
  },
  {
    id: 'layan',
    name: 'ليان',
    role: 'Level 23 · Classic Room',
    online: true,
    unread: 0,
    messages: [
      { id: 'm1', from: 'them', text: 'Good luck in the Weekend Blitz! 🍀', time: 'Mon' },
    ],
  },
];

type ToastState = { id: number; text: string };

export type RewardOrigin = { x: number; y: number };

export type RewardPulse = {
  kind: 'coins' | 'diamonds';
  amount: number;
  nonce: number;
  origin?: RewardOrigin | null;
};

type AppContextValue = {
  screen: Screen;
  chatId: string | null;
  navigate: (screen: Screen) => void;
  switchTab: (screen: Screen) => void;
  openChat: (id: string) => void;
  goBack: () => void;
  canGoBack: boolean;
  jackarooSession: JackarooSession | null;
  startJackaroo: (session: JackarooSession) => void;
  coins: number;
  diamonds: number;
  dailyClaimed: boolean;
  claimDaily: (origin?: RewardOrigin, goHome?: boolean) => void;
  dailyStreak: number;
  notifications: NotifItem[];
  unreadNotifications: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  threads: Thread[];
  unreadMessages: number;
  sendMessage: (threadId: string, text: string) => void;
  markThreadRead: (threadId: string) => void;
  registered: Record<string, boolean>;
  toggleRegister: (id: string) => void;
  invited: Record<string, boolean>;
  toggleInvite: (name: string) => void;
  owned: Record<string, boolean>;
  buyStoreItem: (id: string) => void;
  requestState: 'pending' | 'accepted' | 'declined';
  respondRequest: (accept: boolean) => void;
  claimedAchievements: Record<string, boolean>;
  claimAchievement: (id: string, reward: number, origin?: RewardOrigin) => void;
  toast: ToastState | null;
  showToast: (text: string) => void;
  reward: RewardPulse | null;
  consumeReward: (nonce: number) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<Screen[]>(['home']);
  const [chatId, setChatId] = useState<string | null>(null);
  const [jackarooSession, setJackarooSession] = useState<JackarooSession | null>(null);

  const [coins, setCoins] = useState(245750);
  const [diamonds, setDiamonds] = useState(1250);
  const [dailyClaimed, setDailyClaimed] = useState(false);
  const [dailyStreak] = useState(4);

  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [threads, setThreads] = useState(INITIAL_THREADS);
  const [registered, setRegistered] = useState<Record<string, boolean>>({});
  const [invited, setInvited] = useState<Record<string, boolean>>({});
  const [owned, setOwned] = useState<Record<string, boolean>>({});
  const [requestState, setRequestState] = useState<
    'pending' | 'accepted' | 'declined'
  >('pending');
  const [claimedAchievements, setClaimedAchievements] = useState<
    Record<string, boolean>
  >({});
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [reward, setReward] = useState<RewardPulse | null>(null);
  const rewardNonce = useRef(0);

  const screen = stack[stack.length - 1];

  const pulseReward = useCallback(
    (kind: 'coins' | 'diamonds', amount: number, origin?: RewardOrigin) => {
      rewardNonce.current += 1;
      setReward({ kind, amount, nonce: rewardNonce.current, origin: origin ?? null });
    },
    [],
  );

  const showToast = useCallback((text: string) => {
    setToast({ id: Date.now(), text });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2300);
  }, []);

  const navigate = useCallback((next: Screen) => {
    setReward(null);
    setStack((prev) => (prev[prev.length - 1] === next ? prev : [...prev, next]));
  }, []);

  const switchTab = useCallback((next: Screen) => {
    setReward(null);
    setStack([next]);
  }, []);

  const openChat = useCallback((id: string) => {
    setReward(null);
    setChatId(id);
    setStack((prev) => [...prev, 'chat']);
  }, []);

  const goBack = useCallback(() => {
    setReward(null);
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const startJackaroo = useCallback((session: JackarooSession) => {
    setReward(null);
    setJackarooSession(session);
    setStack((prev) =>
      prev[prev.length - 1] === 'jackarooTable' ? prev : [...prev, 'jackarooTable'],
    );
  }, []);

  const claimDaily = useCallback(
    (origin?: RewardOrigin, goHome?: boolean) => {
      if (dailyClaimed) {
        showToast('Daily reward already claimed — come back tomorrow');
        return;
      }
      setDailyClaimed(true);
      setCoins((c) => c + 250);
      pulseReward('coins', 250, origin);
      if (goHome) setStack(['home']);
    },
    [dailyClaimed, showToast, pulseReward],
  );

  const consumeReward = useCallback((nonce: number) => {
    setReward((prev) => (prev && prev.nonce === nonce ? null : prev));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast('All notifications marked as read');
  }, [showToast]);

  const markThreadRead = useCallback((threadId: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unread: 0 } : t)),
    );
  }, []);

  const sendMessage = useCallback((threadId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unread: 0,
              messages: [
                ...t.messages,
                {
                  id: `m${t.messages.length + 1}`,
                  from: 'me',
                  text: clean,
                  time: 'now',
                },
              ],
            }
          : t,
      ),
    );
  }, []);

  const toggleRegister = useCallback(
    (id: string) => {
      const t = TOURNAMENTS.find((x) => x.id === id);
      if (!t) return;
      if (t.status === 'In progress') {
        showToast(`${t.name} is already in progress — spectate (demo)`);
        return;
      }
      if (registered[id]) {
        const next = { ...registered };
        delete next[id];
        setRegistered(next);
        setCoins((c) => c + t.entry);
        pulseReward('coins', t.entry);
        showToast(`Registration cancelled · ${t.entry} coins refunded (demo)`);
        return;
      }
      if (coins < t.entry) {
        showToast(`Not enough coins — entry is ${t.entry} coins`);
        return;
      }
      setCoins((c) => c - t.entry);
      setRegistered({ ...registered, [id]: true });
      showToast(`Registered for ${t.name} (demo)`);
    },
    [coins, registered, showToast, pulseReward],
  );

  const toggleInvite = useCallback(
    (name: string) => {
      const next = !invited[name];
      setInvited({ ...invited, [name]: next });
      showToast(
        next
          ? `Table invite sent to ${name} (demo)`
          : `Invite to ${name} cancelled`,
      );
    },
    [invited, showToast],
  );

  const buyStoreItem = useCallback(
    (id: string) => {
      const item = STORE_ITEMS.find((x) => x.id === id);
      if (!item) return;

      const grantPurchase = () => {
        if (item.grantCoins) {
          setCoins((c) => c + (item.grantCoins ?? 0));
          pulseReward('coins', item.grantCoins);
          showToast(`${item.name} added · +${item.grantCoins.toLocaleString('en-US')} coins (demo)`);
        } else if (item.grantDiamonds) {
          setDiamonds((d) => d + (item.grantDiamonds ?? 0));
          pulseReward('diamonds', item.grantDiamonds);
          showToast(`${item.name} added · +${item.grantDiamonds.toLocaleString('en-US')} diamonds (demo)`);
        } else if (item.cosmetic) {
          setOwned({ ...owned, [id]: true });
          showToast(`${item.name} added to your collection (demo)`);
        }
      };

      if (item.cosmetic && owned[id]) {
        showToast(`${item.name} is already in your collection`);
        return;
      }
      if (item.currency === 'iap') {
        grantPurchase();
        return;
      }
      if (item.currency === 'coins') {
        if (coins < (item.price ?? 0)) {
          showToast('Not enough coins for this item');
          return;
        }
        setCoins((c) => c - (item.price ?? 0));
      } else {
        if (diamonds < (item.price ?? 0)) {
          showToast('Not enough diamonds for this item');
          return;
        }
        setDiamonds((d) => d - (item.price ?? 0));
      }
      grantPurchase();
    },
    [coins, diamonds, owned, showToast, pulseReward],
  );

  const respondRequest = useCallback(
    (accept: boolean) => {
      setRequestState(accept ? 'accepted' : 'declined');
      showToast(
        accept
          ? 'خالد is now your friend (demo)'
          : 'Friend request declined',
      );
    },
    [showToast],
  );

  const claimAchievement = useCallback(
    (id: string, reward: number, origin?: RewardOrigin) => {
      if (claimedAchievements[id]) {
        showToast('Reward already claimed');
        return;
      }
      setClaimedAchievements({ ...claimedAchievements, [id]: true });
      setCoins((c) => c + reward);
      pulseReward('coins', reward, origin);
      showToast(`Achievement reward claimed · +${reward} coins (demo)`);
    },
    [claimedAchievements, showToast, pulseReward],
  );

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications],
  );
  const unreadMessages = useMemo(
    () => threads.reduce((sum, t) => sum + t.unread, 0),
    [threads],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      screen,
      chatId,
      navigate,
      switchTab,
      openChat,
      goBack,
      canGoBack: stack.length > 1,
      jackarooSession,
      startJackaroo,
      coins,
      diamonds,
      dailyClaimed,
      claimDaily,
      dailyStreak,
      notifications,
      unreadNotifications,
      markNotificationRead,
      markAllNotificationsRead,
      threads,
      unreadMessages,
      sendMessage,
      markThreadRead,
      registered,
      toggleRegister,
      invited,
      toggleInvite,
      owned,
      buyStoreItem,
      requestState,
      respondRequest,
      claimedAchievements,
      claimAchievement,
      toast,
      showToast,
      reward,
      consumeReward,
    }),
    [
      screen,
      chatId,
      navigate,
      switchTab,
      openChat,
      goBack,
      stack.length,
      jackarooSession,
      startJackaroo,
      coins,
      diamonds,
      dailyClaimed,
      claimDaily,
      dailyStreak,
      notifications,
      unreadNotifications,
      markNotificationRead,
      markAllNotificationsRead,
      threads,
      unreadMessages,
      sendMessage,
      markThreadRead,
      registered,
      toggleRegister,
      invited,
      toggleInvite,
      owned,
      buyStoreItem,
      requestState,
      respondRequest,
      claimedAchievements,
      claimAchievement,
      toast,
      showToast,
      reward,
      consumeReward,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppStateProvider');
  return ctx;
}
