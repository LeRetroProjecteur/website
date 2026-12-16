"use client";

import { capitalize, sortBy, uniqBy } from "lodash-es";
import { DateTime } from "luxon";
import { Fragment, use, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { SuspenseWithLoading } from "@/components/icons/loading";
import { TwoColumnPage } from "@/components/layout/page";
import { TextBox } from "@/components/layout/text-boxes";
import { getSortedTheaters } from "@/components/seances/seances";
import { transformZipcode } from "@/components/theaters/theaters";
import { BodyCopy } from "@/components/typography/typography";
import GetHTML from "@/components/util/get-html";
import IFrame from "@/components/util/iframe";
import { MovieWithScreeningsSeveralDays } from "@/lib/types";
import {
  checkNotNull,
  floatHourToString,
  formatLundi,
  formatLundi1Janvier,
  formatYYYYMMDD,
  getNextMovieWeek,
} from "@/lib/utils";

type Inputs = Record<string, string>;

export function DaysMovies({
  week,
  dayValues,
  moviesById,
}: {
  week: DateTime[];
  dayValues: string[];
  moviesById: { [key: string]: MovieWithScreeningsSeveralDays };
}) {
  const entries = week
    .map((day, i) => {
      if (dayValues[i] == null || dayValues[i] === "") return null;
      const movie = checkNotNull(moviesById[dayValues[i]]);
      const showtimesTheaters = sortBy(
        uniqBy(movie.showtimes_by_day[formatYYYYMMDD(day)], "name"),
        "name",
      );
      return { day, movie, showtimesTheaters };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry != null);

  return (
    <>
      {entries.map((entry, i) => (
        <Fragment key={entry.day.toISO()}>
          <div style={{ fontWeight: 700, textDecoration: "underline" }}>
            {capitalize(formatLundi1Janvier(entry.day))}
          </div>
          <div style={{ fontWeight: 700 }}>
            <i style={{ textTransform: "uppercase" }}>{entry.movie.title}</i>,{" "}
            {entry.movie.directors} ({entry.movie.year})
          </div>
          {getSortedTheaters(entry.showtimesTheaters).map((theater) => {
            const screenings = Object.values(theater.seances);
            return (
              <div key={theater.name}>
                {theater.name} ({transformZipcode(theater.zipcode)})&nbsp;:{" "}
                {screenings.map((screening, j) => (
                  <span key={screening.time}>
                    {floatHourToString(screening.time)}
                    {screening.notes && (
                      <>
                        {" "}
                        <i>({screening.notes})</i>
                      </>
                    )}
                    {j < screenings.length - 1 && " • "}
                  </span>
                ))}
              </div>
            );
          })}
          {i < entries.length - 1 && <div>&bull;</div>}
        </Fragment>
      ))}
    </>
  );
}

export function SemaineCinema({
  movies: moviesPromise,
}: {
  movies: Promise<MovieWithScreeningsSeveralDays[]>;
}) {
  const movies = use(moviesPromise);
  const { register, watch } = useForm<Inputs>();

  const [html, setHtml] = useState("");

  const week = useMemo(() => getNextMovieWeek(), []);

  const days = useMemo(() => week.map((day) => formatLundi(day)), [week]);

  const dayValues = watch(days);

  const moviesByDay = useMemo(
    () =>
      week.map((date) => {
        const dateString = formatYYYYMMDD(date);
        return movies.filter(
          ({ showtimes_by_day }) => dateString in showtimes_by_day,
        );
      }),
    [week, movies],
  );

  const moviesById = useMemo(
    () => Object.fromEntries(movies.map((movie) => [movie.id, movie])),
    [movies],
  );

  return (
    <TwoColumnPage
      left={
        <>
          {days.map((day, i) => (
            <div key={day} className="flex flex-col pb-10px">
              <BodyCopy>{capitalize(day)}</BodyCopy>
              <select className="w-full min-w-0" {...register(day)}>
                <option value="">-----</option>
                {sortBy(moviesByDay[i], (movie) => movie.title).map((movie) => (
                  <option value={movie.id} key={movie.id}>
                    {movie.title}, {movie.directors} ({movie.year})
                  </option>
                ))}
              </select>
            </div>
          ))}
        </>
      }
      right={
        <div className="flex grow">
          <IFrame html={html}></IFrame>
        </div>
      }
    >
      <div className="py-20px">
        <TextBox
          className="bg-retro-pale-green"
          onClick={() => {
            navigator.clipboard.writeText(html);
          }}
        >
          Copier le code HTML pour le MailChimp
        </TextBox>
      </div>
      <GetHTML onChange={setHtml}>
        <div style={{ textAlign: "center", color: "#4d4d4d", lineHeight: 1.5 }}>
          <DaysMovies
            week={week}
            dayValues={dayValues}
            moviesById={moviesById}
          />
        </div>
      </GetHTML>
    </TwoColumnPage>
  );
}

export default function GenerateurSemaine({
  movies,
}: {
  movies: Promise<MovieWithScreeningsSeveralDays[]>;
}) {
  return (
    <SuspenseWithLoading>
      <SemaineCinema movies={movies} />
    </SuspenseWithLoading>
  );
}
