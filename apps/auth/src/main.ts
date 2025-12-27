import { NestFactory } from '@nestjs/core';
import { AuthModule } from './auth.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AUTH_PACKAGE_NAME, authProtoService } from '@app/common';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AuthModule,
    {
      transport: Transport.GRPC,
      options: {
        url: authProtoService.url,
        package: AUTH_PACKAGE_NAME,
        protoPath: authProtoService.protoPath,
      },
    },
  );

  await app.listen();
}

void bootstrap();
