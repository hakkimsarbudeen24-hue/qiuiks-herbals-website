"use client";

import { useEffect, useMemo, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/Lib/supabase";

type Category = { id: string; name: string };
type Product = { id: string; category_id: string | null; name: string; slug?: string; description?: string | null; price: number; compare_price?: number | null; size?: string | null; image_url?: string | null; is_active: boolean; stock_quantity?: number | null };
type CartLine = { product: Product; quantity: number };

const WA_NUMBER = "919080310452";
const copy = {
  en: { nav: "Home", story: "Our story", products: "Our collection", contact: "Contact", tagline: "Herbal care, rooted in nature", hero: "A little tradition. A lot of care.", intro: "Discover thoughtfully prepared herbal care for your everyday routine.", shop: "Explore products", search: "Search products...", all: "All products", add: "Add to bag", bag: "Your bag", empty: "Your bag is empty.", subtotal: "Subtotal", courier: "Courier", total: "Estimated total", order: "Order on WhatsApp", about: "Made with care, inspired by traditional herbal practices.", unavailable: "Products will appear here soon. Please check back.", setup: "The shop is being connected. Please visit again shortly." },
  ta: { nav: "முகப்பு", story: "எங்கள் கதை", products: "எங்கள் தயாரிப்புகள்", contact: "தொடர்பு", tagline: "இயற்கையை அடிப்படையாகக் கொண்ட மூலிகைப் பராமரிப்பு", hero: "பாரம்பரியத்தின் நறுமணம். அக்கறையின் அழகு.", intro: "உங்கள் அன்றாட பராமரிப்பிற்காக கவனமாகத் தயாரிக்கப்படும் மூலிகைப் பொருட்கள்.", shop: "தயாரிப்புகளைப் பாருங்கள்", search: "பொருட்களைத் தேடுங்கள்...", all: "அனைத்தும்", add: "கூடையில் சேர்", bag: "உங்கள் கூடை", empty: "கூடையில் பொருட்கள் இல்லை.", subtotal: "பொருட்களின் தொகை", courier: "கூரியர்", total: "மொத்தம்", order: "WhatsApp-ல் ஆர்டர் செய்ய", about: "பாரம்பரிய மூலிகை முறைகளின் ஊக்கத்துடன் அக்கறையாகத் தயாரிக்கப்பட்டவை.", unavailable: "தயாரிப்புகள் விரைவில் இங்கே தோன்றும்.", setup: "கடை இணைக்கப்பட்டுக் கொண்டிருக்கிறது. சிறிது நேரம் கழித்து மீண்டும் பாருங்கள்." }
};

export default function HomePage() {
  const [lang, setLang] = useState<"en" | "ta">("ta");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [courierFee, setCourierFee] = useState(60);
  const [freeThreshold, setFreeThreshold] = useState(0);
  const [loading, setLoading] = useState(true);
  const t = copy[lang];

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!supabase) { setLoading(false); return; }
      const [p, c, s] = await Promise.all([
        supabase.from("products").select("*").eq("is_active", true).order("created_at", { ascending: false }),
        supabase.from("categories").select("id,name").order("name"),
        supabase.from("site_settings").select("courier_fee,free_courier_threshold").eq("id", 1).maybeSingle()
      ]);
      if (!alive) return;
      if (!p.error && p.data) setProducts(p.data as Product[]);
      if (!c.error && c.data) setCategories(c.data as Category[]);
      if (s.data) { setCourierFee(Number(s.data.courier_fee ?? 60)); setFreeThreshold(Number(s.data.free_courier_threshold ?? 0)); }
      setLoading(false);
    }
    load(); return () => { alive = false; };
  }, []);

  const shown = useMemo(() => products.filter(p => (category === "all" || p.category_id === category) && `${p.name} ${p.description ?? ""}`.toLowerCase().includes(search.toLowerCase())), [products, category, search]);
  const subtotal = cart.reduce((sum, line) => sum + Number(line.product.price) * line.quantity, 0);
  const shipping = freeThreshold > 0 && subtotal >= freeThreshold ? 0 : courierFee;


const add = (product: Product) => {
  if (submitting) return;

  const available = Math.min(
    Number(product.stock_quantity ?? 0), 100
  );

  const current = cart.find(
    x => x.product.id === product.id
  )?.quantity ?? 0;

  if (current >= available) {
    alert(lang === "ta"
      ? "போதுமான இருப்பு இல்லை அல்லது அதிகபட்ச அளவை அடைந்துவிட்டீர்கள்."
      : "Insufficient stock or maximum quantity reached.");
    return;
  }

  setReference("");
  setOrderError("");

  setCart(old => {
    const found = old.find(
      x => x.product.id === product.id
    );

    return found
      ? old.map(x =>
          x.product.id === product.id
            ? { ...x, quantity: Math.min(x.quantity + 1, available) }
            : x
        )
      : [...old, { product, quantity: 1 }];
  });
};

