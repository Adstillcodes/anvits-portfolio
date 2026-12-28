import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, animate, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { DELIVERY, FREE_AT, TAX, aisles, byId, dishes, products } from './data.js';

const cash = (n) => `$${n.toFixed(2)}`;
const art = (a) => `/p/${a}.webp`;
const tint = (aisle) => aisles.find((a) => a.id === aisle).tint;
const spring = { type: 'spring', stiffness: 320, damping: 28 };
const bouncy = { type: 'spring', stiffness: 260, damping: 14 };
const Press = (p) => <motion.button whileTap={{ scale: 0.95 }} transition={spring} {...p} />;

function Money({ value }) {
  const ref = useRef(null), prev = useRef(value), calm = useReducedMotion();
  useEffect(() => {
    if (calm) { ref.current.textContent = cash(value); return; }
    const c = animate(prev.current, value, { duration: 0.45, ease: 'easeOut', onUpdate: (v) => { if (ref.current) ref.current.textContent = cash(v); } });
    prev.current = value;
    return () => c.stop();
  }, [value, calm]);
  return <span ref={ref}>{cash(prev.current)}</span>;
}

function Qty({ n, onAdd, onLess, name }) {
  return (
    <motion.div className="qty" layout transition={spring} style={{ borderRadius: 32 }}>
      <AnimatePresence initial={false}>
        {n > 0 && (
          <motion.div key="less" initial={{ width: 0, opacity: 0 }} animate={{ width: 'auto', opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={spring} style={{ display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
            <button onClick={onLess} aria-label={`One fewer ${name}`}>−</button>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={n} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.16 }}>{n}</motion.span>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
      <button onClick={onAdd} aria-label={`Add ${name}`}>+</button>
    </motion.div>
  );
}

/* Food falls in around a basket. Tap one and it jumps in, and into your cart. */
const drops = [
  ['mango', 9, 16, -14], ['tomato', 40, 4, 8], ['chai', 71, 15, 10], ['chilli', 1, 45, -20],
  ['coconut', 78, 45, 12], ['naan', 25, 24, 6], ['ginger', 56, 26, -10],
];
function Hero({ add }) {
  const calm = useReducedMotion();
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 16 }), sy = useSpring(my, { stiffness: 60, damping: 16 });
  const { scrollY } = useScroll();
  const sunY = useTransform(scrollY, [0, 700], [0, 90]);
  const [inside, setInside] = useState([]);
  const [thud, setThud] = useState(0);
  const jump = (id) => {
    if (inside.includes(id)) return;
    setInside((s) => [...s, id]);
    setTimeout(() => { setThud((n) => n + 1); add(id, null); }, calm ? 0 : 520);
    setTimeout(() => setInside((s) => s.filter((x) => x !== id)), 2600);
  };
  return (
    <section className="hero" onPointerMove={(e) => { if (e.pointerType === 'mouse') { mx.set((e.clientX / innerWidth - 0.5) * 2); my.set((e.clientY / innerHeight - 0.5) * 2); } }}>
      <div className="wrap">
        <div>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}>Dinner starts at AB’s</motion.h1>
          <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.12 }}>South Asian groceries, fresh produce and a hot counter, brought to your door. Free delivery over {cash(FREE_AT).replace('.00', '')}.</motion.p>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>
            <motion.a className="btn" href="#shop" whileTap={{ scale: 0.95 }} style={{ textDecoration: 'none' }}>Start shopping</motion.a>
          </motion.div>
        </div>
        <div className="stage">
          <motion.div className="sun" style={{ y: sunY }} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 90, damping: 16 }} />
          <motion.img key={`b${thud}`} className="basket" src={art('basket')} alt="" initial={thud ? { scaleY: 0.86, scaleX: 1.08 } : { y: 60, opacity: 0 }} animate={{ scaleY: 1, scaleX: 1, y: 0, opacity: 1 }} transition={bouncy} style={{ originY: 1 }} />
          {drops.map(([id, x, y, r], i) => <Drop key={id} id={id} x={x} y={y} r={r} i={i} sx={sx} sy={sy} gone={inside.includes(id)} onPick={() => jump(id)} calm={calm} />)}
          <motion.div className="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}><span>Tap something to drop it in the basket</span></motion.div>
        </div>
      </div>
    </section>
  );
}
function Drop({ id, x, y, r, i, sx, sy, gone, onPick, calm }) {
  const depth = 8 + (i % 3) * 9;
  const px = useTransform(sx, (v) => v * depth), py = useTransform(sy, (v) => v * depth);
  return (
    <motion.div style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: '21%', x: px, y: py, zIndex: gone ? 1 : 3 }}>
      <motion.button className="drop" style={{ position: 'relative', width: '100%', display: 'block' }} onClick={onPick} aria-label={`Add ${byId[id].name} to basket`}
        initial={{ y: -520, rotate: r * 4, opacity: 0 }}
        animate={gone
          ? { left: [null, `${(50 - x - 10.5) / 0.21}%`], y: [0, -60, 260], scale: [1, 1.1, 0.35], opacity: [1, 1, 0], rotate: r * 6 }
          : { left: 0, y: 0, rotate: r, scale: 1, opacity: 1 }}
        transition={gone ? { duration: calm ? 0 : 0.6, times: [0, 0.35, 1], ease: 'easeIn' } : { type: 'spring', stiffness: 150, damping: 13, delay: 0.15 + i * 0.09 }}
        whileHover={{ scale: 1.12, rotate: 0 }}>
        <motion.img src={art(byId[id].art)} alt="" animate={calm ? {} : { y: [0, -9, 0] }} transition={{ duration: 3.4 + i * 0.4, repeat: Infinity, ease: 'easeInOut' }} draggable="false" />
      </motion.button>
    </motion.div>
  );
}

