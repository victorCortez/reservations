import { Module } from '@nestjs/common';
import * as Joi from 'joi';
import { ReservationsService } from './reservations.service';
import { ReservationsRepository } from './reservations.repository';
import { ReservationsController } from './reservations.controller';
import {
  DatabaseModule,
  LoggerModule,
  // AUTH_SERVICE,
  // PAYMENTS_SERVICE,
  // HealthModule,
} from '@app/common';
import {
  ReservationDocument,
  ReservationSchema,
} from './models/reservation.schema';
// `ConfigModule` is provided globally by `@app/common`.
// Remove per-app ConfigModule.forRoot usage and rely on the shared module.
//import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    DatabaseModule,
    DatabaseModule.forFeature([
      { name: ReservationDocument.name, schema: ReservationSchema },
    ]),
    LoggerModule,
    // global ConfigModule from `@app/common` provides `ConfigService`
  ],
  controllers: [ReservationsController],
  providers: [ReservationsService, ReservationsRepository],
})
export class ReservationsModule {}