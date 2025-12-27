import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AUTH_PACKAGE_NAME, authProtoService } from '@app/common';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: authProtoService.name,
        transport: Transport.GRPC,
        options: {
          url: authProtoService.url,
          package: AUTH_PACKAGE_NAME,
          protoPath: authProtoService.protoPath,
        },
      },
    ]),
  ],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
