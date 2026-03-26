import { Client } from "@notionhq/client";
import styles from "./styles.module.css";
import BookshelfClient from "./BookshelfClient";

const notion = new Client({
  auth: process.env.NOTION_API_KEY,
  notionVersion: "2025-09-03",
});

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

async function getBooks(): Promise<Book[]> {
  const DATABASE_ID = process.env.NOTION_DATABASE_ID;

  if (!DATABASE_ID) {
    throw new Error("NOTION_DATABASE_ID environment variable is not set.");
  }

  const dbResponse = (await notion.request({
    method: "get",
    path: `databases/${DATABASE_ID}`,
  })) as { data_sources: { id: string; name: string }[] };

  const dataSourceId = dbResponse.data_sources[0]?.id;

  if (!dataSourceId) {
    throw new Error("No data source found for this database.");
  }

  const response = await notion.dataSources.query({
    data_source_id: dataSourceId,
  });

  return response.results
    .filter((item) => item.object === "page")
    .map((page) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const props = (page as any).properties;

      const coverFiles: { type: string; file?: { url: string }; external?: { url: string } }[] =
        props["Cover Image"]?.files ?? [];

      const coverImage =
        coverFiles[0]?.type === "file"
          ? coverFiles[0].file?.url ?? null
          : coverFiles[0]?.type === "external"
          ? coverFiles[0].external?.url ?? null
          : null;

      return {
        id: page.id,
        title: props["Title"]?.title?.[0]?.plain_text ?? "Untitled",
        author: props["Author"]?.rich_text?.[0]?.plain_text ?? "",
        genre: props["Genre"]?.select?.name ?? null,
        coverImage,
        rating: props["Rating"]?.number ?? null,
        review: props["Review"]?.rich_text?.[0]?.plain_text ?? null,
        favorited: props["Favoreted?"]?.checkbox ?? false,
      };
    });
}

export default async function MyBookshelf() {
  let books: Book[] = [];
  let error: string | null = null;

  try {
    books = await getBooks();
  } catch (err) {
    error = err instanceof Error ? err.message : "Failed to load books.";
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.heading}>My bookshelf</h1>
          {books.length > 0 && (
            <p className={styles.bookCount}>{books.length} books</p>
          )}
        </header>

        {error ? (
          <div className={styles.errorState}>
            <p className={styles.errorTitle}>Could not load books</p>
            <p className={styles.errorMessage}>{error}</p>
            <p className={styles.errorHint}>
              Make sure <code>NOTION_API_KEY</code> and <code>NOTION_DATABASE_ID</code> are set
              in your <code>.env.local</code> file and the database is shared with your integration.
            </p>
          </div>
        ) : books.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No books found. Add some to your Notion database!</p>
          </div>
        ) : (
          <BookshelfClient books={books} />
        )}
      </div>
    </main>
  );
}
