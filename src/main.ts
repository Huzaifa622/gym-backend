import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { ConfigService } from '@nestjs/config';

// Sanitization function to prevent NoSQL injection
function sanitizeData(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeData(item));
  }
  const sanitized: any = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      // Replace $ and . in keys to prevent NoSQL injection
      const sanitizedKey = key.replace(/(?:^|\.)\$|\.|\[/g, '_');
      const value = obj[key];
      sanitized[sanitizedKey] = typeof value === 'object' ? sanitizeData(value) : value;
    }
  }
  return sanitized;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Security Middlewares
  app.use(helmet());

  // Custom sanitization middleware (avoids express-mongo-sanitize readonly issue)
  app.use((req: any, res: any, next: any) => {
    // Sanitize body
    if (req.body) {
      req.body = sanitizeData(req.body);
    }
    // Sanitize params
    if (req.params) {
      req.params = sanitizeData(req.params);
    }
    next();
  });

  // CORS
  const allowedOrigins = '*';
  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  // Global Pipes, Filters, Interceptors
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());

  // Swagger API Documentation
  const config = new DocumentBuilder()
    .setTitle('Gym Management API')
    .setDescription('The comprehensive Gym Management backend documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = configService.get<number>('port') || 3000;
  await app.listen(port);
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
