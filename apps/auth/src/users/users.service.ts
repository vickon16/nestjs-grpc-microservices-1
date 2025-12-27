import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import {
  User,
  CreateUserDto,
  UpdateUserDto,
  Users,
  PaginationDto,
} from '@app/common';
import { randomUUID } from 'crypto';
import { Observable, Subject } from 'rxjs';

@Injectable()
export class UsersService implements OnModuleInit {
  private readonly users: User[] = [];

  onModuleInit() {
    for (let i = 1; i <= 100; i++) {
      this.create({
        username: `user-${i}`,
        password: randomUUID(),
        age: Math.floor(Math.random() * 50) + 18,
      });
    }
  }

  create(createUserDto: CreateUserDto): User {
    const user: User = {
      ...createUserDto,
      id: randomUUID(),
      subscribed: false,
      socialMedia: {},
    };

    this.users.push(user);
    return user;
  }

  findAll(): Users {
    return { users: this.users };
  }

  findOne(id: string): User {
    const foundUser = this.users.find((user) => user.id === id);
    if (!foundUser) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return foundUser;
  }

  update(id: string, updateUserDto: UpdateUserDto): User {
    const foundUser = this.users.find((user) => user.id === id);
    if (!foundUser) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    Object.assign(
      foundUser,
      Object.fromEntries(
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        Object.entries(updateUserDto).filter(([_, v]) => v !== undefined),
      ),
    );
    return foundUser;
  }

  remove(id: string) {
    const foundIndex = this.users.findIndex((user) => user.id === id);
    if (foundIndex === -1) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    this.users.splice(foundIndex, 1);
  }

  queryUsers(
    paginationDtoStream: Observable<PaginationDto>,
  ): Observable<Users> {
    const subject = new Subject<Users>();

    const onNext = (paginationDto: PaginationDto) => {
      const start = paginationDto.page * paginationDto.limit;
      subject.next({
        users: this.users.slice(start, start + paginationDto.limit),
      });
    };

    const onComplete = () => {
      // Close connection
      subject.complete();
    };

    const onError = (err: any) => {
      subject.error(err);
    };

    paginationDtoStream.subscribe({
      next: onNext,
      complete: onComplete,
      error: onError,
    });

    return subject.asObservable();
  }
}
