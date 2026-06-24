# StitchTrack — Java + React + MySQL

A tailoring shop order management system: garment pricing, customer orders,
measurements, advance/remaining payment tracking, and a live dashboard.

## Stack
- **Backend:** Spring Boot 3 (Java 17), Spring Data JPA, MySQL
- **Frontend:** React 18 + Vite, recharts for charts, axios for API calls

## Project layout
```
stitchtrack/
  backend/   Spring Boot app (Maven)
  frontend/  React app (Vite)
```

## 1. Backend setup

**Requirements:** Java 17+, Maven, MySQL running locally.

1. Create the database (or let it auto-create — see below):
   ```sql
   CREATE DATABASE stitchtrack;
   ```
2. Edit `backend/src/main/resources/application.properties` and set your
   MySQL username/password:
   ```
   spring.datasource.username=root
   spring.datasource.password=your_mysql_password
   ```
   (`createDatabaseIfNotExist=true` is already set, so step 1 is optional.)
3. Run it:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   The API starts on **http://localhost:8080**. Tables are created
   automatically on first run (`ddl-auto=update`).

### API endpoints
| Method | Path | Purpose |
|---|---|---|
| GET/POST | `/api/garments` | List / add garments & prices |
| PUT/DELETE | `/api/garments/{id}` | Edit / remove a garment |
| GET | `/api/customers?search=` | Search customers |
| POST | `/api/orders` | Create an order (customer + items + measurements + advance) |
| GET | `/api/orders?status=&search=&todaysDeliveries=` | List / filter orders |
| PATCH | `/api/orders/{id}/payment` | Update advance paid |
| PATCH | `/api/orders/{id}/status` | Set status (INCOMPLETE/COMPLETE) |
| PATCH | `/api/orders/{id}/complete` | Mark complete + record full payment |
| GET | `/api/dashboard` | Revenue, pending payments, order stats, top garments |

## 2. Frontend setup

**Requirements:** Node.js 18+

```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173**. It talks to the backend at
`http://localhost:8080/api` (see `src/api/client.js` if you need to change
the URL, e.g. for deployment).

## 3. Using the app
1. **Garment Prices** — add garments (Kurti, Blouse, Lehenga…) with a price
   and whether they're top-wear or bottom-wear (this controls which
   measurement fields show up).
2. **New Order** — pick or create a customer, add one or more garments,
   fill measurements, set the delivery date and advance payment. Total and
   remaining balance calculate live.
3. **All Orders** — filter by status or today's deliveries, search by
   customer, edit the advance payment inline, or mark an order complete
   (which also records the full remaining payment).
4. **Dashboard** — revenue, pending payments, weekly order volume, and top
   garments at a glance.

## Notes
- Garment prices are **snapshotted** onto each order item at creation time,
  so changing a price later doesn't retroactively change existing orders.
- `ddl-auto=update` is fine for development. For production, switch to
  migrations (Flyway/Liquibase) instead.
