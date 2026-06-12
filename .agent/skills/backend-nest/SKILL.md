---
name: backend-nest
description: Comprehensive NestJS backend developmental guidelines. Use this skill when scaffolding a new project from scratch, implementing architectural patterns like CQRS, Events, Queues, or creating robust Guards, Pipes, and Exceptions.
---

# NestJS Backend Development Guidelines

## Overview

This guide provides detailed instructions and code examples for implementing standard enterprise-level architectural patterns in a NestJS application. Use these guidelines to generate high-quality, maintainable backend code whether working on an existing repository or scaffolding a new one.

---

## 1. Project Structure

When creating a new resource (e.g., `article`), group related files in a module pattern. Separate concerns clearly.

```text
src/
├── common/             # Global DTOs, interfaces, interceptors
├── decorators/         # Custom decorators (e.g., @Auth, @AuthUser)
├── exceptions/         # Global custom exceptions
├── filters/            # Global exception filters
├── guards/             # Authentication & Authorization guards
├── pipes/              # Custom validation pipes
└── modules/
    └── article/
        ├── commands/          # CQRS Commands
        │   └── handlers/      # CQRS Command Handlers
        ├── events/            # Domain Events
        │   └── handlers/      # Event Handlers
        ├── exceptions/        # Module-specific exceptions
        ├── dtos/              # Data Transfer Objects
        ├── article.controller.ts
        ├── article.service.ts
        ├── article.entity.ts
        ├── article.module.ts
        └── article.processor.ts # Queue Processors
```

---

## 2. Exceptions & Error Handling

Create custom exceptions by extending NestJS's base HTTP exceptions. This ensures consistent error responses.

### A. Creating a Custom Exception

```typescript
// src/modules/user/exceptions/user-not-found.exception.ts
import { NotFoundException } from '@nestjs/common';

export class UserNotFoundException extends NotFoundException {
  constructor(message?: string) {
    super('error.userNotFound', message);
  }
}
```

### B. Throwing the Exception

```typescript
// src/modules/user/user.service.ts
@Injectable()
export class UserService {
  async getUser(id: string) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new UserNotFoundException(`User with ID ${id} not found.`);
    }
    return user;
  }
}
```

### C. Global Exception Filter (`@Catch`)

To intercept errors globally and format them consistently, create an Exception Filter.

```typescript
// src/filters/http-exception.filter.ts
import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const message = exception instanceof HttpException ? exception.getResponse() : 'Internal server error';

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message,
    });
  }
}
```

---

## 3. CQRS (Command Query Responsibility Segregation)

Use `@nestjs/cqrs` for complex business logic to detach controllers from heavy services.

### A. Define a Command

```typescript
// src/modules/user/commands/create-user.command.ts
export class CreateUserCommand {
  constructor(
    public readonly email: string,
    public readonly name: string,
  ) {}
}
```

### B. Define the Command Handler

```typescript
// src/modules/user/commands/handlers/create-user.handler.ts
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateUserCommand } from '../create-user.command';
import { UserService } from '../../user.service';

@CommandHandler(CreateUserCommand)
export class CreateUserHandler implements ICommandHandler<CreateUserCommand> {
  constructor(private readonly userService: UserService) {}

  async execute(command: CreateUserCommand) {
    const { email, name } = command;
    // Business logic
    return this.userService.createUser({ email, name });
  }
}
```

### C. Dispatch the Command in Controller

```typescript
// src/modules/user/user.controller.ts
import { CommandBus } from '@nestjs/cqrs';

@Controller('users')
export class UserController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post()
  async create(@Body() dto: CreateUserDto) {
    return this.commandBus.execute(new CreateUserCommand(dto.email, dto.name));
  }
}
```

---

## 4. Event Driven Architecture

Use `@nestjs/event-emitter` to decouple side effects (like sending emails) from core transactions.

### A. Define an Event

```typescript
// src/modules/user/events/user-created.event.ts
export class UserCreatedEvent {
  constructor(
    public readonly userId: string,
    public readonly email: string,
  ) {}
}
```

### B. Emit the Event

```typescript
// Inside a service or command handler
import { EventEmitter2 } from '@nestjs/event-emitter';

constructor(private eventEmitter: EventEmitter2) {}

async createUser(dto: CreateUserDto) {
  const user = await this.userRepo.save(dto);
  this.eventEmitter.emit('user.created', new UserCreatedEvent(user.id, user.email));
  return user;
}
```

### C. Handle the Event

```typescript
// src/modules/notification/events/handlers/user-created.handler.ts
import { OnEvent } from '@nestjs/event-emitter';
import { Injectable } from '@nestjs/common';
import { UserCreatedEvent } from '../../../user/events/user-created.event';

@Injectable()
export class UserCreatedEventHandler {
  @OnEvent('user.created', { async: true })
  handleUserCreatedEvent(payload: UserCreatedEvent) {
    console.log(`Sending welcome email to ${payload.email}`);
  }
}
```

---

## 5. Queue Processing

Use `@nestjs/bullmq` with Redis for handling heavy background jobs.

### A. Dispatching a Job

