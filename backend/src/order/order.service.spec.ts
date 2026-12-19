import { BadRequestException } from '@nestjs/common';
import { OrderService } from './order.service';
import { FilmsRepository } from '../repository/films.repository';

describe('OrderService', () => {
  const mock: jest.Mocked<FilmsRepository> = {
    findAll: jest.fn(),
    findFilmById: jest.fn(),
    findScheduleByFilmId: jest.fn(),
    takeSeats: jest.fn(),
  };
  const target = new OrderService(mock);
  beforeEach(() => {
    jest.resetAllMocks();
  });
  it('отклоняет пустой заказ до бронирования', async () => {
    await expect(
      target.create({ email: '', phone: '', tickets: [] }),
    ).rejects.toThrow(BadRequestException);
    expect(mock.takeSeats).not.toHaveBeenCalled();
  });
});
