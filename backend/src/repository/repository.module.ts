import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Film } from '../films/entities/film.entity';
import { Schedule } from '../films/entities/schedule.entity';
import { AppRepository } from './app.repository';
import { FILMS_REPOSITORY } from './films.repository';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const driver = config.get<string>('DATABASE_DRIVER', 'postgres');
        if (driver !== 'postgres') {
          throw new Error('DATABASE_DRIVER must be postgres');
        }

        const url = new URL(config.getOrThrow<string>('DATABASE_URL'));
        url.username = config.getOrThrow<string>('DATABASE_USERNAME');
        url.password = config.getOrThrow<string>('DATABASE_PASSWORD');

        return {
          type: driver,
          url: url.toString(),
          entities: [Film, Schedule],
        };
      },
    }),
    TypeOrmModule.forFeature([Film, Schedule]),
  ],
  providers: [{ provide: FILMS_REPOSITORY, useClass: AppRepository }],
  exports: [FILMS_REPOSITORY],
})
export class RepositoryModule {}
