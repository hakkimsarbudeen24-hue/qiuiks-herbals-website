
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/Lib/supabase";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;

  if (!supabase) {
    return <main>Product information is temporarily unavailable.</main>;
  }

  const { data: product, error } = await supabase
    .from("products")
    .select("name, slug, description, price, size, image_url")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !product) {
    notFound();
  }

  const whatsappMessage = encodeURIComponent(
    `Hello QIUIKS HERBALS, I would like to know more about ${product.name} ${product.size ?? ""}.`
  );

  return (
    <main
      style={{
        maxWidth: 1000,
        margin: "auto",
        padding: "40px 20px",
      }}
    >
      <Link href="/">← QIUIKS HERBALS Home</Link>

      <section style={{ marginTop: 30 }}>
        {product.image_url && (
          <img
            src={product.image_url}
            alt={product.name}
            style={{
              width: "100%",
              maxWidth: 400,
              borderRadius: 12,
            }}
          />
        )}

        <h1>{product.name}</h1>

        {product.size && <p>Size: {product.size}</p>}

        <h2>₹{Number(product.price).toFixed(0)}</h2>

        <p>{product.description}</p>

        <a
          href={`https://wa.me/919080310452?text=${whatsappMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "inline-block",
            marginTop: 20,
            padding: "14px 22px",
            background: "#173c2d",
            color: "#ffffff",
            borderRadius: 8,
            textDecoration: "none",
          }}
        >
          Enquire on WhatsApp
        </a>
      </section>
    </main>
  );
}
