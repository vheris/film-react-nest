import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FilmDto, ScheduleDto } from '../films/dto/films.dto';
import { Film } from '../films/entities/film.entity';
import { Schedule } from '../films/entities/schedule.entity';
import { FilmsRepository, SessionSeats } from './films.repository';

@Injectable()
export class AppRepository implements FilmsRepository {
  constructor(
    @InjectRepository(Film) private readonly films: Repository<Film>,
    @InjectRepository(Schedule)
    private readonly schedules: Repository<Schedule>,
  ) {}

  async findAll(): Promise<FilmDto[]> {
    return this.films.find();
  }

  async findFilmById(id: string): Promise<Film | null> {
    if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) {
      return null;
    }

    return this.films.findOne({
      where: { id },
      relations: { schedule: true },
      order: { schedule: { daytime: 'ASC', id: 'ASC' } },
    });
  }

  async findScheduleByFilmId(id: string): Promise<ScheduleDto[] | null> {
    const film = await this.findFilmById(id);
    return (
      film?.schedule.map(
        ({ id, daytime, hall, rows, seats, price, taken }) => ({
          id,
          daytime,
          hall: String(hall),
          rows,
          seats,
          price,
          taken,
        }),
      ) ?? null
    );
  }

  async takeSeats(groups: Iterable<SessionSeats>): Promise<boolean> {
    // Блокируем сеансы в одном порядке, даже если билеты выбраны в разном.
    const ordered = [...groups].sort((a, b) =>
      a.sessionId.localeCompare(b.sessionId),
    );

    return this.schedules.manager.transaction(async (manager) => {
      const schedules = manager.getRepository(Schedule);
      const updated: Schedule[] = [];

      for (const { filmId, sessionId, seats } of ordered) {
        const session = await schedules.findOne({
          where: { id: sessionId, film: { id: filmId } },
          lock: { mode: 'pessimistic_write', tables: ['schedules'] },
        });

        if (!session || seats.some((seat) => session.taken.includes(seat))) {
          return false;
        }

        session.taken.push(...seats);
        updated.push(session);
      }

      await schedules.save(updated);
      return true;
    });
  }
}
