import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Link2,
  Lock,
  MessageCircle,
  User,
} from 'lucide-react';
import { api } from '../utils/api';
import { buildInvitationUrl } from '../utils/assets';
import { buildClientPortalUrl, isValidClientLunasToken } from '../utils/orderSync';
import { MomentaLogo } from '../components/MomentaLogo';
import type { BrandSettings, InvitationData, RsvpEntry } from '../types';

export const ClientRsvpPortalPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const aksesToken =
    searchParams.get('akses') || new URLSearchParams(window.location.search).get('akses') || '';

  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [settings, setSettings] = useState<BrandSettings | null>(null);
  const [rsvps, setRsvps] = useState<RsvpEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [statusFilter, setStatusFilter] = useState<'all' | 'Hadir' | 'Tidak Hadir'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api
      .getInvitation(slug)
      .then((res) => {
        setInvitation(res.invitation);
        setRsvps(res.rsvps);
        setSettings(res.settings);
        document.title = `Rekap RSVP — ${res.invitation.coupleTitle}`;
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const isLunasAuthorized = useMemo(() => {
    if (!invitation) return false;
    if (isValidClientLunasToken(invitation.slug, aksesToken)) return true;
    return invitation.paymentStatus === 'Lunas' || invitation.paymentStatus === 'Selesai';
  }, [invitation, aksesToken]);

  const stats = useMemo(() => {
    const total = rsvps.length;
    const hadir = rsvps.filter((r) => r.attendance === 'Hadir').length;
    return { total, hadir, tidakHadir: total - hadir };
  }, [rsvps]);

  const filteredRsvps = useMemo(() => {
    return rsvps.filter((r) => {
      if (statusFilter !== 'all' && r.attendance !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return r.name.toLowerCase().includes(q) || r.message.toLowerCase().includes(q);
      }
      return true;
    });
  }, [rsvps, statusFilter, search]);

  const handleExportCsv = () => {
    if (!invitation) return;
    const headers = ['Nama Tamu', 'Status Kehadiran', 'Ucapan/Doa', 'Waktu Konfirmasi'];
    const rows = filteredRsvps.map((r) => [
      r.name,
      r.attendance,
      r.message.replace(/\r?\n/g, ' '),
      new Date(r.createdAt).toLocaleString('id-ID'),
    ]);
    const csvContent = [headers, ...rows]
      .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rsvp-${invitation.slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F6F1] text-[#1E2421]">
        <MomentaLogo variant="dark" className="h-16 w-auto animate-pulse" />
        <p className="font-jakarta mt-3 text-sm text-[#636965]">Memuat Data RSVP...</p>
      </div>
    );
  }

  if (notFound || !invitation) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F6F1] px-6 text-center">
        <MomentaLogo variant="dark" className="h-16 w-auto" />
        <h1 className="font-cormorant mt-5 text-3xl font-bold text-[#1E2421]">
          Undangan Tidak Ditemukan
        </h1>
        <Link
          to="/"
          className="font-jakarta mt-5 rounded-full bg-[#1E2421] px-6 py-2.5 text-xs font-semibold text-[#F6EFE2]"
        >
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  // Gate if Admin has NOT confirmed Lunas
  if (!isLunasAuthorized) {
    const adminWa = (settings?.whatsappNumber || '6281234567890').replace(/[^0-9]/g, '');
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F6F1] px-4 py-12 text-center">
        <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#DFD7C8] bg-white shadow-xl">
          <div className="border-b-2 border-[#C9A96E]/60 bg-[#1E2421] px-6 py-8 text-[#F6EFE2]">
            <div className="flex justify-center">
              <MomentaLogo variant="cream" className="h-12 w-auto" />
            </div>
            <div className="mx-auto mt-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#C9A96E]/20 text-[#D9BC84]">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="font-cormorant mt-3 text-[28px] font-bold">
              Akses RSVP Menunggu Konfirmasi Lunas
            </h1>
          </div>
          <div className="space-y-4 p-6">
            <p className="font-jakarta text-sm leading-relaxed text-[#5C625E]">
              Halaman <strong>Rekap RSVP &amp; Ucapan Tamu</strong> untuk undangan{' '}
              <strong>{invitation.coupleTitle}</strong> aktif setelah status pesanan Anda dikonfirmasi{' '}
              <strong>Lunas</strong> oleh Admin Momenta Photobooth.
            </p>
            <a
              href={`https://wa.me/${adminWa}?text=${encodeURIComponent(
                `Halo Admin Momenta, mohon bantu konfirmasi Lunas untuk undangan ${invitation.coupleTitle} (/u/${invitation.slug}) agar saya bisa akses halaman Rekap RSVP.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="font-jakarta inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Hubungi Admin via WhatsApp
            </a>
            <Link
              to="/"
              className="font-jakarta inline-block text-xs font-medium text-[#7A7E7B] hover:text-[#1E2421]"
            >
              Kembali ke Katalog Momenta
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-[#1E2421]">
      {/* Header */}
      <header className="border-b-2 border-[#C9A96E]/60 bg-[#1E2421] text-[#F6EFE2]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <MomentaLogo variant="cream" className="h-10 w-auto" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-cormorant text-[22px] font-bold leading-none text-[#FAF6EE]">
                  {invitation.coupleTitle}
                </h1>
                <span className="font-jakarta inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" /> Lunas
                </span>
              </div>
              <p className="font-jakarta mt-0.5 text-[11px] text-[#D9BC84]">
                Portal Rekap RSVP &amp; Buku Ucapan Tamu
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={buildInvitationUrl(invitation.slug)}
              target="_blank"
              rel="noreferrer"
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-medium text-white transition hover:border-[#C9A96E]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Lihat Undangan
            </a>
            <a
              href={buildClientPortalUrl(invitation.slug, 'tamu', true)}
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full bg-[#C9A96E] px-3.5 py-1.5 text-xs font-bold text-[#1E2421] transition hover:bg-[#DEC087]"
            >
              <Link2 className="h-3.5 w-3.5" />
              Generator Link Tamu
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-2xl border border-[#E5DDD0] bg-white p-4 text-center shadow-xs">
            <p className="font-jakarta text-xs font-medium text-[#7A7E7B]">Total Konfirmasi</p>
            <p className="font-cormorant mt-1 text-3xl font-bold text-[#1E2421] sm:text-4xl">
              {stats.total}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-center shadow-xs">
            <p className="font-jakarta text-xs font-semibold text-emerald-800">Hadir</p>
            <p className="font-cormorant mt-1 text-3xl font-bold text-emerald-700 sm:text-4xl">
              {stats.hadir}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5DDD0] bg-white p-4 text-center shadow-xs">
            <p className="font-jakarta text-xs font-medium text-[#7A7E7B]">Tidak Hadir</p>
            <p className="font-cormorant mt-1 text-3xl font-bold text-[#5C625E] sm:text-4xl">
              {stats.tidakHadir}
            </p>
          </div>
        </div>

        {/* Filter & Export Bar */}
        <section className="rounded-2xl border border-[#E5DDD0] bg-white shadow-xs">
          <div className="flex flex-col gap-3 border-b border-[#EFE9DD] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'Hadir', 'Tidak Hadir'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`font-jakarta cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    statusFilter === st
                      ? 'bg-[#1E2421] text-[#F6EFE2]'
                      : 'bg-[#F4F0E8] text-[#5C625E] hover:bg-[#EAE3D5]'
                  }`}
                >
                  {st === 'all' ? 'Semua' : st}
                </button>
              ))}
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama tamu atau ucapan..."
                className="font-jakarta rounded-lg border border-[#DED6C7] px-3 py-1.5 text-xs outline-none focus:border-[#1E2421]"
              />
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="font-jakarta inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#1E2421] px-4 py-2 text-xs font-bold text-[#F6EFE2] hover:bg-[#2F3934]"
            >
              <Download className="h-3.5 w-3.5 text-[#D9BC84]" />
              Export Excel / CSV ({filteredRsvps.length})
            </button>
          </div>

          <div className="divide-y divide-[#EFE9DD]">
            {filteredRsvps.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#7A7E7B]">
                Belum ada konfirmasi RSVP yang sesuai dengan filter.
              </div>
            ) : (
              filteredRsvps.map((r) => (
                <div key={r.id} className="flex items-start gap-3.5 p-4 hover:bg-[#FAF8F4]">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1E2421] text-[#DFC38D]">
                    <User className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-jakarta text-sm font-bold text-[#1E2421]">
                        {r.name}
                      </span>
                      <span
                        className={`font-jakarta rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          r.attendance === 'Hadir'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        {r.attendance}
                      </span>
                    </div>
                    <p className="font-jakarta mt-1 text-sm text-[#4E5450]">
                      {r.message || <em className="text-neutral-400">(Tanpa ucapan)</em>}
                    </p>
                    <p className="font-jakarta mt-1 text-[11px] text-[#949895]">
                      {new Date(r.createdAt).toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