function Card({ item, n, add, less, open }) {
  const pic = useRef(null);
  return (
    <motion.li className="card" layout initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }} transition={spring}>
      <motion.button className="pic" onClick={open} aria-label={`Look at ${item.name}`} style={{ background: tint(item.aisle) }} initial="rest" whileHover="up" whileTap={{ scale: 0.98 }}>
        <motion.img ref={pic} layoutId={`art-${item.id}`} src={art(item.art)} alt="" loading="lazy" variants={{ rest: { y: 0, rotate: 0 }, up: { y: -10, rotate: -5 } }} transition={bouncy} />
        {item.tag && <span className="tag">{item.tag}</span>}
      </motion.button>
      <h3>{item.name}</h3>
      <div className="row">
        <div className="cost">{cash(item.price)}{item.was && <s>{cash(item.was)}</s>}<small>{item.unit}</small></div>
        <Qty n={n} name={item.name} onAdd={() => add(item.id, pic.current)} onLess={() => less(item.id)} />
      </div>
    </motion.li>
  );
}

const X = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2 2 14" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>;
const Tick = ({ delay = 0 }) => <svg viewBox="0 0 24 24" aria-hidden="true"><motion.path d="M4 12.5l5.5 5.5L20 6.5" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay }} /></svg>;

function Layer({ close, label, children, className, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const back = document.activeElement;
    ref.current?.focus({ preventScroll: true });
    document.body.style.overflow = 'hidden';
    const key = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        const f = [...ref.current.querySelectorAll('button:not(:disabled),a,input,select')];
        if (!f.length) return;
        if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === ref.current)) { e.preventDefault(); f.at(-1).focus(); }
        else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
      }
    };
    addEventListener('keydown', key);
    return () => { removeEventListener('keydown', key); document.body.style.overflow = ''; back?.focus?.({ preventScroll: true }); };
  }, []);
  return (
    <>
      <motion.div className="shade" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label} className={className} style={{ outline: 'none' }} {...rest}>{children}</motion.div>
    </>
  );
}

