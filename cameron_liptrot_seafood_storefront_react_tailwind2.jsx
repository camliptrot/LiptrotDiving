import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";

// ---------- Inline SVG Silhouettes (simple black line, not filled) ----------
const LineIcon = ({ children }) => (
  <svg viewBox="0 0 100 100" className="w-10 h-10 stroke-black dark:stroke-white fill-none stroke-[2.5]">
    {children}
  </svg>
);

const GeoduckIcon = () => (
  <LineIcon>
    <path d="M10 60 C20 30, 55 30, 60 55 C65 80, 40 85, 20 75 Z" />
    <path d="M58 50 C80 40, 90 30, 92 18" />
  </LineIcon>
);

const SeaCucumberIcon = () => (
  <LineIcon>
    <path d="M10 50 C25 35, 75 35, 90 50 C75 65, 25 65, 10 50 Z" />
    <path d="M20 45 L25 40 M30 43 L35 38 M45 42 L48 37 M60 43 L63 38 M75 45 L80 40" />
  </LineIcon>
);

const UrchinIcon = () => (
  <LineIcon>
    <circle cx="50" cy="50" r="10" />
    {Array.from({ length: 16 }).map((_, i) => {
      const angle = (i * Math.PI * 2) / 16;
      const x1 = 50 + Math.cos(angle) * 12;
      const y1 = 50 + Math.sin(angle) * 12;
      const x2 = 50 + Math.cos(angle) * 38;
      const y2 = 50 + Math.sin(angle) * 38;
      return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
    })}
  </LineIcon>
);

const HorseClamIcon = () => (
  <LineIcon>
    <path d="M20 60 C20 35, 80 35, 80 60 C80 75, 20 75, 20 60 Z" />
    <path d="M18 58 C18 50, 35 42, 50 42 C65 42, 82 50, 82 58" />
  </LineIcon>
);

// ---------- Data ----------
const PRODUCTS = [
  {
    id: "cucumber",
    name: "Giant Red Sea Cucumber",
    icon: <SeaCucumberIcon />,
    description:
      "Wild-harvested on Vancouver Island. Cleaned and cooked. Mild flavor with a firm, bouncy texture—excellent for soups, braises, and stir-fries.",
    price: 24.0,
    unit: "/lb (ready product)",
    img: "",
    badges: ["Wild", "BC Harvest", "Premium"],
  },
  {
    id: "horseclam",
    name: "Pacific Horse Clam",
    icon: <HorseClamIcon />,
    description:
      "Large, sweet clams prized for sashimi and chowders. Sustainably harvested. Cleaned and ready to cook.",
    price: 18.0,
    unit: "/lb",
    img: "",
    badges: ["Sustainably Sourced", "Sweet & Tender"],
  },
  {
    id: "geoduck",
    name: "Geoduck (Panopea generosa)",
    icon: <GeoduckIcon />,
    description:
      "Iconic West Coast delicacy with crisp texture—perfect for sashimi, hot pots, and quick stir-fry.",
    price: 42.0,
    unit: "/lb",
    img: "",
    badges: ["Premium", "Live/Chilled"],
  },
  {
    id: "urchin",
    name: "Sea Urchin (Uni)",
    icon: <UrchinIcon />,
    description:
      "Fresh urchin roe (uni) with ocean-sweet creaminess. Fantastic on sushi or toast.",
    price: 28.0,
    unit: "/tray",
    img: "",
    badges: ["Day-Boat Fresh", "Limited"],
  },
];

// Helper currency
const formatPrice = (n) => new Intl.NumberFormat(undefined, { style: "currency", currency: "CAD" }).format(n);

// ---------- Small UI primitives ----------
const Badge = ({ children }) => (
  <span className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs tracking-wide">
    {children}
  </span>
);

const Button = ({ className = "", children, onClick, href, type = "button" }) => {
  const base = "inline-flex items-center justify-center rounded-2xl px-4 py-2 font-medium border shadow-sm hover:shadow transition active:scale-[0.98]";
  if (href) {
    return (
      <a className={`${base} ${className}`} href={href}>
        {children}
      </a>
    );
  }
  return (
    <button type={type} className={`${base} ${className}`} onClick={onClick}>
      {children}
    </button>
  );
};

const Input = (props) => (
  <input
    {...props}
    className={`w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 ring-offset-0 ${props.className || ""}`}
  />
);

