import { NotFoundException } from '@nestjs/common';
import { FilmsService } from './films.service';
import { FilmsRepository } from '../repository/films.repository';

describe('FilmsService', () => {
  const mock: jest.Mocked<FilmsRepository> = {
    findAll: jest.fn(),
    findFilmById: jest.fn(),
    findScheduleByFilmId: jest.fn(),
    takeSeats: jest.fn(),
  };
  const target = new FilmsService(mock);
  beforeEach(() => {
    jest.resetAllMocks();
  });
  it('возвращает пустой список и нулевое количество фильмов', async () => {
    mock.findAll.mockResolvedValue([]);
    expect(await target.findAll()).toEqual({ items: [], total: 0 });
  });
  it('сообщает об отсутствии фильма', async () => {
    mock.findScheduleByFilmId.mockResolvedValue(null);
    await expect(target.getSchedule('missing')).rejects.toThrow(
      NotFoundException,
    );
  });
});
