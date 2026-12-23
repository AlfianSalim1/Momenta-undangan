import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  MessageCircle,
  Copy,
  Check,
} from 'lucide-react';
import { assetUrl } from '../utils/assets';
import { api } from '../utils/api';
import { resolveAdminWaNumber } from '../utils/orderSync';
import './booking.css';

const pad = (n: number) => String(n).padStart(2, '0');
const key = (d: Date) => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-');
const formatDay = (value: string) =>
  new Date(value + 'T12:00:00').toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
const todayInLuwu = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
const initial = { date: '', name: '', time: '', event: 'Pernikahan', venue: '', duration: '', note: '' };
const storeKey = 'momenta.photobooth.draft.v1';

export function BookingPage() {
  const [form, setForm] = useState(initial);
  const [today, setToday] = useState(todayInLuwu);
  const [month, setMonth] = useState(() => new Date(today.slice(0, 7) + '-01T12:00:00'));
  const [review, setReview] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [saved, setSaved] = useState(false);
  const [number, setNumber] = useState(resolveAdminWaNumber());
  useEffect(() => {
    document.title = 'Buku Booking Photobooth — Momenta';
    window.scrollTo({ top: 0, behavior: 'instant' });
    const timer = window.setInterval(() => setToday(todayInLuwu()), 30000);
    void api
      .getSettings()
      .then((s) => setNumber(resolveAdminWaNumber(s.whatsappNumber)))
      .catch(() => {});
    try {
      setSaved(Boolean(localStorage.getItem(storeKey)));
    } catch {
      /* Storage is optional. */
    }
    return () => window.clearInterval(timer);
  }, []);
  const dateValid = form.date && form.date >= today;
  const shift = (by: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + by, 1, 12));
  const weekdays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  const offset = (month.getDay() + 6) % 7;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  function change(field: keyof typeof initial, value: string) {
    setFeedback('');
    setReview(false);
    setForm((prev) => ({ ...prev, [field]: value }));
  }
  function draft(action: 'save' | 'read' | 'remove') {
    try {
      if (action === 'save') {
        localStorage.setItem(storeKey, JSON.stringify(form));
        setSaved(true);
        setFeedback('Draf disimpan di browser ini saja.');
      }
      if (action === 'remove') {
        localStorage.removeItem(storeKey);
        setSaved(false);
        setFeedback('Draf di browser dihapus.');
      }
      if (action === 'read') {
        const data = JSON.parse(localStorage.getItem(storeKey) || 'null');
        if (!data || !Object.keys(initial).every((k) => typeof data[k] === 'string')) throw Error();
        if (data.date && data.date >= today) setMonth(new Date(data.date.slice(0, 7) + '-01T12:00:00'));
        setForm({ ...data, date: data.date >= today ? data.date : '' });
        setReview(false);
        setFeedback('Draf dimuat. Periksa kembali tanggal acara.');
      }
    } catch {
      setFeedback('Draf tidak dapat diakses. Kamu tetap bisa mengisi formulir.');
    }
  }
  const message = [
    'Halo Momenta, saya ingin booking Photobooth.',
    '',
    'Nama: ' + form.name.trim(),
    'Acara: ' + form.event,
    dateValid && 'Tanggal: ' + formatDay(form.date),
    'Mulai: ' + form.time + ' WITA',
    form.duration && 'Durasi: ' + form.duration + ' jam',
    'Lokasi: ' + form.venue.trim(),
    form.note.trim() && 'Catatan: ' + form.note.trim(),
    '',
    'Mohon info ketersediaan dan harga paketnya. Terima kasih!',
  ]
    .filter((line) => typeof line === 'string')
    .join('\n');
  return (
    <main className="mbk">
      <nav>
        <Link to="/">
          <ArrowLeft size={17} /> Beranda
        </Link>
        <Link to="/" aria-label="Momenta">
          <img src={assetUrl('/logo/momenta-instagram.jpg')} alt="Momenta Photobooth" />
        </Link>
        <a href={'https://wa.me/' + number} target="_blank" rel="noreferrer">
          Tanya admin <MessageCircle size={16} />
        </a>
      </nav>
      <header>
        <p>Photobooth · Luwu Timur &amp; Luwu Raya</p>
        <h1>
          Buku <em>Booking</em>
        </h1>
        Pilih tanggal dan kirim rincian acara lewat WhatsApp. Jadwal terpesan setelah admin mengonfirmasi.
      </header>
      <div className="book">
        <section>
          <b>01 / Tanggal acara</b>
          <div className="months">
            <button
              type="button"
              aria-label="Bulan sebelumnya"
              disabled={key(month).slice(0, 7) <= today.slice(0, 7)}
              onClick={() => shift(-1)}
            >
              <ChevronLeft />
            </button>
            <h2 aria-live="polite">
              {month.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
            </h2>
            <button type="button" aria-label="Bulan berikutnya" onClick={() => shift(1)}>
              <ChevronRight />
            </button>
          </div>
          <div className="days" key={key(month)}>
            {weekdays.map((day) => (
              <span key={day}>{day}</span>
            ))}
            {Array.from({ length: offset }, (_, i) => (
              <span key={'pad' + i} />
            ))}
            {Array.from({ length: days }, (_, i) => {
              const value = key(new Date(month.getFullYear(), month.getMonth(), i + 1, 12));
              return (
                <button
                  type="button"
                  key={value}
                  disabled={value < today}
                  aria-label={formatDay(value)}
                  aria-current={today === value ? 'date' : undefined}
                  aria-pressed={form.date === value}
                  onClick={() => change('date', value)}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <div className="chosen" aria-live="polite">
            <CalendarDays size={19} />
            {dateValid ? formatDay(form.date) : 'Pilih tanggal di kalender'}
          </div>
          <small>Kalender ini untuk memilih tanggal permintaan. Ketersediaan dicek oleh admin.</small>
        </section>
        <section>
          <b>02 / {review && dateValid ? 'Periksa pesan' : 'Rincian acara'}</b>
          {review && dateValid ? (
            <div className="review">
              <p>{message}</p>
              <button onClick={() => setReview(false)}>Ubah rincian</button>
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(message);
                    setFeedback('Pesan disalin.');
                  } catch {
                    setFeedback('Pilih teks di atas untuk menyalin pesan.');
                  }
                }}
              >
                {feedback === 'Pesan disalin.' ? <Check size={15} /> : <Copy size={15} />} Salin pesan
              </button>
              <a
                className="book-next"
                target="_blank"
                rel="noreferrer"
                href={'https://wa.me/' + number + '?text=' + encodeURIComponent(message)}
              >
                Lanjut ke WhatsApp <MessageCircle size={18} />
              </a>
              <small>Tekan Kirim di WhatsApp agar admin menerima permintaanmu.</small>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!form.date || form.date < todayInLuwu()) {
                  setFeedback('Pilih tanggal acara yang masih berlaku.');
                  return;
                }
                if (!form.name.trim() || !form.venue.trim()) {
                  setFeedback('Lengkapi nama dan lokasi.');
                  return;
                }
                setFeedback('');
                setReview(true);
              }}
            >
              <label>
                Nama pemesan
                <input
                  autoComplete="name"
                  required
                  maxLength={80}
                  value={form.name}
                  onChange={(e) => change('name', e.target.value)}
                  placeholder="Nama lengkap"
                />
              </label>
              <label>
                Jenis acara
                <select value={form.event} onChange={(e) => change('event', e.target.value)}>
                  {['Pernikahan', 'Wisuda', 'Ulang tahun', 'Acara kantor', 'Lainnya'].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <div className="book-row">
                <label>
                  Mulai (WITA)
                  <input
                    required
                    type="time"
                    value={form.time}
                    onChange={(e) => change('time', e.target.value)}
                  />
                </label>
                <label>
                  Durasi (jam)
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={24}
                    value={form.duration}
                    onChange={(e) => change('duration', e.target.value)}
                    placeholder="Opsional"
                  />
                </label>
              </div>
              <label>
                Lokasi acara
                <input
                  required
                  maxLength={160}
                  value={form.venue}
                  onChange={(e) => change('venue', e.target.value)}
                  placeholder="Nama tempat dan kecamatan"
                />
              </label>
              <label>
                Catatan tambahan
                <textarea
                  rows={2}
                  maxLength={350}
                  value={form.note}
                  onChange={(e) => change('note', e.target.value)}
                  placeholder="Jumlah tamu atau permintaan khusus (opsional)"
                />
              </label>
              <button type="submit" className="book-next">
                Periksa permintaan <ArrowRight size={18} />
              </button>
            </form>
          )}
          <div className="draft">
            <button onClick={() => draft('save')}>Simpan draf di perangkat</button>
            {saved && (
              <>
                <button onClick={() => draft('read')}>Muat</button>
                <button onClick={() => draft('remove')}>Hapus</button>
              </>
            )}
          </div>
          <div role="status">{feedback}</div>
        </section>
      </div>
      <footer>
        Ingin tamu berfoto dari HP? <Link to="/photobooth-contoh">Coba Photobooth Virtual</Link>
      </footer>
    </main>
  );
}
