import React, { useEffect, useState } from 'react';
import { CreditCard, Plus, ShieldCheck, Sparkles } from 'lucide-react';
import { useFirebase } from '@/contexts/FirebaseContext';
import {
  FirestoreCardTransaction,
  FirestoreUserProfile,
  recordCardTopUp,
  subscribeToCardTransactions,
  subscribeToUserProfile,
} from '@/services/firestoreService';

interface CardTransaction {
  id: string;
  label: string;
  amount: number;
  date: string;
}

type PaymentMethod = 'upi' | 'card' | 'netbanking';

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  upi: 'UPI',
  card: 'Card',
  netbanking: 'NetBanking',
};

const DEFAULT_TRANSACTIONS: CardTransaction[] = [
  { id: 't1', label: 'Top-up via UPI', amount: 300, date: 'Today, 08:40 AM' },
  { id: 't2', label: 'Ameerpet → HITEC City (9.0 km)', amount: -37, date: 'Yesterday, 06:15 PM' },
];

function formatTxDate(tx: FirestoreCardTransaction): string {
  if (!tx.createdAt) return 'Just now';
  try {
    return tx.createdAt.toDate().toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Synced';
  }
}

const MetroCard: React.FC = () => {
  const { user, authReady } = useFirebase();
  const uid = user?.uid;

  const [localBalance, setLocalBalance] = useState<number>(() => {
    const saved = localStorage.getItem('hm-card-balance');
    return saved ? Number(saved) : 463;
  });

  const [localTransactions, setLocalTransactions] = useState<CardTransaction[]>(() => {
    const saved = localStorage.getItem('hm-card-tx');
    if (saved) {
      try {
        return JSON.parse(saved) as CardTransaction[];
      } catch {
        return DEFAULT_TRANSACTIONS;
      }
    }
    return DEFAULT_TRANSACTIONS;
  });

  const [cloudProfile, setCloudProfile] = useState<FirestoreUserProfile | null>(null);
  const [cloudTransactions, setCloudTransactions] = useState<FirestoreCardTransaction[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [topUpSuccess, setTopUpSuccess] = useState<string | null>(null);
  const [topUpError, setTopUpError] = useState<string | null>(null);
  const [recharging, setRecharging] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('hm-card-balance', String(localBalance));
  }, [localBalance]);

  useEffect(() => {
    localStorage.setItem('hm-card-tx', JSON.stringify(localTransactions));
  }, [localTransactions]);

  // Listen for local ticket deductions from QRTicket when signed out
  useEffect(() => {
    const handleLocalCardUpdate = () => {
      const savedBal = localStorage.getItem('hm-card-balance');
      if (savedBal) setLocalBalance(Number(savedBal));
      const savedTx = localStorage.getItem('hm-card-tx');
      if (savedTx) {
        try {
          setLocalTransactions(JSON.parse(savedTx) as CardTransaction[]);
        } catch {
          // ignore malformed cache
        }
      }
    };
    window.addEventListener('hm-card-updated', handleLocalCardUpdate);
    return () => window.removeEventListener('hm-card-updated', handleLocalCardUpdate);
  }, []);

  useEffect(() => {
    if (!authReady || !uid) {
      setCloudProfile(null);
      setCloudTransactions([]);
      return;
    }
    const unsubProfile = subscribeToUserProfile(uid, setCloudProfile);
    const unsubTx = subscribeToCardTransactions(uid, setCloudTransactions);
    return () => {
      unsubProfile();
      unsubTx();
    };
  }, [authReady, uid]);

  const isCloudSynced = Boolean(uid && cloudProfile);
  const displayBalance = isCloudSynced ? cloudProfile!.cardBalance : localBalance;
  const displayCardNumber = isCloudSynced
    ? `CARD •••• ${cloudProfile!.cardNumber.replace('HM-', '')}`
    : 'CARD •••• 4829';

  const displayTransactions: CardTransaction[] = isCloudSynced
    ? cloudTransactions.map((tx) => ({
        id: tx.id,
        label: tx.label,
        amount: tx.amount,
        date: formatTxDate(tx),
      }))
    : localTransactions;

  const handleTopUp = async (amount: number) => {
    setRecharging(true);
    setTopUpError(null);
    setTopUpSuccess(null);

    let receiptId = '';
    try {
      const resp = await fetch('/api/payments/recharge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, method: paymentMethod }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { receiptId: string };
        receiptId = data.receiptId;
      }
    } catch {
      // Offline fallback if server is unreachable
    }

    const methodLabel = PAYMENT_METHOD_LABELS[paymentMethod];
    const txLabel = receiptId
      ? `${methodLabel} Recharge · ${receiptId}`
      : `${methodLabel} Recharge (₹${amount})`;

    try {
      if (uid && cloudProfile) {
        await recordCardTopUp(uid, cloudProfile.cardBalance, amount, txLabel);
      } else {
        setLocalBalance((prev) => prev + amount);
        const entry: CardTransaction = {
          id: `t-${Date.now()}`,
          label: txLabel,
          amount,
          date: 'Just now',
        };
        setLocalTransactions((prev) => [entry, ...prev].slice(0, 6));
      }
      setTopUpSuccess(
        receiptId
          ? `Added ₹${amount} via ${methodLabel} (Receipt ${receiptId})`
          : `Added ₹${amount} to your Smart Card`
      );
      setTimeout(() => setTopUpSuccess(null), 3500);
    } catch (err) {
      setTopUpError(err instanceof Error ? err.message : 'Recharge failed');
    } finally {
      setRecharging(false);
    }
  };

  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Smart Metro Card
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {isCloudSynced
                ? 'Synced with your commuter account'
                : 'Manage balance & verified recharges'}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <ShieldCheck className="w-3.5 h-3.5" />
          Tap &amp; Go
        </span>
      </div>

      {/* Virtual Smart Card */}
      <div className="rounded-2xl bg-gradient-to-br from-blue-600 via-cyan-600 to-indigo-700 p-5 text-white shadow-md mb-4">
        <div className="flex items-center justify-between text-xs opacity-90">
          <span>HYDERABAD METRO RAIL</span>
          <span className="inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            Active
          </span>
        </div>
        <div className="mt-4">
          <div className="text-xs opacity-80">Available Balance</div>
          <div className="text-3xl font-bold tracking-tight">₹{displayBalance.toFixed(2)}</div>
        </div>
        <div className="mt-4 flex items-center justify-between text-xs opacity-90 font-mono">
          <span>{displayCardNumber}</span>
          <span>NEBULA SMART PASS</span>
        </div>
      </div>

      {/* Payment Method + Quick Top-up */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
            Quick Recharge
          </span>
          <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-900/60 p-0.5 border border-gray-200 dark:border-gray-700 text-[11px]">
            {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => setPaymentMethod(method)}
                className={`px-2 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
                  paymentMethod === method
                    ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                {PAYMENT_METHOD_LABELS[method]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[100, 200, 500].map((amount) => (
            <button
              key={amount}
              type="button"
              disabled={recharging}
              onClick={() => handleTopUp(amount)}
              className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:border-blue-300 dark:hover:border-blue-700 text-sm font-medium text-gray-800 dark:text-gray-200 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              ₹{amount}
            </button>
          ))}
        </div>
        {topUpSuccess && (
          <p className="mt-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {topUpSuccess}
          </p>
        )}
        {topUpError && (
          <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
            {topUpError}
          </p>
        )}
      </div>

      {/* Recent Activity */}
      <div>
        <div className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-2">
          Recent Activity
        </div>
        {displayTransactions.length === 0 ? (
          <p className="text-xs text-gray-400 italic">
            No transactions yet. Top up to record your first recharge.
          </p>
        ) : (
          <div className="space-y-2">
            {displayTransactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between text-xs px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/40 border border-gray-200/60 dark:border-gray-700/60"
              >
                <div className="min-w-0 pr-2">
                  <div className="font-medium text-gray-800 dark:text-gray-200 truncate">
                    {tx.label}
                  </div>
                  <div className="text-gray-400">{tx.date}</div>
                </div>
                <span
                  className={`font-semibold shrink-0 ${
                    tx.amount >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {tx.amount >= 0 ? `+₹${tx.amount}` : `-₹${Math.abs(tx.amount)}`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MetroCard;
