import { Test } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';

describe('OrderController', () => {
  const mock: jest.Mocked<Pick<OrderService, keyof OrderService>> = {
    create: jest.fn(),
  };
  let target: OrderController;
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [{ provide: OrderService, useValue: mock }],
    }).compile();
    target = module.get(OrderController);
  });
  beforeEach(() => {
    jest.resetAllMocks();
  });
  const ticket = {
    film: 'f',
    session: 's',
    daytime: '10:00',
    row: 1,
    seat: 2,
    price: 200,
  };
  const dto = { email: 'a@example.org', phone: '123', tickets: [ticket] };
  it('передаёт заказ целиком и возвращает билеты с идентификаторами', async () => {
    const result = { total: 1, items: [{ ...ticket, id: 'ticket' }] };
    mock.create.mockResolvedValue(result);
    expect(await target.create(dto)).toEqual(result);
    expect(mock.create).toHaveBeenCalledWith(dto);
  });
  it('передаёт ошибку бронирования', async () => {
    mock.create.mockRejectedValue(new BadRequestException());
    await expect(target.create(dto)).rejects.toThrow(BadRequestException);
  });
});
