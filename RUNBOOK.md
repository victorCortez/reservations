# Reservations App Runbook

## Overview

The Reservations app is a NestJS-based microservice that manages reservation data using MongoDB. It's part of a monorepo structure with a shared `common` library for database and configuration modules.

---

## Prerequisites

### System Requirements
- **Node.js**: v18+ (check with `node -v`)
- **pnpm**: v8+ (check with `pnpm -v`)
- **MongoDB**: Running locally or accessible via connection URI
- **macOS/Linux/Windows**: All platforms supported

### Installation

1. **Install Node.js** (if not installed)
   ```bash
   brew install node  # macOS
   # or download from https://nodejs.org/
   ```

2. **Install pnpm** (recommended package manager for this monorepo)
   ```bash
   npm install -g pnpm
   ```

3. **Install MongoDB locally** (macOS with Homebrew)
   ```bash
   brew tap mongodb/brew
   brew install mongodb-community
   ```

4. **Clone and install dependencies**
   ```bash
   cd /Users/victorcortez/PersonalProjects/sleeper
   pnpm install
   ```

---

## MongoDB Setup

### Start MongoDB Service

**macOS (Homebrew):**
```bash
brew services start mongodb-community
```

**Verify MongoDB is running:**
```bash
lsof -iTCP:27017 -sTCP:LISTEN
```

**Connect to MongoDB shell:**
```bash
mongosh  # modern shell (recommended)
```

### Environment Configuration

Create/update `.env` file in project root:
```dotenv
MONGO_URI="mongodb://localhost:27017/sleeper"
# Optional: override port (default 3000)
port=3000
```

---

## Development Workflow

### Start Development Server

```bash
pnpm start:dev
```

Expected output:
```
[Nest] 45543  - 12/18/2025, 11:05:53 AM     LOG [NestFactory] Starting Nest application...
...
[Nest] 45543  - 12/18/2025, 11:05:54 AM     LOG [NestApplication] Nest application successfully started
```

Server runs on `http://localhost:3000` by default.

### File Structure

```
apps/reservations/src/
├── main.ts                           # Bootstrap with ValidationPipe
├── reservations/
│   ├── reservations.module.ts        # Module definition
│   ├── reservations.controller.ts    # API endpoints
│   ├── reservations.service.ts       # Business logic
│   ├── reservations.repository.ts    # Database access
│   ├── reservations.controller.spec.ts
│   ├── reservations.service.spec.ts
│   ├── dto/
│   │   ├── create-reservation.dto.ts
│   │   └── update-reservation.dto.ts
│   └── models/
│       └── reservation.schema.ts     # Mongoose schema
```

---

## API Endpoints

All endpoints are prefixed with `/reservations`.

### Create Reservation

**POST** `/reservations`

Request body:
```json
{
  "startDate": "2025-12-20T12:00:00Z",
  "endDate": "2025-12-21T12:00:00Z",
  "placeId": "place-123",
  "invoiceId": "inv-456"
}
```

Response (201 Created):
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "startDate": "2025-12-20T12:00:00.000Z",
  "endDate": "2025-12-21T12:00:00.000Z",
  "placeId": "place-123",
  "invoiceId": "inv-456"
}
```

**Validation errors (400 Bad Request):**
- Missing required fields
- Invalid date format
- Non-string placeId/invoiceId
- Additional unknown properties (stripped)

---

### Get All Reservations

**GET** `/reservations`

Response (200 OK):
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "startDate": "2025-12-20T12:00:00.000Z",
    "endDate": "2025-12-21T12:00:00.000Z",
    "placeId": "place-123",
    "invoiceId": "inv-456"
  }
]
```

---

### Get Reservation by ID

**GET** `/reservations/:id`

Response (200 OK) or 404 Not Found

---

### Update Reservation

**PATCH** `/reservations/:id`

Request body (all fields optional):
```json
{
  "startDate": "2025-12-22T12:00:00Z",
  "endDate": "2025-12-23T12:00:00Z"
}
```

Response (200 OK)

---

### Delete Reservation

**DELETE** `/reservations/:id`

Response (200 OK) or 404 Not Found

---

## Testing

### Unit Tests

```bash
pnpm test
```

Runs all `.spec.ts` files using Jest.

### Watch Mode (Rerun on file changes)

```bash
pnpm test:watch
```

### Coverage Report

```bash
pnpm test:cov
```

Generates coverage summary and HTML report in `coverage/` folder.

### Integration/E2E Tests

```bash
pnpm test:e2e
```

Runs tests in `apps/reservations/test/jest-e2e.json` config.

---

## Building & Deployment

### Build for Production

```bash
pnpm build
```

Outputs compiled files to `dist/` directory. Supports both app and library compilation.

### Start Production Server

```bash
pnpm start:prod
```

Or manually:
```bash
node dist/apps/sleeper/main
```

### Build & Run in One Command

```bash
pnpm build && pnpm start:prod
```

---

## Code Quality

### Linting

```bash
pnpm lint
```

Runs ESLint on all app and library TypeScript files and auto-fixes issues.

### Format Code

```bash
pnpm format
```

Uses Prettier to format all source files.

### Combined Check

```bash
pnpm lint && pnpm format && pnpm test
```

---

## DTO Validation

The app uses `class-validator` and `class-transformer` for automatic request validation.

### How It Works

1. **Decorators on DTO properties:**
   ```typescript
   @IsDate()
   @Type(() => Date)
   startDate: Date;
   ```

2. **Global ValidationPipe** (configured in `main.ts`):
   - `transform: true` — converts plain JSON to typed instances
   - `whitelist: true` — removes unknown properties
   - `forbidNonWhitelisted: true` — rejects unknown properties with 400 error

