import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Dumbbell,
  Instagram,
  Menu,
  Minus,
  Plus,
  ShoppingBag,
  X,
} from 'lucide-react';
import { HeroSceneFallback } from './components/HeroSceneFallback';

const HeroScene = lazy(() => import('./components/HeroScene'));

type Category = 'ALL' | 'PROTEIN' | 'STRENGTH' | 'ENERGY' | 'ACCESSORIES';

type Product = {
  id: number;
  name: string;
  type: string;
  category: Exclude<Category, 'ALL'>;
  price: number;
  old?: number;
  tag: string;
  image: string;
  desc: string;
  accent: string;
};

const initialProducts: Product[] = [
  {
    id: 1,
    name: 'Whey Isolate',
    type: 'PROTEIN / 900G',
    category: 'PROTEIN',
    price: 3499,
    old: 3999,
    tag: 'BEST SELLER',
    image: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=900&q=85',
    desc: 'Lean protein. Clean finish. Built for recovery.',
    accent: '#c7f36b',
  },
  {
    id: 2,
    name: 'Creatine Mono',
    type: 'STRENGTH / 300G',
    category: 'STRENGTH',
    price: 1299,
    tag: 'DAILY ESSENTIAL',
    image: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?w=900&q=85',
    desc: 'Unflavoured micronised creatine monohydrate.',
    accent: '#b9c9ff',
  },
  {
    id: 3,
    name: 'Pre-Workout',
    type: 'ENERGY / 300G',
    category: 'ENERGY',
    price: 1899,
    old: 2199,
    tag: 'NEW DROP',
    image: 'https://images.unsplash.com/photo-1612532275214-e4ca76d0e4d1?w=900&q=85',
    desc: 'A focused formula for the sessions that count.',
    accent: '#ff9d70',
  },
];

