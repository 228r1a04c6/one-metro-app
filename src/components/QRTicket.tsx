import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { CheckCircle2, CreditCard, QrCode, RefreshCw, ShieldCheck } from 'lucide-react';
import { ALL_STATIONS, findMetroRoute } from '@/data/metroData';
import { useFirebase } from '@/contexts/FirebaseContext';
import {
  FirestoreBooking,
  FirestoreUserProfile,
  createTicketBooking,
  deductCardForTicket,
  markBookingUsed,
  subscribeToUserBookings,
  subscribeToUserProfile,
} from '@/services/firestoreService';

type TicketType = 'single' | 'return' | 'daypass';

const TICKET_TYPE_LABELS: Record<TicketType, string> = {
  single: 'Single',
  return: 'Return (2x)',
  daypass: 'Day Pass (₹120)',
};

interface GeneratedTicket {
  id: string;
  docId?: string;
  from: string;
  to: string;
  passengers: number;
  distanceKm: number;
  durationMin: number;
  totalFare: number;
  ticketType: TicketType;
  status: 'active' | 'used' | 'expired';
  issuedAt: string;
  qrData: string;
  signature?: string;
}

const QRTicket: React.FC = () => {
  const { user, authReady } = useFirebase();
  const uid = user?.uid;

  const [from, setFrom] = useState<string>('Ameerpet');
  const [to, setTo] = useState<string>('Raidurg');
  const [passengers, setPassengers] = useState<number>(1);
  const [ticketType, setTicketType] = useState<TicketType>('single');
  const [payWithCard, setPayWithCard] = useState<boolean>(false);
  const [bookingBusy, setBookingBusy] = useState<boolean>(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null);
  const [qrImageUrl, setQrImageUrl] = useState<string>('');
  const [cloudBookings, setCloudBookings] = useState<FirestoreBooking[]>([]);
  const [cloudProfile, setCloudProfile] = useState<FirestoreUserProfile | null>(null);

  const initialRoute = useMemo(() => findMetroRoute('Ameerpet', 'Raidurg'), []);

  const [ticket, setTicket] = useState<GeneratedTicket>(() => ({
    id: 'HM-849201',
    from: 'Ameerpet',
    to: 'Raidurg',
    passengers: 1,
    distanceKm: initialRoute?.distanceKm ?? 10.5,
    durationMin: initialRoute?.estimatedMinutes ?? 21,
    totalFare: initialRoute?.fareInr ?? 47,
    ticketType: 'single',
    status: 'active',
    issuedAt: 'Enter within 30m · Exit within 90m',
    qrData: JSON.stringify({
      id: 'HM-849201',
      from: 'Ameerpet',
      to: 'Raidurg',
      pax: 1,
      type: 'single',
      fare: initialRoute?.fareInr ?? 47,
    }),
  }));

  useEffect(() => {
    if (!authReady || !uid) {
      setCloudBookings([]);
      setCloudProfile(null);
      return;
    }
    const unsubBookings = subscribeToUserBookings(uid, (items) => {
      setCloudBookings(items);
      if (items.length > 0) {
        const latest = items[0];
        const tType: TicketType = latest.ticketType || 'single';
        setTicket({
          id: latest.ticketCode,
          docId: latest.id,
          from: latest.fromStation,
          to: latest.toStation,
          passengers: latest.passengers,
          distanceKm: latest.distanceKm,
          durationMin: latest.durationMin,
          totalFare: latest.totalFare,
          ticketType: tType,
          status: latest.status,
          issuedAt:
            tType === 'single'
              ? 'Enter within 30m · Exit within 90m'
              : tType === 'return'
              ? 'Valid today · Outbound & Return'
              : 'Unlimited rides · Valid all day',
          qrData: JSON.stringify({
            id: latest.ticketCode,
            from: latest.fromStation,
            to: latest.toStation,
            pax: latest.passengers,
            type: tType,
            fare: latest.totalFare,
          }),
        });
      }
    });
    const unsubProfile = subscribeToUserProfile(uid, setCloudProfile);
    return () => {
      unsubBookings();
      unsubProfile();
    };
  }, [authReady, uid]);

  // Generate real scannable QR image whenever ticket.qrData changes
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(ticket.qrData, {
      width: 180,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrImageUrl(url);
      })
      .catch(() => {
        // ignore QR canvas error
      });
    return () => {
      active = false;
    };
  }, [ticket.qrData]);

  const routeInfo = useMemo(() => findMetroRoute(from, to), [from, to]);
  const unitFare = useMemo(() => {
    if (ticketType === 'daypass') return 120;
    const base = routeInfo?.fareInr ?? 11;
    return ticketType === 'return' ? base * 2 : base;
  }, [routeInfo, ticketType]);

  const currentCardBalance = useMemo(() => {
    if (uid && cloudProfile) return cloudProfile.cardBalance;
    const saved = localStorage.getItem('hm-card-balance');
    return saved ? Number(saved) : 463;
  }, [uid, cloudProfile]);

  const handleBookTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (from === to || !routeInfo) return;
    setBookingBusy(true);
    setBookingError(null);
    setVerifyMessage(null);

    try {
      let ticketCode = `HM-${Math.floor(100000 + Math.random() * 900000)}`;
      let totalFare = unitFare * passengers;
      let qrData = JSON.stringify({
        id: ticketCode,
        from,
        to,
        pax: passengers,
        type: ticketType,
        fare: totalFare,
      });
      let signature: string | undefined;

      // Authoritative server fare & HMAC ticket signing
      try {
        const resp = await fetch('/api/tickets/sign', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fromStation: from,
            toStation: to,
            passengers,
            ticketType,
            distanceKm: routeInfo.distanceKm,
            durationMin: routeInfo.estimatedMinutes,
          }),
        });
        if (resp.ok) {
          const signed = (await resp.json()) as {
            ticketCode: string;
            totalFare: number;
            qrData: string;
            signature: string;
          };
          ticketCode = signed.ticketCode;
          totalFare = signed.totalFare;
          qrData = signed.qrData;
          signature = signed.signature;
        }
      } catch {
        // Offline fallback allows booking when underground without signal
      }

      // Deduct from Smart Metro Card if chosen
      if (payWithCard) {
        if (currentCardBalance < totalFare) {
          setBookingError(
            `Insufficient Smart Card balance (₹${currentCardBalance.toFixed(0)} < ₹${totalFare}).`
          );
          return;
        }
        const tripLabel = `${from} → ${to} (${TICKET_TYPE_LABELS[ticketType]})`;
        if (uid && cloudProfile) {
          await deductCardForTicket(uid, cloudProfile.cardBalance, totalFare, tripLabel);
        } else {
          const nextBal = Number((currentCardBalance - totalFare).toFixed(2));
          localStorage.setItem('hm-card-balance', String(nextBal));
          const existingTxRaw = localStorage.getItem('hm-card-tx');
          const existingTx = existingTxRaw ? (JSON.parse(existingTxRaw) as unknown[]) : [];
          localStorage.setItem(
            'hm-card-tx',
            JSON.stringify([
              { id: `t-${Date.now()}`, label: tripLabel, amount: -totalFare, date: 'Just now' },
              ...existingTx,
            ].slice(0, 6))
          );
          window.dispatchEvent(new Event('hm-card-updated'));
        }
      }

      const issuedLabel =
        ticketType === 'single'
          ? 'Enter within 30m · Exit within 90m'
          : ticketType === 'return'
          ? 'Valid today · Outbound & Return'
          : 'Unlimited rides · Valid all day';

      if (uid) {
        const docId = await createTicketBooking(uid, {
          ticketCode,
          fromStation: from,
          toStation: to,
          passengers,
          distanceKm: routeInfo.distanceKm,
          durationMin: routeInfo.estimatedMinutes,
          totalFare,
          ticketType,
        });
        setTicket({
          id: ticketCode,
          docId,
          from,
          to,
          passengers,
          distanceKm: routeInfo.distanceKm,
          durationMin: routeInfo.estimatedMinutes,
          totalFare,
          ticketType,
          status: 'active',
          issuedAt: issuedLabel,
          qrData,
          signature,
        });
      } else {
        setTicket({
          id: ticketCode,
          from,
          to,
          passengers,
          distanceKm: routeInfo.distanceKm,
          durationMin: routeInfo.estimatedMinutes,
          totalFare,
          ticketType,
          status: 'active',
          issuedAt: issuedLabel,
          qrData,
          signature,
        });
      }
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setBookingBusy(false);
    }
  };

  const handleVerifySignature = async () => {
    setVerifyMessage(null);
    try {
      const resp = await fetch('/api/tickets/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrData: ticket.qrData }),
      });
      const res = (await resp.json()) as { valid: boolean; expired?: boolean };
      if (res.valid) {
        setVerifyMessage('Server HMAC signature verified');
      } else if (res.expired) {
        setVerifyMessage('Ticket expired');
      } else {
        setVerifyMessage('Offline / unsigned preview ticket');
      }
    } catch {
      setVerifyMessage('Offline — signature check requires connection');
    }
  };

  const handleMarkUsed = async (docId?: string) => {
    if (!docId || !uid) return;
    await markBookingUsed(docId);
  };

  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              QR E-Ticket
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Scannable HMAC-signed pass (₹11 – ₹120)
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5" />
          {ticket.status === 'used' ? 'Used' : 'Gate Ready'}
        </span>
      </div>

      {/* Ticket Type Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="inline-flex rounded-xl bg-gray-100 dark:bg-gray-900/60 p-0.5 border border-gray-200 dark:border-gray-700 text-xs">
          {(Object.keys(TICKET_TYPE_LABELS) as TicketType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTicketType(type)}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                ticketType === type
                  ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              {TICKET_TYPE_LABELS[type]}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-1.5 text-xs text-gray-700 dark:text-gray-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={payWithCard}
            onChange={(e) => setPayWithCard(e.target.checked)}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <CreditCard className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
          Pay with Card (₹{currentCardBalance.toFixed(0)})
        </label>
      </div>

      <form onSubmit={handleBookTicket} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-4">
        <select
          aria-label="Ticket origin station"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/70 px-3 py-2 text-xs text-gray-900 dark:text-gray-100"
        >
          {ALL_STATIONS.map((s) => (
            <option key={s} value={s}>
              From: {s}
            </option>
          ))}
        </select>

        <select
          aria-label="Ticket destination station"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/70 px-3 py-2 text-xs text-gray-900 dark:text-gray-100"
        >
          {ALL_STATIONS.map((s) => (
            <option key={s} value={s}>
              To: {s}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <select
            aria-label="Passenger count"
            value={passengers}
            onChange={(e) => setPassengers(Number(e.target.value))}
            className="w-20 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/70 px-2 py-2 text-xs text-gray-900 dark:text-gray-100"
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n} Pax
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={from === to || bookingBusy}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:opacity-50 text-white text-xs font-semibold px-3 py-2 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {bookingBusy ? 'Issuing...' : `Book ₹${from === to ? 0 : unitFare * passengers}`}
          </button>
        </div>
      </form>

      {bookingError && (
        <p className="mb-3 text-xs font-medium text-red-600 dark:text-red-400">
          {bookingError}
        </p>
      )}

      {/* Active Ticket Display with Real Scannable QR */}
      <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-dashed border-gray-300 dark:border-gray-600">
        <div className="p-2 bg-white rounded-xl border border-gray-200 shrink-0">
          {qrImageUrl ? (
            <img
              src={qrImageUrl}
              alt={`Scannable QR code for ticket ${ticket.id}`}
              className="w-24 h-24 rounded-md"
            />
          ) : (
            <div className="w-24 h-24 bg-gray-100 rounded-md animate-pulse" />
          )}
        </div>

        <div className="flex-1 text-center sm:text-left space-y-1">
          <div className="flex items-center justify-center sm:justify-between gap-2">
            <span className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
              {ticket.id} · {ticket.ticketType.toUpperCase()}
            </span>
            <span className="text-sm font-bold text-gray-900 dark:text-white">
              ₹{ticket.totalFare}
            </span>
          </div>
          <div className="text-sm font-semibold text-gray-900 dark:text-white">
            {ticket.from} → {ticket.to}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-300">
            {ticket.distanceKm} km · ~{ticket.durationMin} min · {ticket.passengers} Passenger
            {ticket.passengers > 1 ? 's' : ''}
          </div>
          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2 pt-0.5">
            <span className="text-[11px] text-gray-500 dark:text-gray-400">
              {ticket.issuedAt}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleVerifySignature}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                <ShieldCheck className="w-3 h-3" />
                Verify QR
              </button>
              {ticket.docId && ticket.status === 'active' && (
                <button
                  type="button"
                  onClick={() => handleMarkUsed(ticket.docId)}
                  className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Mark Used
                </button>
              )}
            </div>
          </div>
          {verifyMessage && (
            <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
              {verifyMessage}
            </p>
          )}
        </div>
      </div>

      {/* Saved Cloud Bookings History when signed in */}
      {uid && cloudBookings.length > 0 && (
        <div className="mt-4">
          <div className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-2">
            Your Booked Tickets ({cloudBookings.length})
          </div>
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {cloudBookings.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() =>
                  setTicket({
                    id: b.ticketCode,
                    docId: b.id,
                    from: b.fromStation,
                    to: b.toStation,
                    passengers: b.passengers,
                    distanceKm: b.distanceKm,
                    durationMin: b.durationMin,
                    totalFare: b.totalFare,
                    ticketType: b.ticketType || 'single',
                    status: b.status,
                    issuedAt: 'Enter within 30m · Exit within 90m',
                    qrData: JSON.stringify({
                      id: b.ticketCode,
                      from: b.fromStation,
                      to: b.toStation,
                      pax: b.passengers,
                      type: b.ticketType || 'single',
                      fare: b.totalFare,
                    }),
                  })
                }
                className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs bg-gray-50 dark:bg-gray-900/40 hover:bg-blue-50 dark:hover:bg-blue-900/20 border border-gray-200/70 dark:border-gray-700/70 text-left cursor-pointer"
              >
                <span className="font-medium text-gray-800 dark:text-gray-200 truncate">
                  {b.ticketCode} · {b.fromStation} → {b.toStation}
                </span>
                <span className="shrink-0 ml-2 flex items-center gap-2">
                  <span className="font-semibold text-gray-900 dark:text-white">
                    ₹{b.totalFare}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                      b.status === 'active'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                        : 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {b.status}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default QRTicket;
