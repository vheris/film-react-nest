import { FilmDto, ScheduleDto } from '../films/dto/films.dto';
import { Film } from '../films/entities/film.entity';

export const FILMS_REPOSITORY = Symbol('FilmsRepository');

export interface FilmsRepository {
  findAll(): Promise<FilmDto[]>;
  findFilmById(id: string): Promise<Film | null>;
  findScheduleByFilmId(id: string): Promise<ScheduleDto[] | null>;
  takeSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<boolean>;
}