function ResilientImage({
  src,
  alt,
  fallbackLabel,
  className,
}: {
  src: string;
  alt: string;
  fallbackLabel?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className={`image-fallback ${className ?? ''}`} role="img" aria-label={alt}>
        <Dumbbell size={26} />
        <span>{fallbackLabel ?? alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

function ProductCard({
  p,
  onAdd,
  onOpen,
}: {
  p: Product;
  onAdd: (p: Product) => void;
  onOpen: (p: Product) => void;
}) {
  return (
    <motion.article className="product-card" layout whileHover={{ y: -5 }} transition={{ duration: 0.2 }}>
      <button type="button" className="product-visual" onClick={() => onOpen(p)} aria-label={`View ${p.name}`}>
        <ResilientImage src={p.image} alt={p.name} fallbackLabel={p.name} />
        <span className="product-tag">{p.tag}</span>
        <span className="quick-view">
          QUICK VIEW <ArrowUpRight size={14} />
        </span>
      </button>

      <div className="product-body">
        <div className="product-info">
          <div>
            <span className="eyebrow">{p.type}</span>
            <h3>{p.name}</h3>
          </div>
          <div className="price">
            <b>₹{p.price.toLocaleString('en-IN')}</b>
            {p.old && <del>₹{p.old.toLocaleString('en-IN')}</del>}
          </div>
        </div>
        <p className="product-desc">{p.desc}</p>
        <button type="button" className="add-button" onClick={() => onAdd(p)}>
          ADD TO BAG <Plus size={15} />
        </button>
      </div>
    </motion.article>
  );
}

function App() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [selectedCategory, setSelectedCategory] = useState<Category>('ALL');
  const [cart, setCart] = useState<Product[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutNotice, setCheckoutNotice] = useState(false);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [active, setActive] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [modalQty, setModalQty] = useState<number>(1);
  const [menu, setMenu] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const total = cart.reduce((s, p) => s + p.price, 0);
  const count = cart.length;
  const categories = useMemo<Category[]>(() => ['ALL', 'PROTEIN', 'STRENGTH', 'ENERGY', 'ACCESSORIES'], []);

  const getVariants = (product: Product): string[] => {
    if (product.category === 'PROTEIN') return ['900G · NATURAL', '900G · RAW COCOA', '1.8KG · NATURAL'];
    if (product.category === 'STRENGTH') return ['300G · UNFLAVOURED', '500G · UNFLAVOURED'];
    if (product.category === 'ENERGY') return ['300G · CITRUS', '300G · SOUR APPLE'];
    return ['STANDARD EDITION'];
  };

  const getProductInfo = (product: Product) => [
    { label: 'GRADE', value: 'Third-party batch tested for purity & label accuracy' },
    { label: 'FORMAT', value: product.type },
    { label: 'DISPATCH', value: 'Ships within 24 hours across India' },
  ];

  useEffect(() => {
    if (!active) return;
    setSelectedVariant(getVariants(active)[0]);
    setModalQty(1);
  }, [active]);

  useEffect(() => {
    const isOverlayOpen = Boolean(active || adminOpen || cartOpen);
    if (!isOverlayOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (active) setActive(null);
        else if (adminOpen) setAdminOpen(false);
        else if (cartOpen) setCartOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [active, adminOpen, cartOpen]);

  const visibleProducts = useMemo(() => {
    if (selectedCategory === 'ALL') return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const add = (p: Product) => {
    setCheckoutNotice(false);
    setCart((v) => [...v, p]);
  };

  const upload = (file?: File) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const item: Product = {
      id: Date.now(),
      name: file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '),
      type: 'NEW ARRIVAL / UPLOADED',
      category: 'PROTEIN',
      price: 1999,
      tag: 'JUST ADDED',
      image: url,
      desc: 'Update this product description and price in your store admin.',
      accent: '#c7f36b',
    };
    setProducts((v) => [item, ...v]);
    setSelectedCategory('ALL');
    setAdminOpen(false);
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
  };

  return (
    <div className="site-shell">
      <header className="header">
        <div className="header-inner">
          <a className="brand" href="#top">
            <span className="brand-mark">
              <Dumbbell size={18} />
            </span>
            <span className="brand-text">
              FORGE<span className="brand-dot">.</span>
              <small>PERFORMANCE NUTRITION</small>
            </span>
          </a>

          <nav className={menu ? 'nav nav-open' : 'nav'} aria-label="Main navigation">
            <a href="#shop" onClick={() => setMenu(false)}>
              SHOP
            </a>
            <a href="#philosophy" onClick={() => setMenu(false)}>
              OUR EDGE
            </a>
            <a href="#services" onClick={() => setMenu(false)}>
              COACHING
            </a>
            <a href="#journal" onClick={() => setMenu(false)}>
              JOURNAL
            </a>
          </nav>

          <div className="header-actions">
            <button type="button" className="admin-link" onClick={() => setAdminOpen(true)}>
              ADD PRODUCT
            </button>
            <button type="button" className="bag-button" onClick={() => setCartOpen(true)}>
              <ShoppingBag size={17} />
              <span>BAG ({count})</span>
            </button>
            <button
              type="button"
              className="mobile-menu"
              onClick={() => setMenu((v) => !v)}
              aria-label={menu ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menu}
            >
              {menu ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-inner">
            <div className="hero-copy">
              <div className="eyebrow hero-kicker">
                <span className="kicker-bar" aria-hidden="true" />
                PERFORMANCE, REDEFINED
              </div>

              <h1>
                BUILT
                <br />
                BEYOND
                <br />
                <em>LIMITS.</em>
              </h1>

              <p>
                Precision nutrition for people who show up, push harder and never settle for average.
              </p>

              <div className="hero-ctas">
                <a className="button-primary" href="#shop">
                  EXPLORE PRODUCTS <ArrowUpRight size={15} />
                </a>
                <a className="button-secondary" href="#philosophy">
                  OUR EDGE <ArrowDown size={14} />
                </a>
              </div>

              <div className="hero-footnote">
                <span>01 / 03</span>
                <span>FORMULATED FOR PROGRESS</span>
              </div>
            </div>

            <div className="hero-product">
              <div className="hero-stage">
                <div className="orbit orbit-one" aria-hidden="true" />
                <div className="orbit orbit-two" aria-hidden="true" />
                <div className="hero-glow" aria-hidden="true" />

                <div className="scene">
                  <Suspense fallback={<HeroSceneFallback />}>
                    <HeroScene />
                  </Suspense>
                </div>

                <div className="hero-product-caption">
                  <span>01 — THE FOUNDATION</span>
                  <b>WHEY ISOLATE / 900G</b>
                </div>

                <div className="vertical-note" aria-hidden="true">
                  ENGINEERED FOR PERFORMANCE
                </div>
              </div>
            </div>
          </div>

          <div className="hero-bottom">
            <div className="hero-bottom-inner">
              <span>SCROLL TO EXPLORE</span>
              <span className="scroll-line" aria-hidden="true" />
              <span>EST. FOR THE DRIVEN</span>
            </div>
          </div>
        </section>

        <section className="ticker" aria-label="Brand ethos">
          <div className="ticker-track">
            {Array.from({ length: 4 }).map((_, i) => (
              <span key={i}>
                TRAIN WITH INTENT <i>✳</i> RECOVER WITH PURPOSE <i>✳</i> REPEAT WITH PRECISION <i>✳</i>
              </span>
            ))}
          </div>
        </section>

        <section className="shop section-pad" id="shop">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="eyebrow">THE PERFORMANCE STACK / 001</span>
                <h2>
                  TOOLS FOR
                  <br />
                  <em>YOUR EDGE.</em>
                </h2>
              </div>
              <p>Thoughtfully selected essentials. No noise, no shortcuts. Just what moves you forward.</p>
            </div>

            <div className="shop-toolbar">
              <div className="category-list" role="tablist" aria-label="Product categories">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === c}
                    className={selectedCategory === c ? 'category active' : 'category'}
                    onClick={() => setSelectedCategory(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <span className="result-count">
                {visibleProducts.length.toString().padStart(2, '0')} PRODUCTS <ChevronDown size={14} />
              </span>
            </div>

            {visibleProducts.length === 0 ? (
              <div className="empty-filter">
                <p>No products in this category yet. Check back soon or explore the full stack.</p>
                <button type="button" className="button-outline" onClick={() => setSelectedCategory('ALL')}>
                  VIEW ALL PRODUCTS <ArrowRight size={14} />
                </button>
              </div>
            ) : (
              <div className="product-grid">
                {visibleProducts.map((p) => (
                  <ProductCard key={p.id} p={p} onAdd={add} onOpen={setActive} />
                ))}
              </div>
            )}

            <div className="center-link">
              <a
                href="#shop"
                className="text-link"
                onClick={() => setSelectedCategory('ALL')}
              >
                DISCOVER THE FULL RANGE <ArrowRight size={15} />
              </a>
            </div>
          </div>
        </section>

        <section className="manifesto" id="philosophy">
          <div className="manifesto-image">
            <ResilientImage
              src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1500&q=85"
              alt="Dark premium gym interior"
              fallbackLabel="FORGE TRAINING LAB"
            />
            <div className="image-stamp">
              FOR THE
              <br />
              <b>DRIVEN.</b>
            </div>
          </div>

          <div className="manifesto-copy">
            <span className="eyebrow">THE FORGE STANDARD / 002</span>
            <h2>
              YOUR WORK.
              <br />
              YOUR <em>WEAPON.</em>
            </h2>
            <p>
              Progress isn&apos;t accidental. It&apos;s built through consistency, intelligent training and
              nutrition that earns its place in your routine.
            </p>
            <div className="standard-list">
              <div>
                <span>01</span>
                <b>TRANSPARENT FORMULAS</b>
                <small>Know what goes into every scoop.</small>
              </div>
              <div>
                <span>02</span>
                <b>NO-NONSENSE PERFORMANCE</b>
                <small>Purpose-led products. Nothing extra.</small>
              </div>
              <div>
                <span>03</span>
                <b>BUILT AROUND YOU</b>
                <small>Support for every stage of the journey.</small>
              </div>
            </div>
            <a href="#services" className="button-outline">
              MEET YOUR NEXT LEVEL <ArrowUpRight size={15} />
            </a>
          </div>
        </section>

        <section className="services section-pad" id="services">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="eyebrow">MORE THAN A PRODUCT / 003</span>
                <h2>
                  MAKE THE
                  <br />
                  <em>WORK COUNT.</em>
                </h2>
              </div>
              <p>Expert guidance to turn effort into a repeatable system. Find the support that fits your goals.</p>
            </div>

            <div className="service-grid">
              <article className="service-card service-one">
                <ResilientImage
                  src="https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=1100&q=85"
                  alt="Strength training"
                  fallbackLabel="PERSONAL TRAINING"
                />
                <div className="service-overlay">
                  <span>01 / PERSONAL TRAINING</span>
                  <h3>
                    TRAIN WITH
                    <br />
                    INTENTION.
                  </h3>
                  <a href="mailto:hello@forge.example?subject=Personal%20training%20enquiry">
                    EXPLORE COACHING <ArrowUpRight size={14} />
                  </a>
                </div>
              </article>

              <article className="service-card service-two">
                <ResilientImage
                  src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1100&q=85"
                  alt="Fitness coaching"
                  fallbackLabel="PERFORMANCE COACHING"
                />
                <div className="service-overlay">
                  <span>02 / PERFORMANCE COACHING</span>
                  <h3>
                    YOUR PLAN.
                    <br />
                    YOUR PACE.
                  </h3>
                  <a href="mailto:hello@forge.example?subject=Coaching%20enquiry">
                    FIND YOUR PROGRAM <ArrowUpRight size={14} />
                  </a>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="quote-band" id="journal">
          <div className="container">
            <span className="eyebrow">A DIFFERENT KIND OF DISCIPLINE</span>
            <p>
              “THE NEXT LEVEL ISN&apos;T FOUND.
              <br />
              <em>IT&apos;S BUILT.</em>”
            </p>
            <span className="quote-line">FORGE / FIELD NOTES 001</span>
          </div>
        </section>

        <section className="newsletter">
          <div className="container newsletter-inner">
            <div>
              <span className="eyebrow">THE FORGE BRIEFING</span>
              <h2>
                STAY IN
                <br />
                <em>THE WORK.</em>
              </h2>
            </div>

            <form onSubmit={handleNewsletterSubmit}>
              <label htmlFor="email">PERFORMANCE NOTES. PRODUCT DROPS. NO SPAM.</label>
              <div className="email-field">
                <input
                  id="email"
                  type="email"
                  placeholder="YOUR EMAIL ADDRESS"
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (newsletterSubscribed) setNewsletterSubscribed(false);
                  }}
                  required
                />
                <button type="submit" aria-label="Subscribe">
                  <ArrowUpRight size={18} />
                </button>
              </div>
              {newsletterSubscribed ? (
                <small className="form-status">
                  <Check size={12} /> Subscribed (demo mode) — connect your email provider to activate live delivery.
                </small>
              ) : (
                <small>By subscribing, you agree to receive updates from FORGE.</small>
              )}
            </form>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <a className="brand" href="#top">
            <span className="brand-mark">
              <Dumbbell size={18} />
            </span>
            <span className="brand-text">
              FORGE<span className="brand-dot">.</span>
              <small>PERFORMANCE NUTRITION</small>
            </span>
          </a>

          <span className="footer-copy">BUILT FOR THE NEXT REP. © 2025 FORGE.</span>

          <div className="footer-links">
            <a href="#shop">SHOP</a>
            <a href="#services">COACHING</a>
            <a href="mailto:hello@forge.example">CONTACT</a>
            <a href="#top" aria-label="FORGE Instagram">
              <Instagram size={16} />
            </a>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {cartOpen && (
          <>
            <motion.div
              className="scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
            />
            <motion.aside
              className="cart-drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Shopping bag"
            >
              <div className="drawer-head">
                <div>
                  <span className="eyebrow">YOUR SELECTION</span>
                  <h3>THE BAG ({count})</h3>
                </div>
                <button type="button" onClick={() => setCartOpen(false)} aria-label="Close bag">
                  <X size={20} />
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="empty-cart">
                  <ShoppingBag size={35} />
                  <h3>NOTHING IN THE BAG. YET.</h3>
                  <p>Your next session starts with the right essentials.</p>
                  <button type="button" className="button-primary" onClick={() => setCartOpen(false)}>
                    EXPLORE THE STACK
                  </button>
                </div>
              ) : (
                <>
                  <div className="cart-items">
                    {cart.map((p, i) => (
                      <div className="cart-item" key={`${p.id}-${i}`}>
                        <ResilientImage src={p.image} alt={p.name} fallbackLabel={p.name} />
                        <div>
                          <b>{p.name}</b>
                          <span>{p.type}</span>
                          <strong>₹{p.price.toLocaleString('en-IN')}</strong>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCart((v) => v.filter((_, j) => j !== i))}
                          aria-label={`Remove ${p.name}`}
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="cart-total">
                    <div>
                      <span>SUBTOTAL</span>
                      <b>₹{total.toLocaleString('en-IN')}</b>
                    </div>
                    <small>Shipping and taxes calculated at checkout.</small>
                    <button
                      type="button"
                      className="button-primary full"
                      onClick={() => setCheckoutNotice(true)}
                    >
                      CONTINUE TO CHECKOUT <ArrowRight size={16} />
                    </button>
                    {checkoutNotice && (
                      <p className="demo-notice">
                        Checkout is a UI demo. Connect a secure Cashfree backend before accepting payments.
                      </p>
                    )}
                  </div>
                </>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {active && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
          >
            <motion.div
              className="product-modal"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label={active.name}
              onClick={(e) => e.stopPropagation()}
            >
              <button type="button" className="modal-close" onClick={() => setActive(null)} aria-label="Close modal">
                <X size={18} />
              </button>

              <div className="product-modal-media">
                <span className="product-tag">{active.tag}</span>
                <ResilientImage src={active.image} alt={active.name} fallbackLabel={active.name} />
              </div>

              <div className="product-modal-details">
                <span className="eyebrow">{active.type}</span>
                <h2>{active.name}</h2>
                <p className="modal-desc">{active.desc}</p>

                <div className="modal-price-row">
                  <b className="modal-price">₹{active.price.toLocaleString('en-IN')}</b>
                  {active.old && <del className="modal-old-price">₹{active.old.toLocaleString('en-IN')}</del>}
                </div>

                <div className="modal-section">
                  <span className="modal-label">AVAILABLE VARIANTS</span>
                  <div className="variant-list" role="radiogroup" aria-label="Select variant">
                    {getVariants(active).map((variant) => (
                      <button
                        key={variant}
                        type="button"
                        role="radio"
                        aria-checked={selectedVariant === variant}
                        className={selectedVariant === variant ? 'variant-chip active' : 'variant-chip'}
                        onClick={() => setSelectedVariant(variant)}
                      >
                        {variant}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="modal-actions-row">
                  <div className="qty-selector" aria-label="Quantity">
                    <button
                      type="button"
                      onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      disabled={modalQty <= 1}
                    >
                      <Minus size={14} />
                    </button>
                    <span>{modalQty}</span>
                    <button
                      type="button"
                      onClick={() => setModalQty((q) => Math.min(10, q + 1))}
                      aria-label="Increase quantity"
                      disabled={modalQty >= 10}
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="button-primary modal-add-btn"
                    onClick={() => {
                      for (let i = 0; i < modalQty; i++) {
                        add(active);
                      }
                      setActive(null);
                      setCartOpen(true);
                    }}
                  >
                    ADD TO BAG · ₹{(active.price * modalQty).toLocaleString('en-IN')} <Plus size={16} />
                  </button>
                </div>

                <div className="modal-info-list">
                  {getProductInfo(active).map((item) => (
                    <div key={item.label} className="modal-info-row">
                      <span>{item.label}</span>
                      <small>{item.value}</small>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {adminOpen && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAdminOpen(false)}
          >
            <motion.div
              className="admin-modal"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label="Add product"
              onClick={(e) => e.stopPropagation()}
            >
              <button type="button" className="modal-close" onClick={() => setAdminOpen(false)} aria-label="Close modal">
                <X size={18} />
              </button>
              <span className="eyebrow">DEMO PRODUCT MANAGER</span>
              <h2>
                ADD TO THE
                <br />
                <em>ARSENAL.</em>
              </h2>
              <p>
                Preview an image upload in this starter. Production uploads should be connected to Firebase Storage
                with admin-only access.
              </p>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,.glb,.gltf"
                onChange={(e) => upload(e.target.files?.[0])}
              />
              <button type="button" className="button-primary full" onClick={() => fileRef.current?.click()}>
                CHOOSE PRODUCT FILE <ArrowUpRight size={16} />
              </button>
              <small>
                Image preview is local to this browser session. GLB/GLTF upload needs the 3D model admin workflow
                wired to storage.
              </small>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
