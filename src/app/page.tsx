import MovieCard from "@/components/MovieCard/MovieCard";
import styles from "@/components/MovieCard/MovieCard.module.css";
type Movie = {
  id: number;
  title: string;
  overview: string;
  release_date: string;
  poster_path: string | null;
  vote_average: number;
  genre_ids: number[];
};
type Genre = {
  id: number;
  name: string;
};

type GenreListResponse = {
  genres: Genre[];
};
type MovieSearchResponse = {
  results: Movie[];
};

export default async function Home() {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    throw new Error("Нет ключа");
  }
  const genreurl = new URL("https://api.themoviedb.org/3/genre/movie/list");
  genreurl.searchParams.set("api_key", apiKey);
  const url = new URL("https://api.themoviedb.org/3/search/movie");
  url.searchParams.set("query", "return");
  url.searchParams.set("api_key", apiKey);

  const genreResponse = await fetch(genreurl);
  if (!genreResponse.ok) {
    throw new Error(`Failed to fetch genres: ${genreResponse.status}`);
  }
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch movies: ${response.status}`);
  }

  const data: MovieSearchResponse = await response.json();
  const genredata: GenreListResponse = await genreResponse.json();

  const genrenamesandfilms = data.results.map((film) => {
    const filmgenre = film.genre_ids.map(
      (id) => genredata.genres.find((genre) => genre.id === id)?.name,
    );
    return { ...film, filmgenre };
  });
  const filmwithposters = genrenamesandfilms.map((film) => {
    const posterURL = film.poster_path
      ? `https://image.tmdb.org/t/p/w500${film.poster_path}`
      : "";
    return { ...film, posterURL };
  });
  return (
    <main>
      <h2>Все фильмы</h2>
      <p>
        Фильмы, которые я, скорее всего, не посмотрю. Их примерно{" "}
        {data.results.length}
      </p>
      <section className={styles.movieList}>
        {filmwithposters.map((film) => (
          <MovieCard key={film.id} film={film} />
        ))}
      </section>
    </main>
  );
}
