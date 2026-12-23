import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Camera,
  Instagram,
  MailOpen,
  MapPin,
  Menu,
  MessageCircle,
  Orbit,
  Plus,
  X,
} from 'lucide-react';
import { api } from '../utils/api';
import { assetUrl } from '../utils/assets';
import { DEFAULT_BASE_PRICE } from '../data/staticStore';
import { formatRupiah, resolveAdminWaNumber } from '../utils/orderSync';
import './home.css';

const instagram = 'https://www.instagram.com/momenta.photoboothh/';
const slides = [
  ['wedding', 'Pernikahan', 'Pengantin berpose dengan kacamata hitam'],
  ['booth', 'Videobooth 360°', 'Dua sahabat berpose di atas panggung videobooth'],
  ['graduation', 'Wisuda', 'Sahabat berfoto bersama saat wisuda'],
];
const services = [
  {
    name: 'Photobooth',
    icon: Camera,
    image: 'graduation',
    text: 'Ajak keluarga dan teman berpose bersama. Tanyakan pilihan paket sesuai jumlah tamu dan durasi acara.',
  },
  {
    name: 'Videobooth 360°',
    icon: Orbit,
    image: 'booth',
    text: 'Naik ke panggung kecil, pilih gaya, lalu biarkan kamera berputar mengelilingi kalian.',
  },
  {
    name: 'Undangan digital',
    icon: MailOpen,
    image: 'wedding',
    text: 'Pilih tema foto atau ilustrasi, kirim tautan undangan, dan pantau konfirmasi kehadiran tamu.',
  },
];
const photo = (name: string) => assetUrl('/images/home-' + name + '.webp');

