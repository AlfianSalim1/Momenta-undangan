import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  Briefcase,
  Check,
  ChevronDown,
  Download,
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
import {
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
            body{font-family:system-ui,sans-serif;padding:24px;color:#1e293b}
            h1{font-size:20px;margin:0} p{color:#64748b;margin:4px 0 18px}
            table{width:100%;border-collapse:collapse;font-size:13px}
            th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left}
            th{background:#f1f5f9;font-weight:700}
          </style></head><body>
          <h1>Event RSVP Dashboard — ${invitation.coverSubtitleTop} ${invitation.coupleTitle}</h1>
          <p>Total Respons: ${filteredRsvps.length} • Total Tamu (Pax): ${visibleTotalPax}</p>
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
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8f9fa] text-[#1f2937]">
        <MomentaLogo variant="dark" className="h-16 w-auto animate-pulse" />
        <p className="mt-3 text-sm text-neutral-500">Memuat Event RSVP Dashboard...</p>
      </div>
    );
  }

  if (notFound || !invitation) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8f9fa] px-6 text-center">
        <MomentaLogo variant="dark" className="h-16 w-auto" />
        <h1 className="mt-5 text-2xl font-bold text-[#1e293b]">Undangan Tidak Ditemukan</h1>
        <Link
          to="/"
          className="mt-5 rounded-lg bg-[#667eea] px-6 py-2.5 text-sm font-semibold text-white"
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
              to="/"
              className="font-jakarta inline-block text-xs font-medium text-[#7A7E7B] hover:text-[#1E2421]"
            >
              Kembali ke Katalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#f8f9fa] text-[#1f2937]"
      style={{
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen-Sans, Ubuntu, Cantarell, 'Helvetica Neue', sans-serif",
      }}
    >
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-5 sm:py-10">
        {/* Top Indigo Banner matching einve.net/rsvp/ */}
        <header className="mb-7 rounded-[12px] bg-[#667eea] px-6 py-8 text-center text-white shadow-md sm:px-8 sm:py-10">
          <div className="mb-3 flex justify-center">
            <MomentaLogo variant="white" className="h-10 w-auto opacity-95" />
          </div>
          <h1 className="text-[26px] font-bold leading-tight sm:text-[32px]">
            Event RSVP Dashboard
          </h1>
          <h2 className="mt-1.5 text-[20px] font-medium sm:text-[24px]">
            {invitation.coverSubtitleTop} {invitation.coupleTitle}
          </h2>
          <p className="mt-2 text-[14px] font-light opacity-90 sm:text-[16px]">
            Real-time overview of your guest attendance.
          </p>
        </header>

        {/* 4 Summary Stat Cards (4-col desktop, 2x2 mobile) */}
        <section className="mb-7 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
          {[
            {
              label: 'TOTAL RESPONS',
              value: stats.total,
              color: '#3b82f6',
              icon: MessageSquare,
            },
            {
              label: 'KONFIRMASI HADIR',
              value: stats.hadir,
              color: '#f59e0b',
              icon: Users,
            },
            {
              label: 'TOTAL TAMU (PAX)',
              value: stats.pax,
              color: '#10b981',
              icon: Check,
            },
            {
              label: 'TIDAK HADIR',
              value: stats.tidakHadir,
              color: '#ef4444',
              icon: X,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="flex items-center gap-3.5 rounded-[16px] border border-[#e5e7eb] bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-1 sm:gap-5 sm:p-7"
                style={{ borderTop: `4px solid ${card.color}` }}
              >
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-white sm:h-11 sm:w-11"
                  style={{ backgroundColor: card.color }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[26px] font-bold leading-none text-[#1f2937] sm:text-[38px]">
                    {card.value}
                  </p>
                  <p className="mt-1.5 text-[11px] font-medium uppercase tracking-wide text-[#6b7280] sm:text-[13px]">
                    {card.label}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {isFallbackMode && STORAGE_MODE === 'local' && (
          <div className="mb-6 rounded-[10px] border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">
            <strong>Info Sinkronisasi:</strong> Portal RSVP klien aktif untuk{' '}
            <strong>/u/{invitation.slug}</strong>. Karena website masih memakai penyimpanan browser lokal (GitHub Pages statis), ucapan tamu dari HP lain baru akan tampil otomatis di sini setelah Admin mengaktifkan <strong>Cloud Database (Supabase Gratis)</strong>.
          </div>
        )}

        {/* Filter & Pencarian Card */}
        <form
          onSubmit={handleApplyFilter}
          className="mb-7 rounded-[12px] border border-[#e5e7eb] bg-white p-5 shadow-xs"
        >
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-[18px] font-semibold text-[#1e293b]">
              Filter &amp; Pencarian
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <button
                type="submit"
                className="cursor-pointer rounded-[6px] bg-[#667eea] px-3.5 py-2 text-[13px] font-semibold text-white transition hover:bg-[#5a67d8]"
              >
                Terapkan Filter
              </button>
              <button
                type="button"
                onClick={handleResetFilter}
                className="cursor-pointer rounded-[6px] bg-[#e5e7eb] px-3.5 py-2 text-[13px] font-semibold text-[#374151] transition hover:bg-[#d1d5db]"
              >
                Reset Filter
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-[13px] font-medium text-[#374151]">
                <Search className="h-3.5 w-3.5 text-[#6b7280]" />
                Cari
              </label>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari nama atau pesan..."
                className="w-full rounded-[8px] border border-[#d1d5db] px-3.5 py-2 text-[14px] outline-none focus:border-[#667eea]"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-[13px] font-medium text-[#374151]">
                <Briefcase className="h-3.5 w-3.5 text-[#6b7280]" />
                Status
              </label>
              <select
                value={statusInput}
                onChange={(e) =>
                  setStatusInput(e.target.value as 'all' | 'Hadir' | 'Tidak Hadir')
                }
                className="w-full cursor-pointer rounded-[8px] border border-[#d1d5db] bg-white px-3.5 py-2 text-[14px] outline-none focus:border-[#667eea]"
              >
                <option value="all">Semua Status</option>
                <option value="Hadir">Hadir</option>
                <option value="Tidak Hadir">Tidak Hadir</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-[13px] font-medium text-[#374151]">
                <ArrowUpDown className="h-3.5 w-3.5 text-[#6b7280]" />
                Urutkan
              </label>
              <select
                value={sortInput}
                onChange={(e) => setSortInput(e.target.value as SortOption)}
                className="w-full cursor-pointer rounded-[8px] border border-[#d1d5db] bg-white px-3.5 py-2 text-[14px] outline-none focus:border-[#667eea]"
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
        <section className="rounded-[12px] border border-[#e5e7eb] bg-white shadow-xs">
          <div className="flex flex-col gap-3 border-b border-[#e5e7eb] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-[20px] font-bold text-[#1e293b]">Respons Tamu</h3>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={selectedIds.length === 0}
                onClick={handleBulkDelete}
                className={`inline-flex items-center gap-1.5 rounded-[8px] px-3.5 py-2 text-[13px] font-semibold transition ${
                  selectedIds.length > 0
                    ? 'cursor-pointer bg-gradient-to-r from-[#ef4444] to-[#dc2626] text-white shadow-xs hover:opacity-95'
                    : 'cursor-not-allowed bg-[#e5e7eb] text-[#9ca3af]'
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
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#10b981] px-4 py-2 text-[13px] font-semibold text-white shadow-xs transition hover:bg-[#059669]"
                >
                  <Download className="h-4 w-4" />
                  Ekspor
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
                {exportMenuOpen && (
                  <div className="absolute right-0 z-30 mt-1.5 w-48 overflow-hidden rounded-[10px] border border-[#e5e7eb] bg-white py-1 shadow-xl">
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        setExportModalFormat('CSV');
                      }}
                      className="block w-full cursor-pointer px-4 py-2.5 text-left text-[13px] font-medium text-[#1f2937] hover:bg-[#f3f4f6]"
                    >
                      Ekspor sebagai CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        setExportModalFormat('PDF');
                      }}
                      className="block w-full cursor-pointer px-4 py-2.5 text-left text-[13px] font-medium text-[#1f2937] hover:bg-[#f3f4f6]"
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
                <tr className="border-b-2 border-[#e2e8f0] bg-[#f3f4f6] text-[12px] font-bold uppercase tracking-wider text-[#374151]">
                  <th className="w-11 px-4 py-3.5">
                    <input
                      type="checkbox"
                      checked={
                        visibleRows.length > 0 && selectedIds.length === visibleRows.length
                      }
                      onChange={toggleSelectAll}
                      className="h-4 w-4 cursor-pointer accent-[#667eea]"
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
              <tbody>
                {visibleRows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-sm text-[#6b7280]">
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
                        className="border-b border-[#e5e7eb] text-[14px] odd:bg-[#f9fafb] even:bg-white sm:text-[15px]"
                      >
                        <td className="px-4 py-3.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSelectOne(row.id)}
                            className="h-4 w-4 cursor-pointer accent-[#667eea]"
                          />
                        </td>
                        <td className="px-3 py-3.5 font-medium text-[#64748b]">{rowNo}</td>
                        <td className="px-4 py-3.5 font-semibold text-[#1e293b]">{row.name}</td>
                        <td className="px-4 py-3.5">
                          {row.attendance === 'Hadir' ? (
                            <span className="inline-flex items-center gap-1 rounded-[20px] border border-[#6ee7b7] bg-gradient-to-br from-[#d1fae5] to-[#a7f3d0] px-3 py-1 text-[12px] font-semibold text-[#065f46]">
                              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                              Hadir
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-[20px] border border-[#fca5a5] bg-gradient-to-br from-[#fee2e2] to-[#fecaca] px-3 py-1 text-[12px] font-semibold text-[#991b1b]">
                              <X className="h-3.5 w-3.5 stroke-[2.5]" />
                              Tidak Hadir
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-center font-semibold text-[#1e293b]">
                          {getPax(row)}
                        </td>
                        <td className="max-w-[260px] px-4 py-3.5">
                          <div className="flex items-start justify-between gap-2">
                            <p className="line-clamp-2 text-[13px] text-[#374151]">
                              {row.message || <span className="italic text-[#9ca3af]">—</span>}
                            </p>
                            <button
                              type="button"
                              onClick={() => setDetailEntry(row)}
                              title="Lihat pesan lengkap"
                              className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded border border-[#e5e7eb] bg-[#f3f4f6] text-[#4b5563] transition hover:bg-[#e5e7eb]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="text-[13px] font-bold text-[#1e293b]">{dt.time}</div>
                          <div className="text-[11px] text-[#64748b]">{dt.date}</div>
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteOne(row.id)}
                            title="Hapus respons"
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] bg-[#667eea] text-white transition hover:bg-[#5a67d8]"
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
                <tr className="bg-[#f1f5f9] font-bold text-[#0f172a]">
                  <td colSpan={4} className="px-4 py-3.5 text-right text-[14px]">
                    Total Tamu:
                  </td>
                  <td className="px-4 py-3.5 text-center text-[15px]">{visibleTotalPax}</td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Table Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e7eb] px-5 py-3.5 text-[13px] text-[#64748b]">
            <div className="flex items-center gap-2">
              <span>Tampilkan</span>
              <select
                value={perPage}
                onChange={(e) => setPerPage(Number(e.target.value))}
                className="cursor-pointer rounded border border-[#d1d5db] bg-white px-2 py-1 text-[13px] text-[#1f2937]"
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

        {/* Page Footer */}
        <footer className="mt-8 text-center text-[13px] text-[#64748b]">
          In collaboration with{' '}
          <strong className="text-[#1e293b]">
            {settings?.brandName || 'Momenta Photobooth & Videobooth'}
          </strong>
        </footer>
      </div>

      {/* Message Detail Modal ("Respons dari <Nama>") */}
      {detailEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setDetailEntry(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-[14px] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#e5e7eb] px-5 py-4">
              <h4 className="text-[17px] font-bold text-[#1e293b]">
                Respons dari {detailEntry.name}
              </h4>
              <button
                type="button"
                onClick={() => setDetailEntry(null)}
                className="cursor-pointer rounded-full p-1 text-[#6b7280] hover:bg-[#f3f4f6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-5 text-[14px]">
              <div className="space-y-2 rounded-[10px] bg-[#f8fafc] p-4 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Kehadiran</span>
                  <span className="font-semibold text-[#1e293b]">{detailEntry.attendance}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Jumlah Tamu</span>
                  <span className="font-semibold text-[#1e293b]">{getPax(detailEntry)} orang</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Tanggal</span>
                  <span className="font-semibold text-[#1e293b]">
                    {new Date(detailEntry.createdAt).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[#64748b]">
                  Pesan / Ucapan:
                </p>
                <p className="whitespace-pre-line leading-relaxed text-[#1f2937]">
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setExportModalFormat(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-[14px] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#e5e7eb] px-5 py-4">
              <div>
                <h4 className="text-[17px] font-bold text-[#1e293b]">Pilih Kolom Export</h4>
                <p className="text-xs text-[#64748b]">Format: {exportModalFormat}</p>
              </div>
              <button
                type="button"
                onClick={() => setExportModalFormat(null)}
                className="cursor-pointer rounded-full p-1 text-[#6b7280] hover:bg-[#f3f4f6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 p-5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="uppercase tracking-wider text-[#64748b]">Kolom Standar</span>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setExportCols(EXPORT_COLUMNS.map((c) => c.key))}
                    className="cursor-pointer text-[#10b981] hover:underline"
                  >
                    Pilih Semua
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportCols([])}
                    className="cursor-pointer text-[#ef4444] hover:underline"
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
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#e5e7eb] px-3.5 py-2.5 text-sm hover:bg-[#f9fafb]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setExportCols((prev) =>
                            checked ? prev.filter((k) => k !== col.key) : [...prev, col.key]
                          )
                        }
                        className="h-4 w-4 accent-[#10b981]"
                      />
                      <span className="font-medium text-[#1e293b]">{col.label}</span>
                    </label>
                  );
                })}
              </div>

              <div className="flex justify-end gap-2 border-t border-[#e5e7eb] pt-4">
                <button
                  type="button"
                  onClick={() => setExportModalFormat(null)}
                  className="cursor-pointer rounded-lg border border-[#d1d5db] px-4 py-2 text-sm font-medium text-[#374151] hover:bg-[#f3f4f6]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={exportCols.length === 0}
                  onClick={handleExecuteExport}
                  className="cursor-pointer rounded-lg bg-[#10b981] px-5 py-2 text-sm font-semibold text-white hover:bg-[#059669] disabled:opacity-50"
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
