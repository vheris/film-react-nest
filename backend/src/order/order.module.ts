import { Inject, Module } from '@nestjs/common';

import { FilmsModule } from '../films/films.module';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';

import { FILMS_REPOSITORY } from '../repository/films.repository';

Inject(FILMS_REPOSITORY)(OrderService, undefined, 0);

@Module({
  imports: [FilmsModule],
  controllers: [OrderController],
  providers: [OrderService],
})
export class OrderModule {}
