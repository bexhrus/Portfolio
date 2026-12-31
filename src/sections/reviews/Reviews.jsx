"use client";

import { useEffect, useState } from "react";
import { LuQuote, LuStar } from "react-icons/lu";
import { useLang } from "@/components/i18n/useLang";

const copy = {
  uz: { title: "Mijozlar fikri", label: "Sharhlar", score: (rating) => `${rating} / 5 yulduz` },
  en: { title: "What clients say", label: "Reviews", score: (rating) => `${rating} out of 5 stars` },
  ru: { title: "Что говорят клиенты", label: "Отзывы", score: (rating) => `${rating} из 5 звёзд` },
};

export default function Reviews() {
  const { lang } = useLang();
  const text = copy[lang];
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    let request;
    async function refresh() {
      request?.abort();
      request = new AbortController();
      try {
        const response = await fetch("/api/reviews", { signal: request.signal });
        if (!response.ok) return;
        const data = await response.json();
        if (Array.isArray(data.reviews)) {
          setReviews((current) => data.reviews.length || current.length ? data.reviews : current);
        }
      } catch {
        // A network interruption should not remove already displayed reviews.
      }
    }
    refresh();
    window.addEventListener("portfolio:reviews-changed", refresh);
    return () => {
      request?.abort();
      window.removeEventListener("portfolio:reviews-changed", refresh);
    };
  }, []);

  if (reviews.length === 0) return null;

  return (
    <section id="reviews" className="wrap section-space" aria-labelledby="reviews-title">
      <p className="eyebrow">{text.label}</p>
      <h2 id="reviews-title" className="section-heading">{text.title}</h2>
      <div className="review-grid">
        {reviews.map((review) => (
          <figure key={review.id} className="review-card surface">
            <LuQuote className="review-quote" aria-hidden="true" />
            <div className="review-stars" role="img" aria-label={text.score(review.rating)}>
              {Array.from({ length: 5 }, (_, index) => <LuStar key={index} aria-hidden="true" fill={index < review.rating ? "currentColor" : "none"} />)}
            </div>
            {review.comment && <blockquote>{review.comment}</blockquote>}
            <figcaption>
              <strong>{review.name}</strong>
              <time dateTime={review.created_at}>
                {new Intl.DateTimeFormat(lang, { dateStyle: "medium" }).format(new Date(review.created_at))}
              </time>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
