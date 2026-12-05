import Link from "next/link";

type PageKind = "services" | "how" | "about" | "request";

const pageContent = {
  services: {
    kicker: "THE KALO CATALOGUE",
    title: <>Services built around <span>your next move.</span></>,
    intro: "Find practical support from verified experts across career, creative, document, business, and teaching services.",
    cards: [
      ["Career & documents", "CV writing, cover letters, job applications, typing, and document support.", "01"],
      ["Creative services", "Brand identity, graphic design, posters, social content, and visual direction.", "02"],
      ["Business support", "Business profiles, presentations, online setup, and practical growth support.", "03"],
      ["Teaching & skills", "Learn useful skills directly from experts at a clear, agreed price.", "04"],
    ],
    cta: "TAZAMA WATOA HUDUMA",
    ctaHref: "/experts",
  },
  how: {
    kicker: "THE KALO PROCESS",
    title: <>From idea to <span>done.</span></>,
    intro: "A clear path from choosing an expert to receiving the service you need.",
    cards: [
      ["Choose an offer", "Browse experts and open a profile to compare services, teaching offers, and exact prices.", "01"],
      ["Send your request", "Select the offer that fits your need and share the details the expert needs to begin.", "02"],
      ["Work with confidence", "KALO keeps the process clear while you and the expert move the work forward.", "03"],
      ["Grow your skills", "You can also choose a teaching offer and learn directly from a listed expert.", "04"],
    ],
    cta: "Find an expert",
    ctaHref: "/experts",
  },
  about: {
    kicker: "WHY KALO EXISTS",
    title: <>Useful people. <span>Useful work.</span></>,
    intro: "KALO ONLINE EXPERTS connects customers with capable people who can deliver practical services and teach useful skills across Tanzania.",
    cards: [
      ["Tanzania focused", "A local-first platform built around the needs, prices, and working realities of Tanzania.", "TZ"],
      ["Clear pricing", "Experts publish specific prices so customers can understand the offer before they request it.", "₮"],
      ["Human expertise", "Behind every listing is a person with skills, experience, and a service they can stand behind.", "◎"],
      ["Built to grow", "We are building toward secure accounts, payments, assignments, reviews, and better business reporting.", "↗"],
    ],
    cta: "Meet the experts",
    ctaHref: "/experts",
  },
  request: {
    kicker: "START A REQUEST",
    title: <>Tell us what <span>you need.</span></>,
    intro: "Choose an expert or service, then send the details that will help the work begin clearly.",
    cards: [
      ["Already know the service?", "Go to the expert directory, compare offers, and open the profile that matches your need.", "01"],
      ["Need guidance?", "Message KALO admin and we will help you understand the right service or next step.", "02"],
      ["Want to learn?", "Choose a teaching service and build a practical skill with the right expert.", "03"],
    ],
    cta: "Open expert directory",
    ctaHref: "/experts",
  },
} as const;

export default function MarketingPage({ kind }: { kind: PageKind }) {
  const content = pageContent[kind];
  return <main className="marketing-page"><header className="marketing-header"><Link className="auth-brand" href="/"><span className="brand-mark">K</span><span>KALO <b>EXPERTS</b></span></Link><nav><Link href="/services">Services</Link><Link href="/how-it-works">How it works</Link><Link href="/about">About us</Link></nav><Link className="marketing-join" href="/expert-login?mode=signin">INGIA MTOA HUDUMA</Link></header><section className="marketing-hero"><div className="marketing-orb marketing-orb-one" /><div className="marketing-orb marketing-orb-two" /><div className="marketing-hero-copy"><span className="marketing-kicker">{content.kicker}</span><h1>{content.title}</h1><p>{content.intro}</p><div className="marketing-actions"><Link className="marketing-yellow-btn" href={content.ctaHref}>{content.cta} ↗</Link><Link className="marketing-quiet-btn" href="/">Back to homepage</Link></div></div><div className="marketing-visual"><div className="visual-ring" /><div className="visual-core"><span>K</span><small>ONLINE<br />EXPERTS</small></div><div className="visual-label label-top">TZS · CLEAR PRICES</div><div className="visual-label label-bottom">PEOPLE · SKILLS · SERVICES</div></div></section><section className="marketing-cards"><div className="marketing-card-grid">{content.cards.map(([title, text, number]) => <article className="marketing-card" key={title}><span>{number}</span><h2>{title}</h2><p>{text}</p><i>↗</i></article>)}</div></section><footer className="marketing-footer"><span>© {new Date().getFullYear()} KALO ONLINE EXPERTS</span><div><Link href="/experts">TAZAMA WATOA HUDUMA</Link><Link href="/expert-login?mode=signin">INGIA MTOA HUDUMA</Link></div></footer></main>;
}
