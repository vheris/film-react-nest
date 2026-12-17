import { Inject, Module } from '@nestjs/common';

import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';
import { RepositoryModule } from '../repository/repository.module';

import { FILMS_REPOSITORY } from '../repository/films.repository';

Inject(FILMS_REPOSITORY)(FilmsService, undefined, 0);

@Module({
  imports: [RepositoryModule],
  controllers: [FilmsController],
  providers: [FilmsService],
  exports: [RepositoryModule],
})
export class FilmsModule {}