const changeQty = (id: string, amount: number) => {
  if (submitting) return;

  const line = cart.find(x => x.product.id === id);
  if (!line) return;

  const available = Math.min(
    Number(line.product.stock_quantity ?? 0), 100
  );

  if (amount > 0 && line.quantity + amount > available) {
    alert(lang === "ta"
      ? "போதுமான இருப்பு இல்லை அல்லது அதிகபட்ச அளவை அடைந்துவிட்டீர்கள்."
      : "Insufficient stock or maximum quantity reached.");
    return;
  }

  setReference("");
  setOrderError("");

  setCart(old =>
    old.map(x =>
      x.product.id === id
        ? { ...x, quantity: amount > 0
            ? Math.min(x.quantity + amount, available)
            : x.quantity + amount }
        : x
    ).filter(x => x.quantity > 0)
  );
};

 const [customer, setCustomer] = useState({
  name: "",
  phone: "",
  alternate: "",
  address: "",
  city: "",
  district: "",
  state: "Tamil Nadu",
  pin: "",
  notes: ""
});

const [reference, setReference] = useState("");
const [submitting, setSubmitting] = useState(false);
const [orderError, setOrderError] = useState("");
const fields = [
  ["name", "Full Name", "முழுப் பெயர்"],
  ["phone", "Mobile Number", "மொபைல் எண்"],
  ["alternate", "Alternate Mobile", "மாற்று மொபைல் எண்"],
  ["address", "Full Address", "முழு முகவரி"],
  ["city", "City / Village", "நகரம் / கிராமம்"],
  ["district", "District", "மாவட்டம்"],
  ["state", "State", "மாநிலம்"],
  ["pin", "PIN Code", "அஞ்சல் குறியீடு"],
  ["notes", "Additional Notes", "கூடுதல் குறிப்புகள்"]
] as const; 

const order = async (e?: React.FormEvent) => {
  e?.preventDefault();

  if (!cart.length || submitting) return;

  setSubmitting(true);
  setOrderError("");

  const id = reference || `QIU-${crypto.randomUUID().toUpperCase()}`;
  setReference(id);

  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        reference: id,
        customer,
        items: cart.map(x => ({
          product_id: x.product.id,
          quantity: x.quantity
        }))
      })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error("Order saving failed");
    }

    const lines = result.items.map(
      (x: {
        product_name: string;
        pack_size?: string;
        quantity: number;
        total_price: number;
      }) =>
        `${x.product_name}${x.pack_size ? ` (${x.pack_size})` : ""} x ${x.quantity} = ₹${x.total_price}`
    ).join("\n");

    const details = fields.map(
      ([key, en, ta]) =>
        `${lang === "ta" ? ta : en}: ${customer[key].trim() || "-"}`
    ).join("\n");

    const message = [
      lang === "ta"
        ? "வணக்கம் QIUIKS HERBALS, எனது ஆர்டரை உறுதிப்படுத்தவும்."
        : "Hello QIUIKS HERBALS, please confirm my order.",
      `Reference: ${result.reference}`,
      "",
      details,
      "",
      lines,
      "",
      `${t.subtotal}: ₹${result.subtotal}`,
      `${t.courier}: ₹${result.shipping}`,
      `${t.total}: ₹${result.total}`
    ].join("\n");

    window.location.assign(
      `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`
    );

  } catch {
    setOrderError(
      lang === "ta"
        ? "ஆர்டரைச் சேமிக்க முடியவில்லை. தயவுசெய்து எங்களை WhatsApp மூலம் தொடர்புகொள்ளவும்."
        : "Unable to save your order. Please contact us on WhatsApp."
    );
  } finally {
    setSubmitting(false);
  }
};


  return <main>
    <header className="topbar"><a className="brand" href="#home"><span className="brand-mark">Q</span><span>QIUIKS <small>HERBALS</small></span></a><nav><a href="#home">{t.nav}</a><a href="#story">{t.story}</a><a href="#products">{t.products}</a><a href="#contact">{t.contact}</a></nav><div className="header-actions"><button className="lang" onClick={() => setLang(lang === "ta" ? "en" : "ta")}>{lang === "ta" ? "EN" : "தமிழ்"}</button><a className="bag-link" href="#bag">{t.bag} ({cart.reduce((n, x) => n + x.quantity, 0)})</a></div></header>
    <section className="hero" id="home"><div className="hero-content"><p className="eyebrow">QIUIKS HERBALS · SIVAGANGAI</p><h1>{t.hero}</h1><p>{t.intro}</p><a className="gold-button" href="#products">{t.shop}</a></div><div className="hero-art"><div className="sun-disc"/><div className="leaf leaf-one"/><div className="leaf leaf-two"/><div className="hero-seal">NATURE<br/> & CARE</div></div></section>


