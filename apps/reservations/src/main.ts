import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ReservationsModule } from './reservations/reservations.module';

async function bootstrap() {
	const app = await NestFactory.create(ReservationsModule);
	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true,
			transform: true,
			forbidNonWhitelisted: true,
		}),
	);
	await app.listen(process.env.port ?? 3000);
}
bootstrap();
