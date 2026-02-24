# 🧪 Testing & Debugging - Mercado Pago Integration

## 📊 Testing Checklist

### Unit Tests (Próximas Implementaciones)

```typescript
// test/payment.service.test.ts (TODO)

import { PaymentService } from "../src/services/payment.service";
import { User } from "../src/models/user.model";
import { Screening } from "../src/models/screening.model";

describe("PaymentService", () => {
  it("should create a preference with valid data", async () => {
    // Mock User
    // Mock Screening
    // Call createPreference()
    // Expect Reservation to be created
    // Expect ReservationSeats to be created
    // Expect MP preference to be returned
  });

  it("should reject with invalid userId", async () => {
    // Expect error "User not found"
  });

  it("should reject with invalid screeningId", async () => {
    // Expect error "Screening not found"
  });

  it("should rollback transaction on MP error", async () => {
    // Mock MP API to fail
    // Expect Reservation NOT created
    // Expect ReservationSeats NOT created
  });

  it("should approve reservation on webhook", async () => {
    // Mock webhook payload
    // Call handleMercadopagoWebhook()
    // Expect Reservation.status = 'Approved'
  });
});
```

---

## 🔧 Manual Testing Guide

### Test 1: Crear Preferencia - Happy Path

**Requisitos previos:**

- User con idUser: 1 debe existir
- Screening con idScreening: 5 debe existir
- Seats 1, 2, 3 deben existir

**Comando:**

```bash
curl -X POST http://localhost:5000/api/payments/create-preference \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "screeningId": 5,
    "seatIds": [1, 2, 3]
  }' | jq '.'
```

**Resultado Esperado:**

```json
{
  "success": true,
  "message": "Preference created successfully",
  "data": {
    "idReservation": 42,
    "preferenceId": "1234567890abcdef",
    "initPoint": "https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=...",
    "sandboxInitPoint": "https://sandbox.mercadopago.com.ar/checkout/..."
  }
}
```

**Validaciones:**

- [ ] Status: 201
- [ ] success: true
- [ ] idReservation es un número
- [ ] initPoint es una URL válida
- [ ] Reservation creada en BD con status "Pending"
- [ ] 3 registros en ReservationSeat

---

### Test 2: Crear Preferencia - Usuario No Existe

**Comando:**

```bash
curl -X POST http://localhost:5000/api/payments/create-preference \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 99999,
    "screeningId": 5,
    "seatIds": [1, 2]
  }'
```

**Resultado Esperado:**

```json
{
  "success": false,
  "message": "User not found"
}
```

**Validaciones:**

- [ ] Status: 500 (o 404 según implementación)
- [ ] NO se creó Reservation
- [ ] NO se creó ReservationSeat

---

### Test 3: Crear Preferencia - Función No Existe

**Comando:**

```bash
curl -X POST http://localhost:5000/api/payments/create-preference \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "screeningId": 99999,
    "seatIds": [1, 2]
  }'
```

**Resultado Esperado:**

```json
{
  "success": false,
  "message": "Screening not found"
}
```

---

### Test 4: Crear Preferencia - Asiento No Existe

**Comando:**

```bash
curl -X POST http://localhost:5000/api/payments/create-preference \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "screeningId": 5,
    "seatIds": [1, 99999]
  }'
```

**Resultado Esperado:**

```json
{
  "success": false,
  "message": "One or more seats not found"
}
```

---

### Test 5: Crear Preferencia - Datos Inválidos

**Comando:**

```bash
curl -X POST http://localhost:5000/api/payments/create-preference \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "screeningId": 5
  }'
```

**Resultado Esperado:**

```json
{
  "message": "Missing or invalid required fields: userId, screeningId, seatIds"
}
```

---

### Test 6: Obtener Estado de Reserva

**Requisitos:** ReservationId creado en Test 1

**Comando:**

```bash
curl http://localhost:5000/api/payments/reservation/42 | jq '.'
```

**Resultado Esperado:**

```json
{
  "success": true,
  "data": {
    "idReservation": 42,
    "userId": 1,
    "screeningId": 5,
    "status": "Pending",
    "total": 900,
    "reservationDate": "2025-02-23T...",
    "user": {
      "idUser": 1,
      "name": "...",
      "email": "..."
    },
    "screening": {
      "idScreening": 5,
      "ticketPrice": 300,
      ...
    },
    "reservationSeats": [
      {
        "reservationId": 42,
        "seatId": 1,
        "seat": {
          "idSeat": 1,
          "row": 5,
          "column": 1,
          "type": "Standard"
        }
      },
      ...
    ]
  }
}
```