<section className="story section" id="story">
  <p className="eyebrow">
    {lang === "ta" ? "எங்கள் பயணம்" : "OUR JOURNEY"}
  </p>

  <h2>
    {lang === "ta"
      ? "ஒரு குடும்பத்தின் அனுபவம்... இன்று ஒரு மூலிகை பிராண்ட்!"
      : "A Family's Experience. A Herbal Brand's Beginning."}
  </h2>

  <div
    style={{
      maxWidth: "760px",
      margin: "24px auto",
      textAlign: "center",
      lineHeight: 1.9,
    }}
  >
    <p>
      {lang === "ta"
        ? "சிவகங்கையில் ஒரு குடும்பத்தின் இயற்கை முடி பராமரிப்புத் தேடலில் தொடங்கிய எங்கள் பயணம், இன்று QIUIKS HERBALS என்ற மூலிகை தனிப்பட்ட பராமரிப்பு பிராண்டாக வளர்ந்துள்ளது. மூலிகைகளைத் தேடிச் சேகரித்த அனுபவம், பாரம்பரிய தயாரிப்பு முறைகள், வாடிக்கையாளர்களின் நம்பிக்கை ஆகியவை எங்கள் பயணத்தின் அடித்தளம்."
        : "What began as a family's search for traditional herbal hair care in Sivagangai has grown into QIUIKS HERBALS. Our journey is shaped by sourcing herbs, exploring traditional preparation methods, and caring for our customers."}
    </p>

    <a
      href="/our-story"
      style={{
        display: "inline-block",
        marginTop: "24px",
        padding: "13px 28px",
        background: "#173c2d",
        color: "#f7f4ec",
        borderRadius: "8px",
        textDecoration: "none",
        fontWeight: 700,
      }}
    >
      {lang === "ta"
        ? "எங்கள் முழுக் கதையைப் படிக்க →"
        : "Read Our Story →"}
    </a>
  </div>
</section>
       <section className="section products-section" id="products"><div className="section-heading"><div><p className="eyebrow">SHOP QIUIKS</p><h2>{t.products}</h2></div><input id="product-search" name="product-search" aria-label="Search products" value={search} onChange={e => setSearch(e.target.value)} placeholder={t.search}/></div><div className="filters"><button className={category === "all" ? "selected" : ""} onClick={() => setCategory("all")}>{t.all}</button>{categories.map(c => <button key={c.id} className={category === c.id ? "selected" : ""} onClick={() => setCategory(c.id)}>{c.name}</button>)}</div>