export function HomePage() {
  const [slide, setSlide] = useState(0);
  const [menu, setMenu] = useState(false);
  const [number, setNumber] = useState(resolveAdminWaNumber());
  const [price, setPrice] = useState(DEFAULT_BASE_PRICE);
  const [service, setService] = useState('Belum menentukan');
  const [date, setDate] = useState('');
  const [place, setPlace] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);

  useEffect(() => {
    document.title = 'Momenta — Photobooth, Videobooth 360° & Undangan Digital';
    window.scrollTo({ top: 0, behavior: 'instant' });
    void api
      .getSettings()
      .then((settings) => {
        setNumber(resolveAdminWaNumber(settings.whatsappNumber));
        setPrice(settings.basePrice ?? DEFAULT_BASE_PRICE);
      })
      .catch(() => {
        /* Keep the default contact available offline. */
      });
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('arrived');
            observer.unobserve(entry.target);
          }
        }),
      { rootMargin: '0px 0px 40px' },
    );
    page.current?.querySelectorAll('[data-rise]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  function jump(id: string) {
    setMenu(false);
    document.getElementById(id)?.scrollIntoView({ block: 'start' });
  }
  function booking(choice = 'Belum menentukan') {
    setMenu(false);
    setService(choice);
    dialog.current?.showModal();
  }
  const message = [
    'Halo Momenta, saya ingin tanya paket dan ketersediaan jadwal.',
    'Layanan: ' + service,
    date && 'Tanggal: ' + date.split('-').reverse().join('/'),
    place.trim() && 'Lokasi: ' + place.trim(),
  ]
    .filter(Boolean)
    .join('\n');
  const wa = 'https://wa.me/' + number;
  const move = (step: number) => setSlide((n) => (n + step + slides.length) % slides.length);

  return (
    <div
      className="mh"
      ref={page}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setMenu(false);
      }}
    >
      <header
        className="mh-hero"
        id="beranda"
        onTouchStart={(e) => {
          startX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (startX.current === null) return;
          const delta = startX.current - e.changedTouches[0].clientX;
          if (Math.abs(delta) > 70) move(Math.sign(delta));
          startX.current = null;
        }}
      >
        <div className="mh-scenes">
          {slides.map(([file, , alt], i) => (
            <img
              key={file}
              src={photo(file)}
              alt={alt}
              aria-hidden={slide !== i}
              fetchPriority={i ? 'low' : 'high'}
              className={slide === i ? 'current' : ''}
            />
          ))}
        </div>
        <div className="mh-wrap mh-top">
          <Link to="/" className="mh-brand" aria-label="Momenta beranda">
            Momenta<span>✦</span>
          </Link>
          <nav className={menu ? 'expanded' : ''} id="mh-nav" aria-label="Navigasi utama">
            <button onClick={() => jump('layanan')}>Layanan</button>
            <Link to="/katalog">Undangan Digital</Link>
            <a href={instagram} target="_blank" rel="noreferrer">
              Portofolio <ArrowUpRight size={14} />
            </a>
            <button onClick={() => jump('faq')}>FAQ</button>
          </nav>
          <button className="mh-contact" onClick={() => booking()}>
            <MessageCircle size={17} /> Cek Jadwal
          </button>
          <button
            className="mh-burger"
            aria-label={menu ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={menu}
            aria-controls="mh-nav"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        <div className="mh-wrap mh-intro">
          <p className="mh-label">
            <MapPin size={15} /> Luwu Timur &amp; Luwu Raya
          </p>
          <h1>
            Hari ini seru.
            <br />
            <em>Besok rindu.</em>
          </h1>
          <p className="mh-desc">
            Photobooth, videobooth 360° dan undangan digital untuk pernikahan, wisuda, dan ulang tahunmu.
          </p>
          <div className="mh-ctas">
            <button className="mh-btn" onClick={() => jump('layanan')}>
              Lihat Layanan <ArrowDown size={17} />
            </button>
            <Link to="/katalog" className="mh-line">
              Pilih Undangan <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
        <div className="mh-wrap mh-control">
          <div className="mh-count" aria-live="polite">
            0{slide + 1}
            <span>
              <i style={{ transform: 'translateX(' + slide * 100 + '%)' }} />
            </span>
            03 <b>{slides[slide][1]}</b>
          </div>
          <div className="mh-arrows">
            <button aria-label="Foto sebelumnya" onClick={() => move(-1)}>
              <ArrowLeft />
            </button>
            <button aria-label="Foto berikutnya" onClick={() => move(1)}>
              <ArrowRight />
            </button>
          </div>
        </div>
      </header>
      <main>
        <section className="mh-wrap mh-services" id="layanan">
          <p className="mh-label">Layanan Momenta</p>
          <h2>
            Untuk hari <em>istimewamu.</em>
          </h2>
          <div className="mh-grid">
            {services.map(({ name, icon: Icon, image, text }, index) => (
              <article key={name} data-rise="">
                <div className="mh-picture">
                  {index === 2 ? (
                    <div className="mh-paper">
                      <img
                        src={assetUrl('/images/animasi-muslim.webp')}
                        alt="Ilustrasi undangan pernikahan"
                      />
                      <span>Hana &amp; Fajar</span>
                    </div>
                  ) : (
                    <img alt="" loading="lazy" src={photo(image)} />
                  )}
                  <span className="mh-index">0{index + 1}</span>
                </div>
                <h3>
                  <Icon strokeWidth={1.3} />
                  {name}
                </h3>
                <p>{text}</p>
                {index === 2 ? (
                  <Link className="mh-line" to="/katalog">
                    Lihat tema · {formatRupiah(price)} <ArrowUpRight size={17} />
                  </Link>
                ) : (
                  <button className="mh-line" onClick={() => booking(name)}>
                    Tanya paket &amp; jadwal <ArrowUpRight size={17} />
                  </button>
                )}
              </article>
            ))}
          </div>
        </section>
        <section className="mh-dark">
          <div className="mh-wrap mh-extras" data-rise="">
            <div>
              <p className="mh-label">Fitur tambahan undangan</p>
              <h2>
                Tamu juga bisa
                <br />
                <em>ikut memotret.</em>
              </h2>
            </div>
            <div className="mh-options">
              <Link to="/photobooth-contoh">
                <span>
                  Coba virtual photobooth<small>Selfie dengan bingkai acara dari HP</small>
                </span>
                <ArrowUpRight />
              </Link>
              <Link to="/galeri-contoh">
                <span>
                  Lihat galeri foto tamu<small>Kumpulkan foto dari tamu di satu tempat</small>
                </span>
                <ArrowUpRight />
              </Link>
            </div>
          </div>
        </section>
        <section className="mh-wrap mh-faq" id="faq" data-rise="">
          <div>
            <p className="mh-label">Tanya jawab</p>
            <h2>
              Sebelum <em>pesan.</em>
            </h2>
          </div>
          <div>
            {[
              [
                'Di mana Momenta melayani acara?',
                'Momenta melayani Luwu Timur dan Luwu Raya. Sertakan nama tempat atau kecamatan saat menanyakan jadwal.',
              ],
              [
                'Bagaimana cara cek harga dan tanggal?',
                'Pilih Cek Jadwal, isi layanan, tanggal dan lokasi, lalu kirim pesan lewat WhatsApp. Admin akan mengonfirmasi ketersediaan dan harga paket.',
              ],
              [
                'Di mana bisa melihat hasil acara?',
                'Lihat foto dan video acara di Instagram @momenta.photoboothh.',
              ],
              [
                'Bisa pesan undangan tanpa foto?',
                'Bisa. Buka katalog undangan dan pilih Animasi, lalu lihat koleksi Ilustrasi Mempelai.',
              ],
            ].map(([q, a], i) => (
              <details key={q}>
                <summary>
                  {q}
                  <Plus size={19} />
                </summary>
                <p>
                  {a}{' '}
                  {i === 2 && (
                    <a href={instagram} target="_blank" rel="noreferrer">
                      Buka Instagram
                    </a>
                  )}
                  {i === 3 && <Link to="/katalog">Buka katalog</Link>}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer className="mh-dark">
        <div className="mh-wrap mh-foot">
          <button className="mh-brand" onClick={() => jump('beranda')}>
            Momenta<span>✦</span>
          </button>
          <a href={instagram} target="_blank" rel="noreferrer">
            <Instagram size={17} /> @momenta.photoboothh
          </a>
          <a href={wa} target="_blank" rel="noreferrer">
            <MessageCircle size={17} /> WhatsApp
          </a>
          <Link to="/admin">Admin</Link>
        </div>
      </footer>
      <dialog
        ref={dialog}
        aria-labelledby="booking-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="mh-modal">
          <button className="mh-close" onClick={() => dialog.current?.close()} aria-label="Tutup">
            <X />
          </button>
          <p className="mh-label">WhatsApp Momenta</p>
          <h2 id="booking-title">
            Cek <em>jadwal.</em>
          </h2>
          <label>
            Layanan
            <select value={service} onChange={(e) => setService(e.target.value)}>
              {['Belum menentukan', ...services.map((s) => s.name), 'Photobooth + Videobooth 360°'].map(
                (s) => (
                  <option key={s}>{s}</option>
                ),
              )}
            </select>
          </label>
          <label>
            Tanggal acara (opsional)
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label>
            Lokasi (opsional)
            <input
              placeholder="Nama gedung atau kecamatan"
              value={place}
              maxLength={140}
              onChange={(e) => setPlace(e.target.value)}
            />
          </label>
          <a
            className="mh-btn"
            href={wa + '?text=' + encodeURIComponent(message)}
            target="_blank"
            rel="noreferrer"
          >
            Lanjut ke WhatsApp <ArrowUpRight size={18} />
          </a>
          <small>Admin akan mengonfirmasi jadwal setelah kamu mengirim pesan.</small>
        </div>
      </dialog>
    </div>
  );
}
