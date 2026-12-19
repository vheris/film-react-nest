import { Test } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';

describe('FilmsController', () => {
  const mock: jest.Mocked<Pick<FilmsService, keyof FilmsService>> = {
    findAll: jest.fn(),
    getSchedule: jest.fn(),
  };
  let target: FilmsController;
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [{ provide: FilmsService, useValue: mock }],
    }).compile();
    target = module.get(FilmsController);
  });
  beforeEach(() => {
    jest.resetAllMocks();
  });
  it('возвращает список фильмов из сервиса', async () => {
    const result = { total: 0, items: [] };
    mock.findAll.mockResolvedValue(result);
    expect(await target.findAll()).toEqual(result);
    expect(mock.findAll).toHaveBeenCalledTimes(1);
  });
  it('передаёт идентификатор фильма и возвращает расписание', async () => {
    const result = {
      total: 1,
      items: [
        {
          id: 's',
          daytime: '10:00',
          hall: '1',
          rows: 5,
          seats: 6,
          price: 200,
          taken: [],
        },
      ],
    };
    mock.getSchedule.mockResolvedValue(result);
    expect(await target.getSchedule('film')).toEqual(result);
    expect(mock.getSchedule).toHaveBeenCalledWith('film');
  });
  it('передаёт ошибку для неизвестного фильма', async () => {
    mock.getSchedule.mockRejectedValue(new NotFoundException());
    await expect(target.getSchedule('missing')).rejects.toThrow(
      NotFoundException,
    );
  });
});
