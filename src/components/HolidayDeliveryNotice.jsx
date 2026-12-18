import React, { useState, useEffect, useRef } from 'react';

/* ─── Pop-up « Info livraison » des fêtes ───
   Affiché sur les vitrines Bénin et Europe, une fois par visite (sessionStorage),
   uniquement entre START et END (dates locales, incluses). Passé END, il ne
   s'affiche plus : rien à retirer à la main. */
const START = '2026-12-18';
const END   = '2027-01-04';
const STORAGE_KEY = 'ek_holiday_notice_2026_seen';

const T = {
  fr: {
    eyebrow: 'Info livraison',
    title: ['Commandez maintenant,', 'recevez en janvier'],
    before: 'Notre équipe de livraison est absente pour les fêtes. La boutique reste ouverte : toutes les commandes passées à partir du 18 décembre seront ',
    highlight: 'livrées en janvier 2027',
    after: '.',
    thanks: 'Merci pour votre patience et belles fêtes à vous !',
    cta: 'Découvrir la collection',
    close: 'Fermer',
  },
  en: {
    eyebrow: 'Delivery info',
    title: ['Order now,', 'receive in January'],
    before: 'Our delivery team is away for the holidays. The shop stays open: all orders placed from December 18 will be ',
    highlight: 'delivered in January 2027',
    after: '.',
    thanks: 'Thank you for your patience, and happy holidays!',
    cta: 'Discover the collection',
    close: 'Close',
  },
};

function todayLocal() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function shouldShow() {
  const today = todayLocal();
  if (today < START || today > END) return false;
  try { return !sessionStorage.getItem(STORAGE_KEY); } catch { return true; }
}

export default function HolidayDeliveryNotice({ lang = 'fr' }) {
  const t = T[lang] || T.fr;
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!shouldShow()) return;
    const timer = setTimeout(() => {
      setOpen(true);
      try { sessionStorage.setItem(STORAGE_KEY, '1'); } catch { /* navigation privée */ }
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    dialogRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = e => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!open) return null;

  const close = () => setOpen(false);
  const goToProducts = e => {
    e.preventDefault();
    close();
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <div onClick={close} style={{ position: 'fixed', inset: 0, zIndex: 400, background: 'rgba(59,25,15,0.35)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)' }} />
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ek-holiday-title"
        style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', zIndex: 401, width: 'calc(100% - 2.5rem)', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto', background: '#fdf6ec', borderTop: '6px solid #f8cb78', boxShadow: '0 32px 80px rgba(59,25,15,0.3)', padding: 'clamp(3rem,6vw,3.5rem) clamp(1.5rem,5vw,2.75rem) clamp(2rem,5vw,2.75rem)', textAlign: 'center', color: '#3b190f', outline: 'none' }}
      >
        <button
          onClick={close}
          aria-label={t.close}
          style={{ position: 'absolute', top: '0.8rem', right: '0.8rem', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 'none', fontSize: 20, cursor: 'pointer', color: '#3b190f' }}
        >✕</button>

        <p style={{ fontSize: 11, letterSpacing: '0.3em', fontWeight: 400, textTransform: 'uppercase', color: '#7a4f2d', marginBottom: '1.1rem' }}>{t.eyebrow}</p>

        <h2 id="ek-holiday-title" style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 'clamp(30px,6vw,40px)', fontWeight: 400, lineHeight: 1.15, color: '#3b190f', marginBottom: '1.4rem' }}>
          {t.title[0]}<br />{t.title[1]}
        </h2>

        <p style={{ fontSize: 15, fontWeight: 300, lineHeight: 1.75, color: '#3b190f', marginBottom: '1.2rem' }}>
          {t.before}
          <span style={{ fontWeight: 400, background: 'linear-gradient(transparent 62%, #f8cb78 62%)', padding: '0 2px' }}>{t.highlight}</span>
          {t.after}
        </p>

        <p style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 20, fontStyle: 'italic', color: '#3b190f', marginBottom: '2rem' }}>{t.thanks}</p>

        <a
          href="#products"
          onClick={goToProducts}
          style={{ display: 'inline-block', fontSize: 10, letterSpacing: '0.28em', fontWeight: 400, textTransform: 'uppercase', color: '#fdf6ec', background: '#3b190f', padding: '17px 42px', textDecoration: 'none' }}
        >{t.cta}</a>
      </div>
    </>
  );
}