3. **Example Validation:**
   - Missing `startDate` → 400 Bad Request
   - `startDate: "invalid"` → 400 Bad Request (not a valid date)
   - `startDate: "2025-12-20T12:00:00Z"` → ✅ Converted to `Date` instance

---

## Database & Modules

### DatabaseModule

Located at `libs/common/src/database/database.module.ts`

- Connects to MongoDB using `MONGO_URI` env variable
- Falls back to `mongodb://localhost:27017/sleeper` if not set
- Exports `MongooseModule` for schema registration

### ConfigModule

Located at `libs/common/src/config/config.module.ts`

- Wraps `@nestjs/config` with `ConfigModule.forRoot()`
- Exports `ConfigService` for dependency injection across modules
- Loads variables from `.env` file

### ReservationsModule

Located at `apps/reservations/src/reservations/reservations.module.ts`

Imports:
- `DatabaseModule` — MongoDB connection
- `ConfigModule` — environment variables

Exports:
- `ReservationsController` — HTTP routes
- `ReservationsService` — business logic

---

## Troubleshooting

### MongoDB Connection Failed

**Error:** `MongooseError: connect ECONNREFUSED 127.0.0.1:27017`

**Solution:**
```bash
# Start MongoDB
brew services start mongodb-community

# Verify it's running
brew services list | grep mongodb
```

### ValidationPipe Not Rejecting Invalid Data

**Error:** Invalid requests pass through without validation

**Solution:**
- Ensure `global ValidationPipe` is registered in `main.ts` ✅ (already done)
- Check DTO has proper decorators: `@IsDate()`, `@IsString()`, etc.
- Verify `Content-Type: application/json` header in requests

### Port 3000 Already in Use

**Error:** `listen EADDRINUSE: address already in use :::3000`

**Solution:**
```bash
# Use different port
port=3001 pnpm start:dev

# Or kill the process on port 3000
lsof -ti:3000 | xargs kill -9
```

### Module Not Found / Import Errors

**Error:** `Cannot find module '@app/common'`

**Solution:**
- Check `jsconfig.json` or `tsconfig.json` path mappings
- Rebuild: `pnpm build`
- Restart dev server: `pnpm start:dev`

### TypeScript Errors After Changes

**Solution:**
```bash
# Restart dev server (auto-recompiles on watch mode)
pnpm start:dev

# Or manually build
pnpm build
```

---

## Development Tips

### Hot Module Replacement (HMR)

Dev server watches for file changes and recompiles automatically. Just save your file and refresh the browser/client.

### Debug Mode

```bash
pnpm start:debug
```

Starts with Node.js debugger; connect via VS Code debugger or `chrome://inspect`.

### MongooseModule Schema Changes

If you modify the reservation schema:
1. Update `apps/reservations/src/reservations/models/reservation.schema.ts`
2. Restart dev server
3. Clear MongoDB collection or handle migration (manual for now)

### Adding New DTOs

1. Create file: `apps/reservations/src/reservations/dto/my-dto.dto.ts`
2. Add decorators for validation:
   ```typescript
   import { IsString, IsNotEmpty } from 'class-validator';

   export class MyDto {
     @IsString()
     @IsNotEmpty()
     name: string;
   }
   ```
3. Use in controller: `@Body() myDto: MyDto`

---

## Common Commands Reference

| Command | Purpose |
|---------|---------|
| `pnpm install` | Install dependencies |
| `pnpm start:dev` | Start dev server with watch mode |
| `pnpm start:prod` | Start production server |
| `pnpm build` | Build for production |
| `pnpm test` | Run unit tests |
| `pnpm test:watch` | Run tests in watch mode |
| `pnpm test:cov` | Generate coverage report |
| `pnpm lint` | Lint and auto-fix code |
| `pnpm format` | Format code with Prettier |

---

## Support & Debugging

### Logs

- Dev server logs appear in terminal
- Check timestamps for request timing
- Use `console.log()` in services for debugging

### MongoDB Shell

```bash
mongosh
> use sleeper
> db.reservations.find()  # View all reservations
> db.reservations.deleteMany({})  # Clear all (caution!)
```

### API Testing Tools

- **cURL:**
  ```bash
  curl -X POST http://localhost:3000/reservations \
    -H "Content-Type: application/json" \
    -d '{"startDate":"2025-12-20T12:00:00Z","endDate":"2025-12-21T12:00:00Z","placeId":"p1","invoiceId":"i1"}'
  ```

- **Postman:** Import API endpoints and test interactively

- **VS Code REST Client:** Use `*.rest` or `*.http` files with the REST Client extension

---

## Deployment Checklist

- [ ] MongoDB connection string validated
- [ ] Environment variables set (`.env` or CI/CD secrets)
- [ ] Build succeeds: `pnpm build`
- [ ] Tests pass: `pnpm test`
- [ ] Linting passes: `pnpm lint`
- [ ] Production server starts: `pnpm start:prod`
- [ ] API responds to health check: `GET /reservations`

---

## Next Steps

1. **Implement logging:** Consider integrating `nestjs-pino` (already in dependencies)
2. **Add authentication:** Implement JWT guards for protected routes
3. **Database migrations:** Set up migration strategy for schema changes
4. **API documentation:** Enable Swagger/OpenAPI auto-docs with `@nestjs/swagger`
5. **Error handling:** Add global exception filters for consistent error responses
6. **Rate limiting:** Add `@nestjs/throttler` for API rate limiting

---

**Last Updated:** December 18, 2025
