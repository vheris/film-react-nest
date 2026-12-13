import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

import { FilmsRepository, SessionSeats } from '../repository/films.repository';
import { Film } from '../films/entities/film.entity';
import { ListResponseDto } from '../common/dto/list-response.dto';
import { CreateOrderDto, OrderResultDto } from './dto/order.dto';

@Injectable()
export class OrderService {
  constructor(private readonly filmsRepository: FilmsRepository) {}

  async create(dto: CreateOrderDto): Promise<ListResponseDto<OrderResultDto>> {
    const tickets = dto?.tickets;
    if (!Array.isArray(tickets) || tickets.length === 0) {
      throw this.error('Не выбрано ни одного билета');
    }

    const films = new Map<string, Film>();
    const bySession = new Map<string, SessionSeats>();

    for (const ticket of tickets) {
      let film = films.get(ticket.film);
      if (!film) {
        film = await this.filmsRepository.findFilmById(ticket.film);
        if (!film) {
          throw this.error(`Фильм ${ticket.film} не найден`);
        }
        films.set(ticket.film, film);
      }

      const session = film.schedule.find((s) => s.id === ticket.session);
      if (!session) {
        throw this.error(`Сеанс ${ticket.session} не найден`);
      }

      const place = `${ticket.row}:${ticket.seat}`;
      if (
        !this.inRange(ticket.row, session.rows) ||
        !this.inRange(ticket.seat, session.seats)
      ) {
        throw this.error(`Места ${place} не существует`);
      }

      if (session.taken.includes(place)) {
        throw this.error(`Место ${place} уже занято`);
      }

      const group = bySession.get(session.id) ?? {
        filmId: film.id,
        sessionId: session.id,
        seats: [],
      };
      if (group.seats.includes(place)) {
        throw this.error(`Место ${place} указано в заказе дважды`);
      }
      group.seats.push(place);
      bySession.set(session.id, group);
    }

    const saved = await this.filmsRepository.takeSeats(bySession.values());
    if (!saved) {
      throw this.error('Выбранные места уже заняты');
    }

    const items = tickets.map((ticket) => ({ ...ticket, id: randomUUID() }));
    return { total: items.length, items };
  }

  private inRange(value: number, max: number): boolean {
    return Number.isInteger(value) && value >= 1 && value <= max;
  }

  private error(message: string): BadRequestException {
    return new BadRequestException({ error: message });
  }
}
