import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  Briefcase,
  Check,
  ChevronDown,
  Download,
  ExternalLink,
  Eye,
  Lock,
  MessageCircle,
  MessageSquare,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { api, STORAGE_MODE } from '../utils/api';
import { buildInvitationUrl } from '../utils/assets';
import {
  buildClientPortalUrl,
  createFallbackPortalInvitation,
  extractQueryParam,
  isValidClientLunasToken,
  resolveAdminWaNumber,
} from '../utils/orderSync';
import { MomentaLogo } from '../components/MomentaLogo';
import type { BrandSettings, InvitationData, RsvpEntry } from '../types';

type SortOption =
  | 'date_desc'
  | 'date_asc'
  | 'name_asc'
  | 'name_desc'
  | 'guests_desc'
  | 'guests_asc';

type ExportColKey = 'name' | 'attendance' | 'guests' | 'message' | 'date';

const EXPORT_COLUMNS: { key: ExportColKey; label: string }[] = [
  { key: 'name', label: 'Nama' },
  { key: 'attendance', label: 'Kehadiran' },
  { key: 'guests', label: 'Tamu (Pax)' },
  { key: 'message', label: 'Pesan' },
  { key: 'date', label: 'Tanggal' },
];

function formatStackedDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { time: '--.--', date: '-' };
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return {
    time: `${hh}.${mm}`,
    date: `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`,
  };
}