---

### Test 7: Cancelar Reserva Pending

**Requisitos:** ReservationId con status "Pending"

**Comando:**

```bash
curl -X DELETE http://localhost:5000/api/payments/reservation/42
```

**Resultado Esperado:**

```json
{
  "success": true,
  "message": "Reservation cancelled successfully",
  "data": {
    "idReservation": 42,
    "status": "Cancelled",
    ...
  }
}
```

**Validaciones:**

- [ ] Status: 200
- [ ] Reservation.status actualizado a "Cancelled"
- [ ] ReservationSeats no fueron eliminados (solo la reserva cambió estado)

---

### Test 8: No Poder Cancelar Reserva Aprobada

**Requisitos:** ReservationId con status "Approved"

**Comando:**

```bash
curl -X DELETE http://localhost:5000/api/payments/reservation/42
```

**Resultado Esperado:**

```json
{
  "success": false,
  "message": "Cannot cancel an approved reservation"
}
```

---

## 🧾 Transacciones - Verificación

### Verificar que la Transacción Funciona

**Simular fallo de Mercado Pago:**

1. En `payment.service.ts`, modifica temporalmente:

```typescript
// Temporalmente, comenta la creación de MP preference:
// const mpPreference = await preference.create(preferenceData);

// Reemplaza por error:
throw new Error("Simulated MP API failure");
```

2. Intenta crear preferencia:

```bash
curl -X POST http://localhost:5000/api/payments/create-preference \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "screeningId": 5,
    "seatIds": [1, 2]
  }'
```

3. Deberías recibir error

4. **Verificar que NO se creó la Reservation:**

```bash
mysql cinema_DB -e "SELECT * FROM reservations WHERE idReservation = (SELECT MAX(idReservation) FROM reservations);"
```

Debería estar vacío (rollback funcionó)

5. Revierte los cambios en `payment.service.ts`

---

## 🐛 Debugging - Logs Importantes

### Agregar Logs Detallados

En `payment.service.ts`:

```typescript
async createPreference(...) {
  console.log('=== CREATE PREFERENCE ===');
  console.log(`userId: ${userId}, screeningId: ${screeningId}, seatIds:`, seatIds);

  try {
    const user = await User.findByPk(userId);
    console.log(`User found:`, user?.email);

    const screening = await Screening.findByPk(screeningId);
    console.log(`Screening found, ticketPrice: ${screening?.ticketPrice}`);

    const reservation = await Reservation.create(...);
    console.log(`Reservation created: ${reservation.idReservation}`);

    const mpPreference = await preference.create(...);
    console.log(`MP Preference created: ${mpPreference.id}`);

    await transaction.commit();
    console.log('Transaction committed');

    return { ... };
  } catch (error) {
    console.error('ERROR:', error);
    await transaction.rollback();
    throw error;
  }
}
```

### Ver Logs en Consola

Mientras `npm run dev` corre, verás:

```
=== CREATE PREFERENCE ===
userId: 1, screeningId: 5, seatIds: [ 1, 2, 3 ]
User found: juan@example.com
Screening found, ticketPrice: 300
Reservation created: 42
MP Preference created: abc123def456
Transaction committed
```

---

## 🌐 Webhook Testing

### Opción 1: ngrok + Postman

1. Expón tu servidor:

```bash
ngrok http 5000
# https://abc123.ngrok.io
```

2. En Mercado Pago, configura webhook:

```
https://abc123.ngrok.io/api/payments/webhook
```

3. En Postman, simula webhook:

```
POST https://abc123.ngrok.io/api/payments/webhook
Content-Type: application/json

{
  "type": "payment",
  "data": {
    "id": "20000000",
    "external_reference": "42",
    "status": "approved"
  }
}
```

4. Verifica que la Reservation se actualizó:

```bash
curl http://localhost:5000/api/payments/reservation/42
```

Debería mostrar `"status": "Approved"`

### Opción 2: Script de Testing

