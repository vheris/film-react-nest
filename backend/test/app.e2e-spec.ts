import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { FilmsController } from '../src/films/films.controller';
import { FilmsService } from '../src/films/films.service';
import { OrderController } from '../src/order/order.controller';
import { OrderService } from '../src/order/order.service';

describe('Маршруты афиши', () => {
  it('возвращает список фильмов и принимает заказ с кодом 200', async () => {
    const result = { total: 0, items: [] };
    const module = await Test.createTestingModule({
      controllers: [FilmsController, OrderController],
      providers: [
        { provide: FilmsService, useValue: { findAll: async () => result } },
        { provide: OrderService, useValue: { create: async () => result } },
      ],
    }).compile();
    const app = module.createNestApplication();
    app.setGlobalPrefix('api/afisha');
    await app.init();
    try {
      await request(app.getHttpServer())
        .get('/api/afisha/films')
        .expect(200, result);
      await request(app.getHttpServer())
        .post('/api/afisha/order')
        .send({ tickets: [] })
        .expect(200, result);
    } finally {
      await app.close();
    }
  });
});