export const ClientRsvpPortalPage: React.FC = () => {
  const { slug: routeSlug } = useParams<{ slug?: string }>();
  const [searchParams] = useSearchParams();

  const slug = extractQueryParam(searchParams, 'id') || routeSlug || 'nadia-rafi';
  const aksesToken = extractQueryParam(searchParams, 'akses');
  const judulParam = extractQueryParam(searchParams, 'judul');

  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [settings, setSettings] = useState<BrandSettings | null>(null);
  const [rsvps, setRsvps] = useState<RsvpEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [isFallbackMode, setIsFallbackMode] = useState(false);

  // Filter inputs (staged + applied like einve.net/rsvp!)
  const [searchInput, setSearchInput] = useState('');
  const [statusInput, setStatusInput] = useState<'all' | 'Hadir' | 'Tidak Hadir'>('all');
  const [sortInput, setSortInput] = useState<SortOption>('date_desc');

  const [appliedSearch, setAppliedSearch] = useState('');
  const [appliedStatus, setAppliedStatus] = useState<'all' | 'Hadir' | 'Tidak Hadir'>('all');
  const [appliedSort, setAppliedSort] = useState<SortOption>('date_desc');

  const [perPage, setPerPage] = useState(25);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detailEntry, setDetailEntry] = useState<RsvpEntry | null>(null);

  // Export dropdown & column picker modal
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [exportModalFormat, setExportModalFormat] = useState<'CSV' | 'PDF' | null>(null);
  const [exportCols, setExportCols] = useState<ExportColKey[]>([
    'name',
    'attendance',
    'guests',
    'message',
    'date',
  ]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setIsFallbackMode(false);
    api
      .getInvitation(slug)
      .then((res) => {
        if (!active) return;
        setInvitation(res.invitation);
        setRsvps(res.rsvps);
        setSettings(res.settings);
        document.title = `Event RSVP Dashboard — ${res.invitation.coupleTitle}`;
      })
      .catch(async () => {
        if (!active) return;
        if (slug && isValidClientLunasToken(slug, aksesToken)) {
          const [fallbackSettings, allRsvps] = await Promise.all([
            api.getSettings().catch(() => null),
            api.getAllRsvps().catch(() => []),
          ]);
          if (!active) return;
          const fallbackInv = createFallbackPortalInvitation(slug, judulParam);
          setInvitation(fallbackInv);
          setRsvps(allRsvps.filter((r) => r.invitationSlug === slug));
          if (fallbackSettings) setSettings(fallbackSettings);
          setIsFallbackMode(true);
          document.title = `Event RSVP Dashboard — ${fallbackInv.coupleTitle}`;
        } else {
          setNotFound(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, aksesToken, judulParam]);

  const isLunasAuthorized = useMemo(() => {
    if (!invitation) return false;
    if (isValidClientLunasToken(invitation.slug, aksesToken)) return true;
    return invitation.paymentStatus === 'Lunas' || invitation.paymentStatus === 'Selesai';
  }, [invitation, aksesToken]);

  const getPax = (r: RsvpEntry) => (r.attendance === 'Hadir' ? 1 : 0);

  const stats = useMemo(() => {
    const total = rsvps.length;
    const hadir = rsvps.filter((r) => r.attendance === 'Hadir').length;
    const pax = rsvps.reduce((sum, r) => sum + getPax(r), 0);
    const tidakHadir = total - hadir;
    return { total, hadir, pax, tidakHadir };
  }, [rsvps]);

  const filteredRsvps = useMemo(() => {
    const list = rsvps.filter((r) => {
      if (appliedStatus !== 'all' && r.attendance !== appliedStatus) return false;
      if (appliedSearch.trim()) {
        const q = appliedSearch.toLowerCase();
        return r.name.toLowerCase().includes(q) || r.message.toLowerCase().includes(q);
      }
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (appliedSort) {
        case 'date_asc':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'name_asc':
          return a.name.localeCompare(b.name, 'id');
        case 'name_desc':
          return b.name.localeCompare(a.name, 'id');
        case 'guests_desc':
          return getPax(b) - getPax(a);
        case 'guests_asc':
          return getPax(a) - getPax(b);
        case 'date_desc':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
    return sorted;
  }, [rsvps, appliedStatus, appliedSearch, appliedSort]);

  const visibleRows = useMemo(
    () => filteredRsvps.slice(0, perPage),
    [filteredRsvps, perPage]
  );

  const visibleTotalPax = useMemo(
    () => filteredRsvps.reduce((sum, r) => sum + getPax(r), 0),
    [filteredRsvps]
  );

  const handleApplyFilter = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedSearch(searchInput);
    setAppliedStatus(statusInput);
    setAppliedSort(sortInput);
  };

  const handleResetFilter = () => {
    setSearchInput('');
    setStatusInput('all');
    setSortInput('date_desc');
    setAppliedSearch('');
    setAppliedStatus('all');
    setAppliedSort('date_desc');
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === visibleRows.length && visibleRows.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleRows.map((r) => r.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteOne = async (id: string) => {
    if (!window.confirm('Hapus respons tamu ini?')) return;
    try {
      await api.deleteRsvp(id);
      setRsvps((prev) => prev.filter((r) => r.id !== id));
      setSelectedIds((prev) => prev.filter((x) => x !== id));
    } catch {
      // ignore
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Hapus ${selectedIds.length} respons tamu terpilih?`)) return;
    for (const id of selectedIds) {
      try {
        await api.deleteRsvp(id);
      } catch {
        // continue
      }
    }
    setRsvps((prev) => prev.filter((r) => !selectedIds.includes(r.id)));
    setSelectedIds([]);
  };

  const handleExecuteExport = () => {
    if (!invitation || exportCols.length === 0) return;

    const headers = EXPORT_COLUMNS.filter((c) => exportCols.includes(c.key)).map((c) => c.label);
    const getCellValue = (r: RsvpEntry, key: ExportColKey) => {
      if (key === 'name') return r.name;
      if (key === 'attendance') return r.attendance;
      if (key === 'guests') return String(getPax(r));
      if (key === 'message') return r.message.replace(/\r?\n/g, ' ');
      return new Date(r.createdAt).toLocaleString('id-ID');
    };

    const rows = filteredRsvps.map((r) =>
      EXPORT_COLUMNS.filter((c) => exportCols.includes(c.key)).map((c) => getCellValue(r, c.key))
    );

    if (exportModalFormat === 'CSV') {
      const csv = [headers, ...rows]
        .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
        .join('\n');
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rsvp-${invitation.slug}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } else if (exportModalFormat === 'PDF') {
      const win = window.open('', '_blank', 'width=900,height=700');
      if (win) {
        const html = `<!doctype html><html><head><title>RSVP ${invitation.coupleTitle}</title>
          <style>
            body{font-family:'Plus Jakarta Sans',system-ui,sans-serif;padding:28px;color:#1E2421;background:#F8F6F1}
            .banner{background:#1E2421;color:#F8F6F1;padding:18px 22px;border-radius:12px;border-bottom:3px solid #C9A96E;margin-bottom:20px}
            h1{font-size:22px;margin:0;color:#FAF6EE}
            p{color:#DFC38D;margin:6px 0 0;font-size:13px}
            table{width:100%;border-collapse:collapse;font-size:13px;background:#fff}
            th,td{border:1px solid #E5DDD0;padding:9px 11px;text-align:left}
            th{background:#FAF6EE;color:#1E2421;font-weight:700}
          </style></head><body>
          <div class="banner">
            <h1>Rekap RSVP — ${invitation.coverSubtitleTop} ${invitation.coupleTitle}</h1>
            <p>Total Respons: ${filteredRsvps.length} • Total Tamu (Pax): ${visibleTotalPax} • ${settings?.shortName || 'Momenta Photobooth'}</p>
          </div>
          <table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
          <tbody>${rows
            .map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join('')}</tr>`)
            .join('')}</tbody></table>
          <script>window.print();</script></body></html>`;
        win.document.write(html);
        win.document.close();
      }
    }
    setExportModalFormat(null);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F6F1] text-[#1E2421]">
        <MomentaLogo variant="dark" className="h-16 w-auto animate-pulse" />
        <p className="font-jakarta mt-3 text-sm text-[#636965]">Memuat Event RSVP Dashboard...</p>
      </div>
    );
  }

  if (notFound || !invitation) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F6F1] px-6 text-center text-[#1E2421]">
        <MomentaLogo variant="dark" className="h-16 w-auto" />
        <h1 className="font-cormorant mt-5 text-3xl font-bold text-[#1E2421]">
          Undangan Tidak Ditemukan
        </h1>
        <Link
          to="/katalog"
          className="font-jakarta mt-5 rounded-xl bg-[#1E2421] px-6 py-2.5 text-sm font-semibold text-[#F6EFE2] shadow-sm transition hover:bg-[#2F3934]"
        >
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  // Gate if Admin has NOT confirmed Lunas
  if (!isLunasAuthorized) {
    const adminWa = resolveAdminWaNumber(settings?.whatsappNumber);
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
              Halaman <strong>Event RSVP Dashboard</strong> untuk{' '}
              <strong>{invitation.coupleTitle}</strong> hanya aktif setelah pembayaran dikonfirmasi{' '}
              <strong>Lunas</strong> oleh Admin {settings?.shortName || 'Momenta Photobooth'}.
            </p>
            <a
              href={`https://wa.me/${adminWa}?text=${encodeURIComponent(
                `Halo Admin Momenta, mohon konfirmasi Lunas untuk undangan ${invitation.coupleTitle} (?id=${invitation.slug}) agar saya bisa cek halaman RSVP.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="font-jakarta inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Konfirmasi ke WA Admin
            </a>
            <Link
              to="/katalog"
              className="font-jakarta inline-block text-xs font-medium text-[#7A7E7B] hover:text-[#1E2421]"
            >
              Kembali ke Katalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const guestPortalHref = buildClientPortalUrl(invitation.slug, 'tamu', Boolean(aksesToken));

  return (
    <div className="font-jakarta flex min-h-screen flex-col bg-[#F8F6F1] text-[#1E2421]">
      {/* ============================================================
          MOMENTA FORMAL LUXURY HEADER BANNER
         ============================================================ */}
      <header className="relative overflow-hidden border-b-2 border-[#C9A96E]/60 bg-[#1E2421] text-[#F8F6F1]">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(201,169,110,0.28) 0%, rgba(30,36,33,0) 68%)',
          }}
        />

        {/* Top Bar matching Momenta Parent Theme */}
        <div className="relative z-10 mx-auto flex max-w-6xl items-center justify-between border-b border-white/10 px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <MomentaLogo variant="cream" className="h-9 w-auto sm:h-10" />
            <div className="hidden sm:block">
              <p className="font-cormorant text-[17px] font-bold leading-none tracking-wide text-[#F3EDE1]">
                {settings?.shortName || 'Momenta Photobooth'}
              </p>
              <p className="font-jakarta mt-0.5 text-[10px] uppercase tracking-[0.2em] text-[#C9A96E]">
                Event RSVP Dashboard
              </p>
            </div>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={buildInvitationUrl(invitation.slug)}
              target="_blank"
              rel="noreferrer"
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#F5ECD9] transition hover:border-[#C9A96E] hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#D9BC84]" />
              Buka Undangan
            </a>
            <a
              href={guestPortalHref}
              className="font-jakarta inline-flex items-center gap-1.5 rounded-full border border-[#C9A96E]/70 bg-[#C9A96E]/15 px-3.5 py-1.5 text-xs font-semibold text-[#F3E4C6] transition hover:bg-[#C9A96E] hover:text-[#1E2421]"
            >
              Kirim Undangan
            </a>
          </div>
        </div>

        {/* Hero Title */}
        <div className="relative z-10 mx-auto max-w-3xl px-4 pb-11 pt-8 text-center sm:px-6 sm:pb-12 sm:pt-10">
          <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.26em] text-[#D9BC84]">
            Portal Khusus Pengantin • Kehadiran &amp; Ucapan Tamu
          </p>
          <h1 className="font-cormorant mt-1.5 text-[34px] font-bold leading-tight tracking-wide text-[#FAF6EE] sm:text-[46px]">
            Event RSVP Dashboard
          </h1>
          <h2 className="font-cormorant mt-1 text-[22px] italic text-[#DFC38D] sm:text-[26px]">
            {invitation.coverSubtitleTop} {invitation.coupleTitle}
          </h2>
          <p className="font-jakarta mt-2 text-xs text-[#DCD6CA] sm:text-sm">
            Pantau konfirmasi kehadiran, jumlah tamu, dan buku ucapan secara real-time.
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {/* 4 Summary Stat Cards (Harmonized to Momenta Formal Luxury Palette) */}
        <section className="mb-7 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
          {[
            {
              label: 'TOTAL RESPONS',
              value: stats.total,
              color: '#1E2421',
              iconBg: '#1E2421',
              iconColor: '#DFC38D',
              icon: MessageSquare,
            },
            {
              label: 'KONFIRMASI HADIR',
              value: stats.hadir,
              color: '#B08D57',
              iconBg: '#FAF6EE',
              iconColor: '#8E6F3A',
              icon: Users,
            },
            {
              label: 'TOTAL TAMU (PAX)',
              value: stats.pax,
              color: '#2E6B4E',
              iconBg: '#ECF7F1',
              iconColor: '#2E6B4E',
              icon: Check,
            },
            {
              label: 'TIDAK HADIR',
              value: stats.tidakHadir,
              color: '#9B4A4E',
              iconBg: '#FDF2F2',
              iconColor: '#9B4A4E',
              icon: X,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="flex items-center gap-3.5 rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-[0_12px_32px_-20px_rgba(30,36,33,0.18)] transition duration-200 hover:-translate-y-0.5 sm:gap-4 sm:p-6"
                style={{ borderTop: `3px solid ${card.color}` }}
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-black/5"
                  style={{ backgroundColor: card.iconBg, color: card.iconColor }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-cormorant text-[32px] font-bold leading-none text-[#1E2421] sm:text-[40px]">
                    {card.value}
                  </p>
                  <p className="font-jakarta mt-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A7E7B] sm:text-[11px]">
                    {card.label}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {isFallbackMode && STORAGE_MODE === 'local' && (
          <div className="mb-6 rounded-xl border border-[#D8CCB7] bg-[#FAF6EE] px-4 py-3 text-xs text-[#5A4B31]">
            <strong>Info Sinkronisasi:</strong> Portal RSVP klien aktif untuk{' '}
            <strong>/u/{invitation.slug}</strong>. Karena website masih memakai penyimpanan browser lokal (GitHub Pages statis), ucapan tamu dari HP lain baru akan tampil otomatis di sini setelah Admin mengaktifkan <strong>Cloud Database (Supabase Gratis)</strong>.
          </div>
        )}

        {/* Filter & Pencarian Card */}
        <form
          onSubmit={handleApplyFilter}
          className="mb-7 rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-[0_12px_32px_-20px_rgba(30,36,33,0.18)]"
        >
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="font-cormorant text-[24px] font-bold text-[#1E2421]">
              Filter &amp; Pencarian
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <button
                type="submit"
                className="font-jakarta cursor-pointer rounded-xl bg-[#1E2421] px-4 py-2 text-xs font-semibold text-[#F6EFE2] shadow-xs transition hover:bg-[#2F3934]"
              >
                Terapkan Filter
              </button>
              <button
                type="button"
                onClick={handleResetFilter}
                className="font-jakarta cursor-pointer rounded-xl border border-[#DFD7C8] bg-[#FAF8F4] px-4 py-2 text-xs font-semibold text-[#1E2421] transition hover:bg-[#F3EDE0]"
              >
                Reset Filter
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="font-jakarta mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#4E5450]">
                <Search className="h-3.5 w-3.5 text-[#9A7B48]" />
                Cari
              </label>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari nama atau pesan..."
                className="font-jakarta w-full rounded-xl border border-[#DED6C7] bg-[#FCFBF9] px-3.5 py-2 text-sm text-[#1E2421] outline-none focus:border-[#1E2421] focus:bg-white"
              />
            </div>

            <div>
              <label className="font-jakarta mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#4E5450]">
                <Briefcase className="h-3.5 w-3.5 text-[#9A7B48]" />
                Status
              </label>
              <select
                value={statusInput}
                onChange={(e) =>
                  setStatusInput(e.target.value as 'all' | 'Hadir' | 'Tidak Hadir')
                }
                className="font-jakarta w-full cursor-pointer rounded-xl border border-[#DED6C7] bg-[#FCFBF9] px-3.5 py-2 text-sm text-[#1E2421] outline-none focus:border-[#1E2421] focus:bg-white"
              >
                <option value="all">Semua Status</option>
                <option value="Hadir">Hadir</option>
                <option value="Tidak Hadir">Tidak Hadir</option>
              </select>
            </div>

            <div>
              <label className="font-jakarta mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#4E5450]">
                <ArrowUpDown className="h-3.5 w-3.5 text-[#9A7B48]" />
                Urutkan
              </label>
              <select
                value={sortInput}
                onChange={(e) => setSortInput(e.target.value as SortOption)}
                className="font-jakarta w-full cursor-pointer rounded-xl border border-[#DED6C7] bg-[#FCFBF9] px-3.5 py-2 text-sm text-[#1E2421] outline-none focus:border-[#1E2421] focus:bg-white"
              >
                <option value="date_desc">Terbaru</option>
                <option value="date_asc">Terlama</option>
                <option value="name_asc">Nama A-Z</option>
                <option value="name_desc">Nama Z-A</option>
                <option value="guests_desc">Tamu Terbanyak</option>
                <option value="guests_asc">Tamu Tersedikit</option>
              </select>
            </div>
          </div>
        </form>

        {/* Respons Tamu Table Section */}
        <section className="overflow-hidden rounded-2xl border border-[#E5DDD0] bg-white shadow-[0_12px_32px_-20px_rgba(30,36,33,0.18)]">
          <div className="flex flex-col gap-3 border-b border-[#EFE9DD] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-cormorant text-[26px] font-bold text-[#1E2421]">Respons Tamu</h3>
              <p className="font-jakarta text-xs text-[#7A7E7B]">
                Menampilkan {filteredRsvps.length} respons • Total Tamu:{' '}
                <strong className="text-[#1E2421]">{visibleTotalPax} pax</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={selectedIds.length === 0}
                onClick={handleBulkDelete}
                className={`font-jakarta inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  selectedIds.length > 0
                    ? 'cursor-pointer bg-red-600 text-white shadow-xs hover:bg-red-700'
                    : 'cursor-not-allowed bg-[#F4F0E8] text-[#A2A5A2]'
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus Terpilih{selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}
              </button>

              {/* Ekspor Dropdown (CSV / PDF) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setExportMenuOpen((o) => !o)}
                  className="font-jakarta inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#C9A96E] px-4 py-2 text-xs font-bold text-[#1E2421] shadow-xs transition hover:bg-[#DEC087]"
                >
                  <Download className="h-4 w-4" />
                  Ekspor
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
                {exportMenuOpen && (
                  <div className="absolute right-0 z-30 mt-1.5 w-48 overflow-hidden rounded-xl border border-[#DFD7C8] bg-white py-1 shadow-xl">
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        setExportModalFormat('CSV');
                      }}
                      className="font-jakarta block w-full cursor-pointer px-4 py-2.5 text-left text-xs font-semibold text-[#1E2421] hover:bg-[#FAF6EE]"
                    >
                      Ekspor sebagai CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        setExportModalFormat('PDF');
                      }}
                      className="font-jakarta block w-full cursor-pointer px-4 py-2.5 text-left text-xs font-semibold text-[#1E2421] hover:bg-[#FAF6EE]"
                    >
                      Ekspor sebagai PDF
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 8-Column Horizontally Scrollable Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E5DDD0] bg-[#1E2421] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#DFC38D]">
                  <th className="w-11 px-4 py-3.5">
                    <input
                      type="checkbox"
                      checked={
                        visibleRows.length > 0 && selectedIds.length === visibleRows.length
                      }
                      onChange={toggleSelectAll}
                      className="h-4 w-4 cursor-pointer accent-[#C9A96E]"
                      aria-label="Pilih semua"
                    />
                  </th>
                  <th className="w-16 px-3 py-3.5">NO.</th>
                  <th className="px-4 py-3.5">NAMA</th>
                  <th className="px-4 py-3.5">KEHADIRAN</th>
                  <th className="w-20 px-4 py-3.5 text-center">TAMU</th>
                  <th className="px-4 py-3.5">PESAN</th>
                  <th className="w-32 px-4 py-3.5">TANGGAL</th>
                  <th className="w-20 px-4 py-3.5 text-center">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE9DD]">
                {visibleRows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-sm text-[#7A7E7B]">
                      Belum ada respons tamu yang cocok dengan filter ini.
                    </td>
                  </tr>
                ) : (
                  visibleRows.map((row, idx) => {
                    const rowNo = filteredRsvps.length - idx;
                    const dt = formatStackedDate(row.createdAt);
                    const checked = selectedIds.includes(row.id);
                    return (
                      <tr
                        key={row.id}
                        className="text-sm transition odd:bg-white even:bg-[#FAF8F4] hover:bg-[#F5EFE2]/70"
                      >
                        <td className="px-4 py-3.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSelectOne(row.id)}
                            className="h-4 w-4 cursor-pointer accent-[#1E2421]"
                          />
                        </td>
                        <td className="px-3 py-3.5 text-xs font-semibold text-[#7A7E7B]">{rowNo}</td>
                        <td className="px-4 py-3.5 font-semibold text-[#1E2421]">{row.name}</td>
                        <td className="px-4 py-3.5">
                          {row.attendance === 'Hadir' ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-800">
                              <Check className="h-3 w-3 stroke-[2.5]" />
                              Hadir
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-[11px] font-semibold text-rose-800">
                              <X className="h-3 w-3 stroke-[2.5]" />
                              Tidak Hadir
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-center font-semibold text-[#1E2421]">
                          {getPax(row)}
                        </td>
                        <td className="max-w-[260px] px-4 py-3.5">
                          <div className="flex items-start justify-between gap-2">
                            <p className="line-clamp-2 text-[13px] text-[#4E5450]">
                              {row.message || <span className="italic text-[#A2A5A2]">—</span>}
                            </p>
                            <button
                              type="button"
                              onClick={() => setDetailEntry(row)}
                              title="Lihat pesan lengkap"
                              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#DFD7C8] bg-[#FAF6EE] text-[#8E6F3A] transition hover:bg-[#1E2421] hover:text-[#DFC38D]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="text-[13px] font-bold text-[#1E2421]">{dt.time}</div>
                          <div className="text-[11px] text-[#7A7E7B]">{dt.date}</div>
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteOne(row.id)}
                            title="Hapus respons"
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 transition hover:bg-red-600 hover:text-white"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              <tfoot>
                <tr className="border-t border-[#E5DDD0] bg-[#FAF6EE] font-bold text-[#1E2421]">
                  <td colSpan={4} className="px-4 py-3.5 text-right text-xs uppercase tracking-wider text-[#8E6F3A]">
                    Total Tamu (Pax):
                  </td>
                  <td className="font-cormorant px-4 py-3.5 text-center text-xl font-bold text-[#1E2421]">
                    {visibleTotalPax}
                  </td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Table Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE9DD] bg-[#FCFBF9] px-5 py-3.5 text-xs text-[#636965]">
            <div className="flex items-center gap-2">
              <span>Tampilkan</span>
              <select
                value={perPage}
                onChange={(e) => setPerPage(Number(e.target.value))}
                className="cursor-pointer rounded-lg border border-[#DED6C7] bg-white px-2.5 py-1 text-xs font-semibold text-[#1E2421]"
              >
                {[10, 25, 50, 100].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <span>dari {filteredRsvps.length}</span>
            </div>
          </div>
        </section>
      </main>

      {/* Formal Luxury Momenta Footer */}
      <footer className="mt-auto border-t-2 border-[#C9A96E]/50 bg-[#1E2421] px-4 py-8 text-center text-[#F6EFE2]">
        <div className="mx-auto flex max-w-3xl flex-col items-center">
          <MomentaLogo variant="cream" className="h-11 w-auto" />
          <p className="font-cormorant mt-2.5 text-lg font-bold text-[#F3EDE1]">
            {settings?.brandName || 'Momenta Photobooth & Videobooth'}
          </p>
          <p className="font-jakarta mt-1 text-[11px] text-[#C7C2B8]">
            © {new Date().getFullYear()} {settings?.shortName || 'Momenta Photobooth'} — Portal Rekap RSVP Resmi
          </p>
        </div>
      </footer>

      {/* Message Detail Modal ("Respons dari <Nama>") */}
      {detailEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setDetailEntry(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#DFD7C8] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-[#C9A96E]/50 bg-[#1E2421] px-5 py-4 text-[#F6EFE2]">
              <h4 className="font-cormorant text-xl font-bold text-[#FAF6EE]">
                Respons dari {detailEntry.name}
              </h4>
              <button
                type="button"
                onClick={() => setDetailEntry(null)}
                className="cursor-pointer rounded-full p-1 text-white/75 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-5 text-sm">
              <div className="space-y-2 rounded-xl border border-[#EFE9DD] bg-[#FAF8F4] p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#7A7E7B]">Kehadiran</span>
                  <span className="font-semibold text-[#1E2421]">{detailEntry.attendance}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7A7E7B]">Jumlah Tamu</span>
                  <span className="font-semibold text-[#1E2421]">{getPax(detailEntry)} orang</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7A7E7B]">Tanggal</span>
                  <span className="font-semibold text-[#1E2421]">
                    {new Date(detailEntry.createdAt).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
              <div>
                <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[#8E6F3A]">
                  Pesan / Ucapan:
                </p>
                <p className="whitespace-pre-line leading-relaxed text-[#1E2421]">
                  {detailEntry.message || '(Tidak ada pesan)'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Export Column Picker Modal ("Pilih Kolom Export") */}
      {exportModalFormat && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setExportModalFormat(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#DFD7C8] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-[#C9A96E]/50 bg-[#1E2421] px-5 py-4 text-[#F6EFE2]">
              <div>
                <h4 className="font-cormorant text-xl font-bold text-[#FAF6EE]">
                  Pilih Kolom Export
                </h4>
                <p className="font-jakarta text-xs text-[#DFC38D]">Format: {exportModalFormat}</p>
              </div>
              <button
                type="button"
                onClick={() => setExportModalFormat(null)}
                className="cursor-pointer rounded-full p-1 text-white/75 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 p-5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="uppercase tracking-wider text-[#8E6F3A]">Kolom Standar</span>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setExportCols(EXPORT_COLUMNS.map((c) => c.key))}
                    className="cursor-pointer text-[#1E2421] underline hover:text-[#8E6F3A]"
                  >
                    Pilih Semua
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportCols([])}
                    className="cursor-pointer text-red-600 hover:underline"
                  >
                    Hapus Semua
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {EXPORT_COLUMNS.map((col) => {
                  const checked = exportCols.includes(col.key);
                  return (
                    <label
                      key={col.key}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#E5DDD0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm hover:border-[#C9A96E]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setExportCols((prev) =>
                            checked ? prev.filter((k) => k !== col.key) : [...prev, col.key]
                          )
                        }
                        className="h-4 w-4 accent-[#1E2421]"
                      />
                      <span className="font-medium text-[#1E2421]">{col.label}</span>
                    </label>
                  );
                })}
              </div>

              <div className="flex justify-end gap-2 border-t border-[#EFE9DD] pt-4">
                <button
                  type="button"
                  onClick={() => setExportModalFormat(null)}
                  className="cursor-pointer rounded-xl border border-[#DED6C7] px-4 py-2 text-xs font-semibold text-[#1E2421] hover:bg-[#FAF8F4]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={exportCols.length === 0}
                  onClick={handleExecuteExport}
                  className="cursor-pointer rounded-xl bg-[#1E2421] px-5 py-2 text-xs font-bold text-[#DFC38D] transition hover:bg-[#2F3934] disabled:opacity-50"
                >
                  Export {exportModalFormat}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