```typescript
// src/modules/report/report.service.ts
import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class ReportService {
  constructor(@InjectQueue('report-queue') private reportQueue: Queue) {}

  async generateReport(userId: string) {
    await this.reportQueue.add('export-pdf', { userId });
  }
}
```

### B. Processing the Job

```typescript
// src/modules/report/report.processor.ts
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

@Processor('report-queue')
export class ReportProcessor extends WorkerHost {
  async process(job: Job<any, any, string>): Promise<any> {
    switch (job.name) {
      case 'export-pdf':
        console.log(`Processing report for user ${job.data.userId}`);
        // Heavy work here
        break;
    }
  }
}
```

---

## 6. Guards & Authorization

Protect routes using custom Guards and combine them into a clean, reusable Decorator.

### A. Create a Guard

```typescript
// src/guards/auth.guard.ts
import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.get<boolean>('isPublic', context.getHandler());
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const token = request.headers.authorization;

    if (!token) throw new UnauthorizedException('Missing token');

    // Validate token logic...
    request.user = { id: '123', roles: ['ADMIN'] };
    return true;
  }
}
```

### B. Combine into Custom `@Auth()` Decorator

```typescript
// src/decorators/http.decorators.ts
import { applyDecorators, UseGuards, SetMetadata } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { AuthGuard } from '../guards/auth.guard';

export function Auth(options?: { isPublic?: boolean }): MethodDecorator {
  return applyDecorators(SetMetadata('isPublic', options?.isPublic ?? false), UseGuards(AuthGuard), ApiBearerAuth(), ApiUnauthorizedResponse({ description: 'Unauthorized' }));
}

// Extract User parameter
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
export const AuthUser = createParamDecorator((data: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest();
  return request.user;
});
```

### C. Usage in Controller

```typescript
@Get('me')
@Auth()
getProfile(@AuthUser() currentUser: any) {
  return currentUser;
}
```

---

## 7. Validation Pipes

Validate incoming data using DTOs, or write Custom Pipes for specific logic.

### A. DTO Validation Setup in Controller

Ensure `class-validator` and `class-transformer` are used.

```typescript
@Get()
findAll(@Query(new ValidationPipe({ whitelist: true, transform: true })) filterDto: FilterDto) {
  return this.service.findAll(filterDto);
}
```

### B. Custom Pipe Implementation

```typescript
// src/pipes/parse-json.pipe.ts
import { PipeTransform, Injectable, ArgumentMetadata, BadRequestException } from '@nestjs/common';

@Injectable()
export class ParseJsonPipe implements PipeTransform<string, any> {
  transform(value: string, metadata: ArgumentMetadata) {
    if (!value) return value;
    try {
      return JSON.parse(value);
    } catch (e) {
      throw new BadRequestException(`Validation failed: payload must be a valid JSON string`);
    }
  }
}

// Usage in controller:
// @Body('metadata', ParseJsonPipe) metadata: any
```

---

## 8. Database Repositories (TypeORM)

NestJS provides powerful dependency injection for repositories.

### A. Injecting Built-in Repositories

```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async findByEmail(email: string) {
    return this.userRepository.findOne({ where: { email } });
  }
}
```

### B. Transactions Handling

For safe multi-table operations, use TypeORM transactions:

```typescript
import { DataSource } from 'typeorm';

constructor(private dataSource: DataSource) {}

async createUserTaskData() {
  const queryRunner = this.dataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    // Transactional queries
    await queryRunner.manager.save(user);
    await queryRunner.manager.save(task);

    await queryRunner.commitTransaction();
  } catch (err) {
    await queryRunner.rollbackTransaction();
    throw err;
  } finally {
    await queryRunner.release();
  }
}
```

---

## 9. Dependency Injection (DI) & Providers

Organize your DI efficiently in Module wrappers.

### A. Registering Providers and Exports

Avoid Circular Dependencies and cleanly define module imports/exports.

```typescript
// src/modules/notification/notification.module.ts
import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { EmailProvider } from './email.provider';

@Module({
  imports: [ConfigModule], // Import other modules
  providers: [
    NotificationService,
    {
      provide: 'EMAIL_SERVICE',
      useClass: EmailProvider, // Custom token injection
    },
  ],
  exports: [NotificationService], // Make it available to other modules
})
export class NotificationModule {}
```

---

## 10. WebSockets (Socket.IO + Redis Adapter)

If your project requires scaling real-time features, configure your Gateway with an IO-Redis Adapter.

### A. Creating a Gateway

```typescript
// src/modules/chat/chat.gateway.ts
import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody, ConnectedSocket } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: true, namespace: 'chat' })
export class ChatGateway {
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('sendMessage')
  handleMessage(@MessageBody() data: any, @ConnectedSocket() client: Socket): void {
    // Broadcast message to everyone in the room
    this.server.emit('newMessage', { sender: client.id, message: data.text });
  }
}
```

### B. Redis Adapter configuration in Main.ts

_(Usually pre-configured in this boilerplate via `setup-redis.adapter` or similar)_

