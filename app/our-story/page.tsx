
"use client";

import { useState } from "react";
import Link from "next/link";

export default function OurStoryPage() {
  const [lang, setLang] = useState<"ta" | "en">("ta");
  const ta = lang === "ta";

  const sections = ta
    ? [
        {
          title: "எங்கள் தொடக்கம்",
          body: "சுமார் நான்கு ஆண்டுகளுக்கு முன்பு, இயற்கையான தலைமுடிப் பராமரிப்பைத் தேடிய எங்கள் குடும்பத்தின் முயற்சியில் இந்தப் பயணம் தொடங்கியது. பாரம்பரிய மூலிகைகளைப் பற்றி அறிந்து, அவை கிடைக்கும் இடங்களைத் தேடி, பல ஊர்களுக்குப் பயணம் செய்தோம்.",
        },
        {
          title: "ஒவ்வொரு மூலிகைக்குப் பின்னாலும் ஒரு உழைப்பு",
          body: "மூலிகைகள் கிடைக்கும் இடங்களைப் பற்றி விசாரிப்பது, இருசக்கர வாகனத்தில் பயணம் செய்வது, வயல்வெளிகளிலும் இயற்கைச் சூழல்களிலும் அவற்றைத் தேடிச் சேகரிப்பது என நிறைய நேரத்தையும் உழைப்பையும் செலவிட்டோம். சேகரித்த மூலிகைகளை வீட்டிற்கு எடுத்துவந்து, தனித்தனியாகப் பிரித்து, சுத்தம் செய்து எண்ணெய் தயாரிப்புக்குப் பயன்படுத்தினோம்.",
        },
        {
          title: "34-க்கும் மேற்பட்ட மூலிகைகளின் பாரம்பரியம்",
          body: "நாட்டுச்செக்கு எண்ணெயுடன் குறைந்தது 34 வகையான மூலிகைகளைச் சேர்த்து எண்ணெய் தயாரிக்கத் தொடங்கினோம். கிடைக்கும் மூலிகைகளைப் பொறுத்து சில தயாரிப்புகளில் 37 முதல் 40 வகைகள் வரை பயன்படுத்தியுள்ளோம். உலர்ந்த மூலிகைகளையும் பசுமையான மூலிகைகளையும் பயன்படுத்திப் பார்த்தபோது மணம், நிறம் மற்றும் எங்கள் பயன்பாட்டு அனுபவத்தில் வேறுபாடுகளைக் கவனித்தோம். அதனால் புதிதாகச் சேகரித்த மூலிகைகளைச் சுத்தம் செய்து விரைவாகப் பயன்படுத்தும் முறைக்கு முன்னுரிமை கொடுத்தோம்.",
        },
        {
          title: "குடும்பத்திலிருந்து மக்களிடம்",
          body: "முதலில் எங்கள் குடும்பத்தில் தயாரித்த எண்ணெயைப் பயன்படுத்தினோம். எங்கள் அனுபவம் திருப்திகரமாக இருந்ததால் உறவினர்களுக்கும் பின்னர் நண்பர்களுக்கும் பகிர்ந்தோம். அவர்களிடமிருந்து கிடைத்த ஊக்கமான கருத்துகள் எங்களை அக்கம் பக்கத்திலுள்ள மக்களுக்கும் தயாரிப்பை அறிமுகப்படுத்தத் தூண்டின. இப்படித்தான் எங்கள் விற்பனைப் பயணம் தொடங்கியது.",
        },
        {
          title: "எண்ணெயிலிருந்து முழுமையான மூலிகைப் பராமரிப்பு",
          body: "தலைமுடிப் பராமரிப்பில் எண்ணெயுடன் பயன்படுத்தும் சுத்தப்படுத்தும் பொருட்களும் முக்கியம் என்று கருதி, மூலிகைச் சீயக்காய் தயாரிப்பை ஆராய்ந்து உருவாக்கினோம். தொடர்ந்து உடல் பராமரிப்பிற்கான மூலிகைச் சோப்புகள் மற்றும் பிற பாரம்பரியப் பராமரிப்புப் பொருட்களையும் அறிமுகப்படுத்தினோம். புதிய தயாரிப்புகளை முதலில் எங்கள் குடும்பத்தில் பயன்படுத்திப் பார்த்த பின்னரே விற்பனைக்கு அறிமுகப்படுத்துவதை வழக்கமாகக் கொண்டுள்ளோம்.",
        },
        {
          title: "QIUIKS HERBALS — எங்கள் அடுத்த பயணம்",
          body: "இறைவனின் அருளாலும் மக்களின் ஆதரவாலும் எங்கள் முயற்சி QIUIKS HERBALS என்ற பதிவு செய்யப்பட்ட பிராண்டாக வளர்ந்துள்ளது. சிவகங்கையிலிருந்து சமூக ஊடகங்கள், இணையதளம், WhatsApp ஆர்டர்கள் மற்றும் கூரியர் சேவை வழியாக மேலும் பல குடும்பங்களைச் சென்றடைய விரும்புகிறோம். பாரம்பரிய அறிவையும் கவனமான தயாரிப்பையும் நம்பிக்கையுடன் பகிர்வதே எங்கள் நோக்கம்.",
        },
      ]
    : [
        {
          title: "Where Our Journey Began",
          body: "Around four years ago, our family's search for natural hair care inspired a journey into traditional herbs. We learned about different plants and travelled to several places to find and collect them.",
        },
        {
          title: "The Effort Behind Every Herb",
          body: "We spent time speaking with knowledgeable people, travelling by motorcycle and searching fields and natural surroundings for herbs. After bringing them home, we carefully sorted and cleaned them for oil preparation.",
        },
        {
          title: "A Tradition of 34+ Herbs",
          body: "We began preparing our oil with traditional cold-pressed oil and at least 34 herbs. Depending on availability, some batches have included 37 to 40 varieties. We experimented with dried and freshly collected herbs, noticing differences in aroma, colour and our personal experience. We came to prefer carefully cleaned, freshly collected herbs prepared soon after gathering.",
        },
        {
          title: "From Our Family to Yours",
          body: "We first used the oil within our own family. Encouraged by our experience, we shared it with relatives and later friends. Their positive feedback inspired us to introduce our preparation to people in nearby communities. That was the beginning of our sales journey.",
        },
        {
          title: "Growing Beyond Hair Oil",
          body: "Believing that cleansing products are also an important part of a hair-care routine, we developed our own herbal shikakai preparation. Over time, we expanded into herbal soaps and other traditional personal-care products. Our practice is to try new preparations within our family before introducing them for sale.",
        },
        {
          title: "The QIUIKS HERBALS Journey Continues",
          body: "With God's grace and the support of our customers, our effort has grown into the registered brand QIUIKS HERBALS. Based in Sivagangai, Tamil Nadu, we aim to reach more families through social media, our website, WhatsApp orders and courier delivery. Our mission is to share traditional knowledge and thoughtfully prepared herbal personal-care products.",
        },
      ];

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f7f4ec",
        color: "#173c2d",
      }}
    >
      <header
        style={{
          background: "#102c22",
          color: "#f7f4ec",
          padding: "18px 6%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <Link
          href="/"
          style={{
            color: "#c7a76b",
            textDecoration: "none",
            fontWeight: 800,
            letterSpacing: 1,
          }}
        >
          QIUIKS HERBALS
        </Link>

        <button
          type="button"
          onClick={() => setLang(ta ? "en" : "ta")}
          style={{
            background: "transparent",
            color: "white",
            border: "1px solid #c7a76b",
            borderRadius: 8,
            padding: "9px 15px",
            cursor: "pointer",
          }}
        >
          {ta ? "English" : "தமிழ்"}
        </button>
      </header>

      <article
        style={{
          maxWidth: 880,
          margin: "0 auto",
          padding: "48px 22px 80px",
          lineHeight: 1.9,
        }}
      >
        <p
          style={{
            color: "#987638",
            fontWeight: 700,
            letterSpacing: 2,
            textAlign: "center",
          }}
        >
          OUR STORY
        </p>

        <h1
          style={{
            textAlign: "center",
            fontSize: "clamp(28px, 5vw, 44px)",
            lineHeight: 1.4,
            marginBottom: 18,
          }}
        >
          {ta
            ? "ஒரு குடும்பத்தின் அனுபவம்... இன்று ஒரு மூலிகை பிராண்ட்!"
            : "A Family's Experience. A Herbal Brand's Beginning."}
        </h1>

        <p style={{ textAlign: "center", marginBottom: 42 }}>
          {ta
            ? "நாம் பெற்ற இன்பம் பெறுக இவ்வையகம்!"
            : "Sharing the goodness we discovered."}
        </p>

        {sections.map((section) => (
          <section key={section.title} style={{ marginBottom: 38 }}>
            <h2
              style={{
                fontSize: "clamp(20px, 3vw, 25px)",
                marginBottom: 12,
              }}
            >
              {section.title}
            </h2>
            <p style={{ fontSize: 17, margin: 0 }}>{section.body}</p>
          </section>
        ))}

        <div
          style={{
            background: "#173c2d",
            color: "#f7f4ec",
            borderRadius: 16,
            padding: "30px 22px",
            textAlign: "center",
            marginTop: 45,
          }}
        >
          <h2 style={{ color: "#c7a76b", marginTop: 0 }}>
            {ta ? "எங்கள் வாக்குறுதி" : "Our Commitment"}
          </h2>
          <p>
            {ta
              ? "எங்கள் குடும்பத்தின் அக்கறையிலிருந்து உங்கள் குடும்பத்தின் பராமரிப்பிற்கு."
              : "From our family's care to your family's everyday routine."}
          </p>
          <strong>QIUIKS HERBALS</strong>
          <p>Rooted in Nature. Crafted with Care.</p>
        </div>

        <p style={{ textAlign: "center", marginTop: 34 }}>
          <Link
            href="/"
            style={{
              color: "#173c2d",
              fontWeight: 700,
              textDecoration: "underline",
            }}
          >
            {ta ? "← முகப்புப் பக்கத்திற்குச் செல்ல" : "← Back to Home"}
          </Link>
        </p>
      </article>
    </main>
  );
}