function Look({ item, n, add, less, close }) {
  const pic = useRef(null);
  return (
    <Layer className="modal" label={item.name} close={close} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} transition={spring}>
      <button className="x" onClick={close} aria-label="Close"><X /></button>
      <div className="look">
        <div className="pic" style={{ background: tint(item.aisle) }}><motion.img ref={pic} layoutId={`art-${item.id}`} src={art(item.art)} alt="" transition={spring} /></div>
        <div className="info">
          <h2>{item.name}</h2>
          <p>{item.note}</p>
          <div className="cost" style={{ fontSize: '1.7rem' }}>{cash(item.price)}{item.was && <s>{cash(item.was)}</s>}<small>{item.unit}</small></div>
          <div style={{ display: 'flex', gap: '.8rem', alignItems: 'center' }}>
            <Press className="btn dark" onClick={() => add(item.id, pic.current)}>Add to cart</Press>
            {n > 0 && <Qty n={n} name={item.name} onAdd={() => add(item.id, pic.current)} onLess={() => less(item.id)} />}
          </div>
        </div>
      </div>
    </Layer>
  );
}

function Cart({ lines, totals, add, less, close, checkout }) {
  const left = FREE_AT - totals.goods;
  return (
    <Layer className="drawer" label="Your cart" close={close} initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 300, damping: 34 }}>
      <div className="top"><h2>Your cart</h2><button className="x" onClick={close} aria-label="Close cart"><X /></button></div>
      {lines.length > 0 && (
        <div className="free">
          {left > 0 ? <span>Add {cash(left)} more for free delivery</span> : <b>You’ve got free delivery</b>}
          <div className="meter"><motion.i initial={false} animate={{ scaleX: Math.min(1, totals.goods / FREE_AT) }} transition={spring} /></div>
        </div>
      )}
      <ul className="lines">
        <AnimatePresence initial={false}>
          {lines.map(({ item, n }) => (
            <motion.li key={item.id} className="line" layout initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60 }} transition={spring}>
              <div className="th" style={{ background: tint(item.aisle) }}><img src={art(item.art)} alt="" /></div>
              <div><b>{item.name}</b><span className="soft">{cash(item.price * n)}</span></div>
              <Qty n={n} name={item.name} onAdd={() => add(item.id, null)} onLess={() => less(item.id)} />
            </motion.li>
          ))}
        </AnimatePresence>
        {!lines.length && <li className="none"><motion.img src={art('shopping_cart')} alt="" width="130" style={{ margin: '0 auto 1rem' }} initial={{ x: -120, rotate: -8, opacity: 0 }} animate={{ x: 0, rotate: 0, opacity: 1 }} transition={bouncy} /><p>Your cart is empty.</p><p style={{ marginTop: '1rem' }}><Press className="btn" onClick={close}>Find something good</Press></p></li>}
      </ul>
      {lines.length > 0 && (
        <div className="sum">
          <div><span>Groceries</span><Money value={totals.goods} /></div>
          <div><span>Delivery</span>{totals.delivery ? <Money value={totals.delivery} /> : <span>Free</span>}</div>
          <div><span>Tax</span><Money value={totals.tax} /></div>
          <div className="tot"><span>Total</span><Money value={totals.all} /></div>
          <Press className="btn dark full" onClick={checkout}>Go to checkout</Press>
        </div>
      )}
    </Layer>
  );
}