// ---------- Cart ----------
function useCart() {
  const [items, setItems] = useState([]);
  const add = (product, qty = 1) => {
    setItems((prev) => {
      const i = prev.findIndex((p) => p.id === product.id);
      if (i >= 0) {
        const copy = [...prev];
        copy[i] = { ...copy[i], qty: copy[i].qty + qty };
        return copy;
      }
      return [...prev, { ...product, qty }];
    });
  };
  const remove = (id) => setItems((prev) => prev.filter((p) => p.id !== id));
  const update = (id, qty) =>
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, qty: Math.max(1, qty) } : p)));
  const total = useMemo(() => items.reduce((s, p) => s + p.price * p.qty, 0), [items]);
  return { items, add, remove, update, total };
}

// ---------- Main Site ----------
export default function App() {
  const cart = useCart();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const checkoutMailto = useMemo(() => {
    const subject = encodeURIComponent("Seafood order — Cameron Liptrot");
    const bodyLines = cart.items.map((p) => `${p.name} x ${p.qty} — ${formatPrice(p.price * p.qty)}`);
    bodyLines.push("\nRequested pickup/shipping date: ");
    bodyLines.push(`\nEstimated total: ${formatPrice(cart.total)} CAD`);
    const body = encodeURIComponent(bodyLines.join("\n"));
    return `mailto:cameron@example.com?subject=${subject}&body=${body}`; // TODO: replace email
  }, [cart.items, cart.total]);

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      {/* Meta/SEO (works when exported to a real app builder) */}
      <header className="sticky top-0 z-40 backdrop-blur bg-white/70 border-b">
        <nav className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GeoduckIcon />
            <span className="font-semibold">Cameron Liptrot — Seafood Diver & Wholesaler</span>
          </div>
          <div className="flex items-center gap-2">
            <Button className="hidden sm:inline-flex" href="#products">Products</Button>
            <Button className="hidden sm:inline-flex" href="#about">About</Button>
            <Button className="hidden sm:inline-flex" href="#contact">Contact</Button>
            <Button onClick={() => setDrawerOpen(true)}>Cart ({cart.items.length})</Button>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 py-16 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-4xl md:text-5xl font-extrabold tracking-tight"
            >
              Wild BC Seafood — Direct from Diver
            </motion.h1>
            <p className="mt-4 text-lg text-zinc-600">
              Premium Canadian sea cucumber, Pacific horse clam, geoduck, and sea urchin. Harvested with care on Vancouver Island and delivered fresh.
            </p>
            <div className="mt-6 flex gap-3">
              <Button href="#products" className="bg-zinc-900 text-white">Shop Products</Button>
              <Button href="#wholesale">Wholesale</Button>
            </div>
            <div className="mt-6 flex items-center gap-4 opacity-80">
              <SeaCucumberIcon />
              <HorseClamIcon />
              <GeoduckIcon />
              <UrchinIcon />
            </div>
          </div>
          <div className="md:justify-self-end">
            <div className="aspect-[4/3] w-full md:w-[520px] rounded-3xl border shadow-sm grid place-items-center">
              <p className="p-6 text-center text-zinc-500">
                Add hero photo later (boat, dive, or product spread). Upload in Shopify or your host.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Products */}
      <section id="products" className="border-t bg-zinc-50/60">
        <div className="max-w-6xl mx-auto px-4 py-14">
          <h2 className="text-3xl font-bold">Products</h2>
          <p className="text-zinc-600 mt-2">All pricing in CAD. Contact for live availability and larger orders.</p>

          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PRODUCTS.map((p) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="rounded-3xl border bg-white p-5 flex flex-col"
              >
                <div className="flex items-center justify-between">
                  <div className="text-zinc-700">{p.icon}</div>
                  <div className="flex gap-1 flex-wrap">
                    {p.badges.map((b) => (
                      <Badge key={b}>{b}</Badge>
                    ))}
                  </div>
                </div>
                <h3 className="mt-3 font-semibold text-lg">{p.name}</h3>
                <p className="mt-2 text-sm text-zinc-600 min-h-[64px]">{p.description}</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-2xl font-bold">{formatPrice(p.price)}</span>
                  <span className="text-sm text-zinc-600">{p.unit}</span>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button className="bg-zinc-900 text-white w-full" onClick={() => cart.add(p)}>
                    Add to Cart
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>

          <div id="wholesale" className="mt-12 rounded-3xl border bg-white p-6">
            <h3 className="text-xl font-semibold">Wholesale & Restaurants</h3>
            <p className="mt-2 text-zinc-600">
              Volume pricing and regular deliveries available for restaurants and retailers across BC. Provide your specs (cut, prep, pack size) and we’ll quote.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Badge>CFIA-Compliant Handling</Badge>
              <Badge>Traceable Lots</Badge>
              <Badge>Temperature-Controlled</Badge>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="border-t">
        <div className="max-w-6xl mx-auto px-4 py-14 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-3xl font-bold">About Cameron</h2>
            <p className="mt-3 text-zinc-600">
              Diver-harvester and wholesaler based on Vancouver Island. Focused on sustainable, small‑batch harvests with exceptional quality control—washed, sorted, and packed the day they’re landed.
            </p>
            <ul className="mt-4 space-y-2 text-zinc-700 list-disc list-inside">
              <li>Licensed & insured operations</li>
              <li>Direct supply to chefs and retailers</li>
              <li>Custom prep and packing available</li>
            </ul>
          </div>
          <div className="rounded-3xl border shadow-sm aspect-[4/3] grid place-items-center">
            <p className="p-6 text-center text-zinc-500">Drop an about/boat/diving photo here.</p>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="border-t bg-zinc-50/60">
        <div className="max-w-6xl mx-auto px-4 py-14">
          <h2 className="text-3xl font-bold">Contact</h2>
          <p className="mt-2 text-zinc-600">For orders, quotes, or availability—call or text <a href="tel:12508024451" className="underline font-medium">250‑802‑4451</a>.</p>

          <div className="mt-6 grid md:grid-cols-2 gap-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                window.location.href = checkoutMailto;
              }}
              className="rounded-3xl border bg-white p-6 space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Name" required />
                <Input placeholder="Email" type="email" required />
              </div>
              <Input placeholder="Phone" type="tel" />
              <Input placeholder="Pickup/Delivery location" />
              <textarea className="w-full rounded-xl border px-3 py-2 h-28" placeholder="Tell me what you need (cuts, quantities, dates)"></textarea>
              <div className="flex gap-3">
                <Button type="submit" className="bg-zinc-900 text-white">Send Order Request</Button>
                <Button href="tel:12508024451">Call Now</Button>
              </div>
            </form>

            <div className="rounded-3xl border bg-white p-6">
              <h3 className="font-semibold">Business Details</h3>
              <div className="mt-3 text-zinc-700">
                <p>Cameron Liptrot</p>
                <p>Seafood Diver & Wholesaler</p>
                <p>Phone: <a href="tel:12508024451" className="underline">250‑802‑4451</a></p>
                <p>Region: Vancouver Island, BC</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="max-w-6xl mx-auto px-4 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 opacity-80">
            <SeaCucumberIcon />
            <HorseClamIcon />
            <GeoduckIcon />
            <UrchinIcon />
          </div>
          <p className="text-sm text-zinc-600">© {new Date().getFullYear()} Cameron Liptrot. All rights reserved.</p>
          <a className="text-sm underline" href="#">Privacy</a>
        </div>
      </footer>

      {/* Cart Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl p-6 flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">Your Cart</h3>
              <button onClick={() => setDrawerOpen(false)} className="text-zinc-500">Close</button>
            </div>
            <div className="mt-4 space-y-4 flex-1 overflow-auto">
              {cart.items.length === 0 && (
                <p className="text-zinc-500">Cart is empty. Add some products!</p>
              )}
              {cart.items.map((p) => (
                <div key={p.id} className="rounded-2xl border p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-sm text-zinc-600">{formatPrice(p.price)} {p.unit}</p>
                    </div>
                    <button className="text-sm underline" onClick={() => cart.remove(p.id)}>Remove</button>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-sm">Qty</span>
                    <input
                      type="number"
                      min={1}
                      value={p.qty}
                      onChange={(e) => cart.update(p.id, parseInt(e.target.value || "1", 10))}
                      className="w-20 rounded-lg border px-2 py-1"
                    />
                    <div className="ml-auto font-semibold">{formatPrice(p.price * p.qty)}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t pt-4">
              <div className="flex items-center justify-between">
                <span className="text-zinc-600">Subtotal</span>
                <span className="text-lg font-bold">{formatPrice(cart.total)}</span>
              </div>
              <p className="text-xs text-zinc-500 mt-1">Taxes, shipping, and live weight adjustments (if any) calculated at fulfillment.</p>
              <div className="mt-4 flex gap-2">
                <Button className="bg-zinc-900 text-white w-full" href={checkoutMailto}>
                  Request Invoice
                </Button>
                <Button className="w-full" href="#contact">Add Details</Button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