```typescript
import { IoAdapter } from '@nestjs/platform-socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

export class RedisIoAdapter extends IoAdapter {
  private adapterConstructor: ReturnType<typeof createAdapter>;

  async connectToRedis(): Promise<void> {
    const pubClient = createClient({ url: process.env.REDIS_URL });
    const subClient = pubClient.duplicate();

    await Promise.all([pubClient.connect(), subClient.connect()]);
    this.adapterConstructor = createAdapter(pubClient, subClient);
  }

  createIOServer(port: number, options?: any): any {
    const server = super.createIOServer(port, options);
    server.adapter(this.adapterConstructor);
    return server;
  }
}

// Inside main.ts:
// const redisIoAdapter = new RedisIoAdapter(app);
// await redisIoAdapter.connectToRedis();
// app.useWebSocketAdapter(redisIoAdapter);
```

---

## 11. DTOs and Serialization

Transform payloads seamlessly bridging controller borders and format outbound JSON perfectly using standard decorators.

### A. The Input Validator DTO

Use `class-validator` decorators to restrict parameter payloads.

```typescript
// src/modules/user/dtos/create-user.dto.ts
import { IsString, IsEmail, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  fullName: string;

  @IsEmail()
  @Transform(({ value }) => value?.toLowerCase().trim()) // Transforms data before validation
  email: string;

  @IsString()
  @IsOptional()
  phone?: string;
}
```

### B. Abstract Entity to Class Transformer DTO (`toDto`)

A good standard is forcing Entities to extend a base class formatting outbound results nicely by hiding sensitive info (like passwords). Note we use `class-transformer` `Exclude`/`Expose`.

```typescript
// src/modules/user/dtos/user-response.dto.ts
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class UserResponseDto {
  @Expose()
  id: string;

  @Expose()
  fullName: string;

  @Expose()
  email: string;
}

// Controller Returns
// return plainToInstance(UserResponseDto, userEntity);
```

---

## 12. Entity Lifecycle Subscribers

When you need to trigger side-effects (like recalculating metrics, creating search index records) right after database operations occur, use TypeORM Subscribers instead of bloating your services.

### A. Creating a Subscriber

Make sure to implement `EntitySubscriberInterface<YourEntity>` and push it to `dataSource.subscribers`.

```typescript
// src/entity-subscribers/folder-subscriber.ts
import { CommandBus } from '@nestjs/cqrs';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntitySubscriberInterface, EventSubscriber, InsertEvent, UpdateEvent } from 'typeorm';
import { FolderEntity } from '../modules/folder/folder.entity';

@EventSubscriber()
export class FolderSubscriber implements EntitySubscriberInterface<FolderEntity> {
  constructor(
    @InjectDataSource() readonly dataSource: DataSource,
    private commandBus: CommandBus,
  ) {
    // Crucial: Register this subscriber manually
    dataSource.subscribers.push(this);
  }

  listenTo(): typeof FolderEntity {
    return FolderEntity;
  }

  async afterInsert(event: InsertEvent<FolderEntity>): Promise<void> {
    const entity = event.entity;
    if (entity) {
      console.log(`Folder inserted: ${entity.id}`);
      // Dispatch CQRS command or emit event
    }
  }

  async afterUpdate(event: UpdateEvent<FolderEntity>): Promise<void> {
    const entity = event.entity as FolderEntity | undefined;
    if (entity) {
      console.log(`Folder updated: ${entity.id}`);
      // Dispatch update commands, e.g. syncing to Search indexes
    }
  }
}
```

---

## 13. Interface-Based Provider Injection

To decouple services so a module can switch between different provider implementations based on configurations (e.g., using Elasticsearch vs Azure Search Provider), use Interfaces and custom injection tokens.

### A. Define the Interface

Do not inject concrete classes. Inject an interface.

```typescript
// src/shared/interfaces/search-provider.interface.ts
export interface ISearchProvider {
  search(query: string, options?: any): Promise<any>;
  deleteDocuments(ids: string[]): Promise<void>;
}
```

### B. Register the Provider with a Token

Use a constant string token (e.g., `'ISearchProvider'`) and factory/class mapping in your module.

```typescript
// src/shared/shared.module.ts
import { Module } from '@nestjs/common';
import { AzureSearchProvider } from './providers/azure-search.provider';
import { ElasticSearchProvider } from './providers/elastic-search.provider';

@Module({
  providers: [
    {
      provide: 'ISearchProvider',
      useClass: process.env.SEARCH_PROVIDER === 'azure' ? AzureSearchProvider : ElasticSearchProvider,
    },
  ],
  exports: ['ISearchProvider'],
})
export class SharedModule {}
```

### C. Inject the Token in the Service

Inject the provider using the token and the Interface type.

```typescript
// src/modules/search/search.service.ts
import { Inject, Injectable } from '@nestjs/common';
import { ISearchProvider } from '../../shared/interfaces/search-provider.interface';

@Injectable()
export class SearchService {
  constructor(
    @Inject('ISearchProvider')
    private readonly searchProvider: ISearchProvider,
  ) {}

  async searchData(keyword: string) {
    // Usage is implementation-agnostic
    return this.searchProvider.search(keyword);
  }
}
```