```bash
# test-webhook.sh
#!/bin/bash

RESERVATION_ID=42
WEBHOOK_URL="http://localhost:5000/api/payments/webhook"

echo "Enviando webhook a: $WEBHOOK_URL"
curl -X POST "$WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -d "{
    \"type\": \"payment\",
    \"data\": {
      \"id\": \"20000000\",
      \"external_reference\": \"$RESERVATION_ID\",
      \"status\": \"approved\"
    }
  }" | jq '.'

echo ""
echo "Verificando estado de la reserva..."
curl "http://localhost:5000/api/payments/reservation/$RESERVATION_ID" | jq '.data.status'
```

Ejecuta:

```bash
chmod +x test-webhook.sh
./test-webhook.sh
```

---

## 🔍 Base de Datos - Queries Útiles

### Ver Todas las Reservas

```sql
SELECT
  r.idReservation,
  r.userId,
  r.screeningId,
  r.status,
  r.total,
  u.name,
  COUNT(rs.seatId) as seats_count
FROM reservations r
LEFT JOIN users u ON r.userId = u.idUser
LEFT JOIN reservation_seats rs ON r.idReservation = rs.reservationId
GROUP BY r.idReservation
ORDER BY r.idReservation DESC;
```

### Ver Detalles de una Reserva

```sql
SELECT
  r.idReservation,
  r.status,
  r.total,
  s.row,
  s.column
FROM reservations r
LEFT JOIN reservation_seats rs ON r.idReservation = rs.reservationId
LEFT JOIN seats s ON rs.seatId = s.idSeat
WHERE r.idReservation = 42;
```

### Contar Reservas por Estado

```sql
SELECT
  status,
  COUNT(*) as count
FROM reservations
GROUP BY status;
```

### Limpiar Reservas de Prueba

```sql
-- ⚠️ CUIDADO: ESTO ELIMINA DATOS
DELETE FROM reservation_seats
WHERE reservationId IN (SELECT idReservation FROM reservations WHERE status = 'Pending');

DELETE FROM reservations
WHERE status = 'Pending';
```

---

## 💡 Debugging Tips

### 1. Verificar Variáveis de Entorno

```typescript
console.log("Access Token:", process.env.MERCADOPAGO_ACCESS_TOKEN);
console.log("Success URL:", process.env.MERCADOPAGO_SUCCESS_URL);
```

### 2. Verificar Conexión a MP

```typescript
import { MercadopagoConfig, Preference } from "mercadopago";

const client = new MercadopagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || "",
});

// Intenta crear una preferencia simple
const preference = new Preference(client);
const test = await preference.create({
  items: [{ title: "Test", quantity: 1, unit_price: 100 }],
});
console.log("MP Connection OK:", test.id);
```

### 3. Verificar Estado de Transacción

```typescript
const transaction = await sequelize.transaction();
console.log("Transaction ID:", transaction.id);
console.log("Transaction finished:", transaction.finished);
```

### 4. Dry Run sin Crear Datos

```typescript
// En payment.service.ts, comenta el commit:
// await transaction.commit();

// Esto te permite ver los logs sin modificar la BD
```

---

## 📈 Monitoring & Alertas

### Logs a Archivo

```typescript
import * as fs from "fs";

function logTransaction(action: string, details: any) {
  const timestamp = new Date().toISOString();
  const log = `${timestamp} - ${action}: ${JSON.stringify(details)}\n`;
  fs.appendFileSync("logs/payments.log", log);
}

// Uso:
logTransaction("CREATE_PREFERENCE", { userId: 1, screeningId: 5, total: 900 });
logTransaction("APPROVE_RESERVATION", { reservationId: 42 });
```

### Alertas por Error

```typescript
async function notifyError(error: Error, context: string) {
  const message = `
    ❌ ERROR en ${context}
    ${error.message}
    ${error.stack}
  `;

  // Enviar email, Slack, etc.
  console.error(message);
}
```

---

## ✅ Test Suite Completa

Ejecuta en orden:

1. ✓ Test 1: Crear preferencia válida
2. ✓ Test 6: Obtener estado (Pending)
3. ✓ Test 2: Usuario no existe
4. ✓ Test 3: Función no existe
5. ✓ Test 4: Asiento no existe
6. ✓ Test 5: Datos inválidos
7. ✓ Simular webhook (aprobación)
8. ✓ Test 6: Obtener estado (Approved)
9. ✓ Test 7: Intentar cancelar (debería fallar)

---

**Próximo Paso:** Escribir tests unitarios con Jest  
**Versión:** 1.0.0  
**Fecha:** 23/02/2025
