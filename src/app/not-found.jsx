import Link from "next/link";

export default function NotFound() {
  return (
    <section className="wrap standalone-page">
      <p className="eyebrow">404</p>
      <h1 className="section-heading">Sahifa topilmadi.</h1>
      <Link className="button" href="/">Bosh sahifa</Link>
    </section>
  );
}