{!isSupabaseConfigured ? (
  <p className="notice">{t.setup}</p>
) : loading ? (
  <p className="notice">Loading...</p>
) : shown.length ? (
  <div className="product-grid">
    {shown.map((p) => (
      <article className="product-card" key={p.id}>
        <a
          className="product-image"
          href={`/products/${encodeURIComponent(p.slug)}`}
          aria-label={`View details of ${p.name}`}
        >
          {p.image_url ? (
            <img src={p.image_url} alt={p.name} />
          ) : (
            <div className="image-placeholder">
              <span>QIUIKS</span>
              <small>HERBALS</small>
            </div>
          )}
        </a>

        <div className="product-info">
          <h3>
            <a href={`/products/${encodeURIComponent(p.slug)}`}>
              {p.name}
            </a>
          </h3>

          {p.size && <p className="size">{p.size}</p>}

          <p className="description">{p.description}</p>

          <div className="product-bottom">
            <strong>₹{Number(p.price).toFixed(0)}</strong>

            <button onClick={() => add(p)}>
              {t.add} +
            </button>

            <a
              className="gold-button"
              href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
                `Hello QIUIKS HERBALS, I would like to know more about ${p.name} ${p.size ?? ""}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {lang === "ta"
                ? "WhatsApp விசாரணை"
                : "WhatsApp Enquiry"}
            </a>
          </div>
        </div>
      </article>
    ))}
  </div>
) : (
  <p className="notice">{t.unavailable}</p>
)}
    </section>
    <section className="section cart-section" id="bag"><div><p className="eyebrow">YOUR SELECTION</p><h2>{t.bag}</h2></div>{cart.length === 0 ? <p>{t.empty}</p> : <div className="cart-box">{cart.map(line => <div className="cart-line" key={line.product.id}><div><b>{line.product.name}</b><small>₹{line.product.price} each</small></div><div className="qty"><button onClick={() => changeQty(line.product.id, -1)} aria-label="Decrease quantity">−</button><span>{line.quantity}</span><button onClick={() => changeQty(line.product.id, 1)} aria-label="Increase quantity">+</button></div><b>₹{Number(line.product.price) * line.quantity}</b></div>)}<div className="totals"><p>{t.subtotal}<b>₹{subtotal}</b></p><p>{t.courier}<b>{shipping === 0 ? "Free" : `₹${shipping}`}</b></p><p className="grand-total">{t.total}<b>₹{subtotal + shipping}</b></p></div><form onSubmit={order} style={{display:"grid",gap:12,marginTop:20}}>
  <h3>{lang === "ta" ? "வாடிக்கையாளர் விவரங்கள்" : "Customer Checkout"}</h3>
  {fields.map(([key,en,ta]) => (
    <label key={key} htmlFor={`checkout-${key}`} style={{display:"grid",gap:5}}>
      {lang === "ta" ? ta : en}
      {key !== "alternate" && key !== "notes" ? " *" : ""}
      {key === "address" || key === "notes" ? (
        <textarea
          id={`checkout-${key}`}
          name={key}
         autoComplete={key === "address" ? "street-address" : "off"}
          rows={3}
          required={key === "address"}
          maxLength={500}
          value={customer[key]}
          disabled={submitting}
          onChange={e => {setCustomer(old => ({...old,[key]:e.target.value}));setReference("");}}
          style={{width:"100%",padding:10,boxSizing:"border-box"}}
        />
      ) : (
        <input
          id={`checkout-${key}`}
          name={key}
          autoComplete={
  key === "name" ? "name" :
  key === "phone" ? "tel-national" :
  key === "alternate" ? "section-alternate tel-national" :
  key === "city" ? "address-level2" :
  key === "district" ? "address-level3" :
  key === "state" ? "address-level1" :
  key === "pin" ? "postal-code" :
  "off"
}
          type={key === "phone" || key === "alternate" ? "tel" : "text"}
          inputMode={key === "pin" ? "numeric" : undefined}
          pattern={key === "phone" || key === "alternate" ? "[6-9][0-9]{9}" : key === "pin" ? "[1-9][0-9]{5}" : undefined}
          maxLength={key === "phone" || key === "alternate" ? 10 : key === "pin" ? 6 : 100}
          required={key !== "alternate"}
          value={customer[key]}
          disabled={submitting}
          onChange={e => {setCustomer(old => ({...old,[key]:e.target.value}));setReference("");}}
          style={{width:"100%",padding:10,boxSizing:"border-box"}}
        />
      )}
    </label>
  ))}

<small>
  {lang === "ta"
    ? "உங்கள் விவரங்கள் ஆர்டர் பதிவு, பணம் செலுத்துதல் மற்றும் டெலிவரி செயல்பாடுகளுக்காக எங்கள் தரவுத்தளத்தில் சேமிக்கப்பட்டு WhatsApp வழியாகப் பகிரப்படும்."
    : "Your details will be stored in our database and shared via WhatsApp for order processing, payment and delivery."}
</small>

  {orderError && (
  <p role="alert" style={{color:"#b91c1c",fontSize:14}}>
    {orderError}
  </p>
)}

<button
  type="submit"
  className="gold-button full"
  disabled={submitting}
  style={{
    opacity: submitting ? 0.6 : 1,
    cursor: submitting ? "wait" : "pointer"
  }}
>
  {submitting
    ? (lang === "ta"
      ? "ஆர்டர் சேமிக்கப்படுகிறது..."
      : "Saving your order...")
    : `${t.order} ↗`}
</button>
  {reference && <small style={{overflowWrap:"anywhere"}}>Reference: {reference}</small>}
</form><small className="fine-print">Payment and delivery details will be confirmed on WhatsApp before dispatch.</small></div>}</section>
    <footer id="contact"><div className="footer-brand">QIUIKS HERBALS</div><p>Sivagangai, Tamil Nadu, India</p><p>WhatsApp: +91 9080310452 · Instagram: @qiuiksherbals</p><a href="https://www.instagram.com/qiuiksherbals/" target="_blank" rel="noreferrer">Follow us on Instagram ↗</a><a className="admin-link" href="/admin">Admin</a><small>© {new Date().getFullYear()} QIUIKS HERBALS</small></footer>
  <a
  className="floating-whatsapp"
  href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lang === "ta" ? "வணக்கம் QIUIKS HERBALS, உங்கள் தயாரிப்புகள் பற்றி தெரிந்துகொள்ள விரும்புகிறேன்." : "Hello QIUIKS HERBALS, I would like to know more about your products.")}`}
  target="_blank"
  rel="noopener noreferrer"
  aria-label="Chat on WhatsApp"
>
  <span>
  <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.198.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12.05 21.785a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 1 1 8.37 4.632zM20.52 3.48A11.9 11.9 0 0 0 1.8 17.85L.1 24l6.3-1.65A11.9 11.9 0 0 0 24 11.95c0-3.19-1.24-6.19-3.48-8.47z"/>
  </svg>
</span>
  <span>WhatsApp</span>
</a></main>;
}