const slots = [['Today', '6 to 8pm'], ['Tomorrow', '10am to noon'], ['Tomorrow', '5 to 7pm']];
const stages = [['Order received', 'We’ve sent it to the shop floor.'], ['Being packed', 'Cold things go in last.'], ['On its way', 'The driver has left the store.'], ['At your door', 'Enjoy dinner.']];
function Checkout({ totals, count, close, done }) {
  const [slot, setSlot] = useState(0), [placed, setPlaced] = useState(false), [at, setAt] = useState(0);
  const paid = useRef(totals.all);
  useEffect(() => {
    if (!placed) return;
    const t = setInterval(() => setAt((n) => Math.min(3, n + 1)), 1500);
    return () => clearInterval(t);
  }, [placed]);
  return (
    <Layer className="modal" label="Checkout" close={close} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} transition={spring} >
      <button className="x" onClick={close} aria-label="Close" style={{ background: 'var(--mint)' }}><X /></button>
      <div className="pay">
        <AnimatePresence mode="wait" initial={false}>
          {!placed ? (
            <motion.div key="slot" exit={{ opacity: 0, x: -30 }}>
              <h2>When should we come?</h2>
              <p className="soft">This is a sample checkout. It never asks for your details, and nothing is charged.</p>
              <div className="slots">{slots.map(([d, t], i) => <Press key={i} aria-pressed={slot === i} onClick={() => setSlot(i)}>{d}<small>{t}</small></Press>)}</div>
              <Press className="btn dark full" onClick={() => { paid.current = totals.all; setPlaced(true); done(); }}>Place sample order, {cash(totals.all)}</Press>
            </motion.div>
          ) : (
            <motion.div key="track" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
              <h2>{at < 3 ? 'Thanks, we’re on it' : 'Delivered'}</h2>
              <p className="soft">Sample order, {cash(paid.current)}. Arriving {slots[slot][0].toLowerCase()}, {slots[slot][1]}. We’ve sped things up so you can watch.</p>
              <ol className="track">{stages.map(([a, b], i) => (
                <li key={a}>
                  <motion.span className="dot" animate={{ backgroundColor: i <= at ? '#2E7D4F' : '#E4EEE6', scale: i === at ? [0.7, 1.12, 1] : 1 }} transition={{ duration: 0.35 }} style={{ color: '#fff' }}>{i <= at && <Tick delay={0.1} />}</motion.span>
                  <motion.div animate={{ opacity: i <= at ? 1 : 0.55 }}><b>{a}</b><div className="soft">{b}</div></motion.div>
                </li>))}</ol>
              <Press className="btn full" onClick={close}>Keep looking around</Press>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layer>
  );
}

function Cook({ addMany }) {
  const [pick, setPick] = useState(0);
  const d = dishes[pick], items = d.needs.map((id) => byId[id]);
  return (
    <section className="cook">
      <div className="wrap">
        <div>
          <h2>Pick a dinner. We’ll pack the bag.</h2>
          <div className="dishes" role="group" aria-label="Dinners">
            {dishes.map((x, i) => (
              <button key={x.id} aria-pressed={pick === i} onClick={() => setPick(i)}>
                {pick === i && <motion.span className="pick" layoutId="dish" transition={spring} />}
                <span>{x.name}</span><small>{x.time}</small>
              </button>
            ))}
          </div>
        </div>
        <div className="kit">
          <AnimatePresence mode="wait" initial={false}>
            <motion.ul key={d.id} initial="off" animate="on" exit="out" variants={{ on: { transition: { staggerChildren: 0.05 } }, out: { opacity: 0, transition: { duration: 0.12 } } }}>
              {items.map((x) => <motion.li key={x.id} variants={{ off: { opacity: 0, y: 26, scale: 0.8 }, on: { opacity: 1, y: 0, scale: 1, transition: bouncy } }}><div style={{ background: tint(x.aisle) }}><img src={art(x.art)} alt="" loading="lazy" /></div>{x.name}</motion.li>)}
            </motion.ul>
          </AnimatePresence>
          <div className="foot">
            <div><b><Money value={items.reduce((s, x) => s + x.price, 0)} /></b><div className="soft">{d.feeds}, with plenty left in the cupboard</div></div>
            <Press className="btn dark" onClick={() => addMany(d.needs, d.name)}>Add all {items.length} to cart</Press>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [cart, setCart] = useState({});
  const [aisle, setAisle] = useState('all'), [q, setQ] = useState(''), [sort, setSort] = useState('pick');
  const [panel, setPanel] = useState(null), [look, setLook] = useState(null), [flies, setFlies] = useState([]), [toast, setToast] = useState(null);
  const cartRef = useRef(null), calm = useReducedMotion(), fid = useRef(0);

  const say = (t) => { const k = ++fid.current; setToast({ t, k }); setTimeout(() => setToast((x) => (x?.k === k ? null : x)), 2200); };
  const add = (id, from) => {
    setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
    if (!from || calm) return;
    const a = from.getBoundingClientRect(), b = cartRef.current.getBoundingClientRect(), k = ++fid.current;
    setFlies((f) => [...f, { k, art: byId[id].art, w: a.width, x: a.left, y: a.top, tx: b.right - 34 - a.width / 2, ty: b.top + 22 - a.width / 2 }]);
  };
  const less = (id) => setCart((c) => { const n = { ...c, [id]: c[id] - 1 }; if (n[id] < 1) delete n[id]; return n; });
  const addMany = (ids, name) => { setCart((c) => { const n = { ...c }; ids.forEach((i) => { n[i] = (n[i] || 0) + 1; }); return n; }); say(`Everything for ${name} is in your cart`); };

  const lines = Object.entries(cart).map(([id, n]) => ({ item: byId[id], n }));
  const count = lines.reduce((s, l) => s + l.n, 0);
  const goods = lines.reduce((s, l) => s + l.n * l.item.price, 0);
  const delivery = !goods || goods >= FREE_AT ? 0 : DELIVERY;
  const tax = (lines.reduce((s, l) => s + (['snacks', 'eatery'].includes(l.item.aisle) ? l.n * l.item.price : 0), 0) + delivery) * TAX;
  const totals = { goods, delivery, tax, all: goods + delivery + tax };

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    let l = products.filter((x) => (aisle === 'all' || x.aisle === aisle) && (!t || `${x.name} ${x.note} ${aisles.find((a) => a.id === x.aisle).name}`.toLowerCase().includes(t)));
    if (sort === 'low') l = [...l].sort((a, b) => a.price - b.price);
    if (sort === 'high') l = [...l].sort((a, b) => b.price - a.price);
    if (sort === 'deal') l = [...l].sort((a, b) => !!b.was - !!a.was);
    return l;
  }, [aisle, q, sort]);

  return (
    <LayoutGroup>
      <div className="sample"><div className="wrap"><span><b>This is a sample version.</b> The client’s live store is private, so every product, price and order here is made up.</span><a href="https://anvitsfreelance.tech/freelance#abs">Built by Anvit Deshpande</a></div></div>
      <header>
        <div className="wrap">
          <a className="logo" href="#top">AB’s<br />Supermarket</a>
          <form className="find" role="search" onSubmit={(e) => { e.preventDefault(); document.getElementById('shop').scrollIntoView(); }}>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for rice, chai, tomatoes" aria-label="Search the shop" />
          </form>
          <Press className="cartbtn" ref={cartRef} onClick={() => setPanel('cart')} aria-label={`Cart, ${count} items`}>Cart<motion.i key={count} initial={{ scale: count ? 1.4 : 1 }} animate={{ scale: 1 }} transition={bouncy}>{count}</motion.i></Press>
        </div>
      </header>
      <main id="top">
        <Hero add={add} />
        <div className="perks"><ul className="wrap"><li>Free delivery over $75</li><li>Picked and packed the same day</li><li>Hot counter open until 8pm</li></ul></div>
        <section className="shop" id="shop" style={{ scrollMarginTop: '5rem' }}>
          <div className="wrap">
            <h2>Walk the aisles</h2>
            <div className="aisles" role="group" aria-label="Aisles">
              {aisles.map((a) => (
                <motion.button key={a.id} className="aisle" style={{ background: a.tint }} aria-pressed={aisle === a.id} onClick={() => setAisle(a.id)} initial="rest" whileHover="up" whileTap={{ scale: 0.96 }}>
                  <span>{a.name}</span>
                  <motion.img src={art(a.art)} alt="" variants={{ rest: { y: 0, scale: 1 }, up: { y: -6, scale: 1.08 } }} transition={bouncy} />
                  {aisle === a.id && <motion.span className="ring" layoutId="ring" transition={spring} />}
                </motion.button>
              ))}
            </div>
            <div className="bar">
              <span className="soft" aria-live="polite">{shown.length} {shown.length === 1 ? 'item' : 'items'}{q && ` for “${q}”`}</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort"><option value="pick">Our order</option><option value="deal">On sale first</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option></select>
            </div>
            <ul className="grid"><AnimatePresence mode="popLayout" initial={false}>{shown.map((x) => <Card key={x.id} item={x} n={cart[x.id] || 0} add={add} less={less} open={() => setLook(x)} />)}</AnimatePresence></ul>
            {!shown.length && <div className="none"><p>Nothing matches that. Try “rice” or “mango”.</p><p style={{ marginTop: '1rem' }}><Press className="btn" onClick={() => { setQ(''); setAisle('all'); }}>Show everything</Press></p></div>}
          </div>
        </section>
        <Cook addMany={addMany} />
        <section className="about"><div className="wrap">
          <div><h2>Behind the counter</h2><p style={{ marginTop: '1.2rem', maxWidth: '34rem' }}>In the client’s real store, Shopify runs the cart, checkout and stock behind a custom storefront like this one. The owner adds products in a tool they already know, and the site updates itself.</p></div>
          <dl><dt>Store</dt><dd>100 Sample Street, London, Ontario</dd><dt>Weekdays</dt><dd>9am to 9pm</dd><dt>Sunday</dt><dd>10am to 7pm</dd><dt>Phone</dt><dd>(519) 555-0100</dd></dl>
        </div></section>
      </main>
      <footer><div className="wrap"><div>This is a sample version of a store I built. The deployed version belongs to the client and can’t be shown here, to protect their privacy. The address, phone number, products and prices are all made up, and no real orders are taken.</div><div><a href="https://anvitsfreelance.tech/freelance">More work by Anvit</a></div></div></footer>

      <AnimatePresence>{look && <Look key="look" item={look} n={cart[look.id] || 0} add={add} less={less} close={() => setLook(null)} />}</AnimatePresence>
      <AnimatePresence>
        {panel === 'cart' && <Cart key="cart" lines={lines} totals={totals} add={add} less={less} close={() => setPanel(null)} checkout={() => setPanel('pay')} />}
        {panel === 'pay' && <Checkout key="pay" totals={totals} count={count} close={() => setPanel(null)} done={() => setCart({})} />}
      </AnimatePresence>
      {flies.map((f) => <motion.img key={f.k} className="fly" src={art(f.art)} alt="" style={{ width: f.w }} initial={{ x: f.x, y: f.y, scale: 1 }} animate={{ x: f.tx, y: [f.y, Math.min(f.y, f.ty) - 40, f.ty], scale: 0.14, rotate: 160 }} transition={{ duration: 0.65, ease: [0.45, 0, 0.6, 1] }} onAnimationComplete={() => setFlies((x) => x.filter((y) => y.k !== f.k))} />)}
      <AnimatePresence>{toast && <motion.div key={toast.k} className="toast" role="status" initial={{ y: 60, x: '-50%', opacity: 0 }} animate={{ y: 0, x: '-50%', opacity: 1 }} exit={{ y: 40, x: '-50%', opacity: 0 }} transition={spring}>{toast.t}</motion.div>}</AnimatePresence>
    </LayoutGroup>
  );
}
