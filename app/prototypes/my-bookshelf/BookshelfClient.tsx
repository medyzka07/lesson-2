"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./styles.module.css";

type Book = {
  id: string;
  title: string;
  author: string;
  genre: string | null;
  coverImage: string | null;
  rating: number | null;
  review: string | null;
  favorited: boolean;
};

function StarRating({ rating }: { rating: number }) {
  const clamped = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <div className={styles.stars} aria-label={`${clamped} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < clamped ? styles.starFilled : styles.starEmpty}>
          ★
        </span>
      ))}
    </div>
  );
}

function BookCard({ book }: { book: Book }) {
  return (
    <article className={styles.card}>
      <div className={styles.coverWrapper}>
        {book.coverImage ? (
          <Image
            src={book.coverImage}
            alt={`Cover of ${book.title}`}
            fill
            sizes="(max-width: 600px) 50vw, (max-width: 1024px) 25vw, 20vw"
            className={styles.cover}
            style={{ objectFit: "cover" }}
          />
        ) : (
          <div className={styles.coverPlaceholder} />
        )}
      </div>
      <div className={styles.cardBody}>
        <h2 className={styles.bookTitle}>{book.title}</h2>
        {book.author && <p className={styles.bookAuthor}>{book.author}</p>}
        {book.rating !== null && <StarRating rating={book.rating} />}
        {book.review && <p className={styles.bookReview}>{book.review}</p>}
      </div>
    </article>
  );
}

export default function BookshelfClient({ books }: { books: Book[] }) {
  const [activeGenre, setActiveGenre] = useState<string | null>(null);

  const favorites = books.filter((b) => b.favorited);
  const allOthers = books.filter((b) => !b.favorited);

  const genres = Array.from(
    new Set(allOthers.map((b) => b.genre).filter((g): g is string => g !== null))
  ).sort();

  const filtered = activeGenre
    ? allOthers.filter((b) => b.genre === activeGenre)
    : allOthers;

  return (
    <>
      {favorites.length > 0 && (
        <section className={styles.favoritesSection}>
          <h2 className={styles.sectionHeading}>
            <span className={styles.sectionHeadingIcon}>♥</span> Favorites
          </h2>
          <div className={styles.gallery}>
            {favorites.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </section>
      )}

      <section>
        {favorites.length > 0 && (
          <h2 className={styles.sectionHeading}>All books</h2>
        )}
        <div className={styles.filters}>
          <button
            className={activeGenre === null ? styles.filterActive : styles.filterBtn}
            onClick={() => setActiveGenre(null)}
          >
            All genres
          </button>
          {genres.map((genre) => (
            <button
              key={genre}
              className={activeGenre === genre ? styles.filterActive : styles.filterBtn}
              onClick={() => setActiveGenre(genre)}
            >
              {genre}
            </button>
          ))}
        </div>
        <div className={styles.gallery}>
          {filtered.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>
    </>
  );
}
