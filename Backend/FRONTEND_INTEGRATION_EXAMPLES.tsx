// ============================================
// EJEMPLOS DE INTEGRACIÓN FRONTEND
// ============================================

// 1. CREAR PREFERENCIA Y REDIRIGIR A MERCADO PAGO
// ============================================

async function handleCheckout(
  userId: number,
  screeningId: number,
  seatIds: number[]
) {
  try {
    const response = await fetch("/api/payments/create-preference", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, screeningId, seatIds }),
    });

    if (!response.ok) {
      throw new Error("Failed to create preference");
    }

    const { data } = await response.json();
    const { initPoint, idReservation } = data;

    // Guardar idReservation en sessionStorage para luego verificar estado
    sessionStorage.setItem("currentReservationId", idReservation.toString());

    // Redirigir a Mercado Pago
    window.location.href = initPoint;
  } catch (error) {
    console.error("Error:", error);
    alert("Error al procesar el pago");
  }
}

// ============================================
// 2. VERIFICAR ESTADO DESPUÉS DEL PAGO
// ============================================

async function checkReservationStatus(reservationId: number) {
  try {
    const response = await fetch(`/api/payments/reservation/${reservationId}`);
    const { data } = await response.json();

    return {
      status: data.status,
      isApproved: data.status === "Approved",
      total: data.total,
      seatsCount: data.reservationSeats.length,
    };
  } catch (error) {
    console.error("Error checking status:", error);
    return null;
  }
}

// ============================================
// 3. COMPONENTE REACT - CARRITO Y CHECKOUT
// ============================================

import React, { useState } from "react";

interface CheckoutFormProps {
  userId: number;
  screeningId: number;
  selectedSeats: number[];
  onSuccess: () => void;
}

export const CheckoutForm: React.FC<CheckoutFormProps> = ({
  userId,
  screeningId,
  selectedSeats,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (selectedSeats.length === 0) {
        throw new Error("Por favor selecciona al menos un asiento");
      }

      const response = await fetch("/api/payments/create-preference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          screeningId,
          seatIds: selectedSeats,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error creating preference");
      }

      const { data } = await response.json();

      // Guardar ID de reserva
      sessionStorage.setItem(
        "lastReservationId",
        data.idReservation.toString()
      );

      // Redirigir a Mercado Pago
      window.location.href = data.initPoint;
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <h3>Resumen de la Compra</h3>
        <p>Asientos seleccionados: {selectedSeats.length}</p>
        <p>Precio por asiento: $300</p>
        <p>
          <strong>Total: ${selectedSeats.length * 300}</strong>
        </p>
      </div>

      {error && <div style={{ color: "red" }}>{error}</div>}

      <button type="submit" disabled={loading || selectedSeats.length === 0}>
        {loading ? "Procesando..." : "Ir a Pagar"}
      </button>
    </form>
  );
};

// ============================================
// 4. COMPONENTE - PÁGINA DE ÉXITO
// ============================================

import React, { useEffect, useState } from "react";

export const SuccessPage: React.FC = () => {
  const [reservation, setReservation] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const reservationId = sessionStorage.getItem("lastReservationId");

    if (reservationId) {
      fetchReservation(parseInt(reservationId));
    }
  }, []);

  const fetchReservation = async (id: number) => {
    try {
      const response = await fetch(`/api/payments/reservation/${id}`);
      const { data } = await response.json();
      setReservation(data);
    } catch (error) {
      console.error("Error fetching reservation:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Cargando...</div>;

  if (!reservation) {
    return <div>Error: No se encontró la reserva</div>;
  }

  return (
    <div style={{ maxWidth: "600px", margin: "40px auto", padding: "20px" }}>
      <h1>✅ ¡Pago Realizado!</h1>

      <div
        style={{
          backgroundColor: "#f0f8f0",
          padding: "20px",
          borderRadius: "8px",
          marginBottom: "20px",
        }}
      >
        <p>
          <strong>Reserva #:</strong> {reservation.idReservation}
        </p>
        <p>
          <strong>Estado:</strong> {reservation.status}
        </p>
        <p>
          <strong>Total Pagado:</strong> ${reservation.total}
        </p>
        <p>
          <strong>Cantidad de Asientos:</strong>{" "}
          {reservation.reservationSeats.length}
        </p>
        <p>
          <strong>Asientos:</strong>{" "}
          {reservation.reservationSeats
            .map((rs: any) => `${rs.seat.row}-${rs.seat.column}`)
            .join(", ")}
        </p>
      </div>

      <div>
        <h3>Próximos pasos:</h3>
        <ul>
          <li>Tu reserva ha sido confirmada</li>
          <li>Recibirás un email con los detalles</li>
          <li>Presenta tu documento en la boletería 15 minutos antes</li>
        </ul>
      </div>

      <button onClick={() => (window.location.href = "/")}>
        Volver al Inicio
      </button>
    </div>
  );
};

// ============================================
// 5. COMPONENTE - CARRITO DE COMPRA
// ============================================

import React, { useState } from "react";

interface SeatSelection {
  idSeat: number;
  row: number;
  column: number;
  price: number;
}

export const SeatSelectionCart: React.FC = () => {
  const [selectedSeats, setSelectedSeats] = useState<SeatSelection[]>([]);
  const ticketPrice = 300;

  const addSeat = (seat: SeatSelection) => {
    if (!selectedSeats.find((s) => s.idSeat === seat.idSeat)) {
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const removeSeat = (seatId: number) => {
    setSelectedSeats(selectedSeats.filter((s) => s.idSeat !== seatId));
  };

  const total = selectedSeats.length * ticketPrice;

  return (
    <div
      style={{
        maxWidth: "400px",
        padding: "20px",
        border: "1px solid #ddd",
        borderRadius: "8px",
      }}
    >
      <h2>Carrito de Compra</h2>

      {selectedSeats.length === 0 ? (
        <p>No hay asientos seleccionados</p>
      ) : (
        <>
          <div>
            <h4>Asientos Seleccionados:</h4>
            {selectedSeats.map((seat) => (
              <div
                key={seat.idSeat}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "10px",
                  backgroundColor: "#f5f5f5",
                  marginBottom: "5px",
                  borderRadius: "4px",
                }}
              >
                <span>
                  Fila {seat.row}, Asiento {seat.column} - ${seat.price}
                </span>
                <button
                  onClick={() => removeSeat(seat.idSeat)}
                  style={{ padding: "5px 10px", cursor: "pointer" }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: "15px",
              paddingTop: "15px",
              borderTop: "1px solid #ddd",
            }}
          >
            <div style={{ marginBottom: "10px" }}>
              <strong>Cantidad:</strong> {selectedSeats.length} asientos
            </div>
            <div style={{ marginBottom: "10px" }}>
              <strong>Precio Unitario:</strong> ${ticketPrice}
            </div>
            <div style={{ fontSize: "18px", fontWeight: "bold" }}>
              <strong>Total:</strong> ${total}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// ============================================
// 6. HOOK PERSONALIZADO - usePayment
// ============================================

import { useState, useCallback } from "react";

export const usePayment = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createPreference = useCallback(
    async (userId: number, screeningId: number, seatIds: number[]) => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/payments/create-preference", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, screeningId, seatIds }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message);
        }

        const { data } = await response.json();
        return data;
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const getReservationStatus = useCallback(async (reservationId: number) => {
    try {
      const response = await fetch(
        `/api/payments/reservation/${reservationId}`
      );
      if (!response.ok) throw new Error("Failed to fetch");
      const { data } = await response.json();
      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const cancelReservation = useCallback(async (reservationId: number) => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/payments/reservation/${reservationId}`,
        {
          method: "DELETE",
        }
      );
      if (!response.ok) throw new Error("Failed to cancel");
      const { data } = await response.json();
      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    createPreference,
    getReservationStatus,
    cancelReservation,
  };
};

// ============================================
// 7. USO DEL HOOK EN COMPONENTE
// ============================================

export const CheckoutWithHook: React.FC = () => {
  const { loading, error, createPreference } = usePayment();
  const [userId] = useState(1);
  const [screeningId] = useState(5);
  const [selectedSeats] = useState([1, 2, 3]);

  const handlePay = async () => {
    try {
      const preference = await createPreference(
        userId,
        screeningId,
        selectedSeats
      );
      window.location.href = preference.initPoint;
    } catch (err) {
      console.error("Payment error:", err);
    }
  };

  return (
    <div>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <button onClick={handlePay} disabled={loading}>
        {loading ? "Procesando..." : "Pagar ${selectedSeats.length * 300}"}
      </button>
    </div>
  );
};

// ============================================
// 8. VERIFICACIÓN PERIÓDICA DE ESTADO
// ============================================

export const useReservationStatus = (
  reservationId: number | null,
  pollInterval = 3000
) => {
  const [reservation, setReservation] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!reservationId) return;

    const checkStatus = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `/api/payments/reservation/${reservationId}`
        );
        const { data } = await response.json();
        setReservation(data);
      } catch (error) {
        console.error("Error checking status:", error);
      } finally {
        setLoading(false);
      }
    };

    // Chequeo inicial
    checkStatus();

    // Chequeo periódico mientras está Pending
    if (reservation?.status === "Pending") {
      const interval = setInterval(checkStatus, pollInterval);
      return () => clearInterval(interval);
    }
  }, [reservationId, reservation?.status, pollInterval]);

  return {
    reservation,
    loading,
    isApproved: reservation?.status === "Approved",
  };
};

// ============================================
// 9. PÁGINA CON POLLING AUTOMÁTICO
// ============================================

export const PaymentCheckPage: React.FC = () => {
  const reservationId = parseInt(
    new URLSearchParams(window.location.search).get("reservation_id") || "0"
  );
  const { reservation, isApproved } = useReservationStatus(reservationId);

  if (isApproved) {
    return <SuccessPage />;
  }

  if (reservation?.status === "Pending") {
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <h1>⏳ Procesando Pago...</h1>
        <p>Tu pago está siendo procesado. No cierres esta ventana.</p>
        <p>Redirigiendo automáticamente cuando se confirme...</p>
      </div>
    );
  }

  if (reservation?.status === "Cancelled") {
    return (
      <div style={{ textAlign: "center", padding: "40px", color: "red" }}>
        <h1>❌ Reserva Cancelada</h1>
      </div>
    );
  }

  return <div>Cargando...</div>;
};

// ============================================
// 10. VALIDACIÓN SEGURA EN FRONTEND
// ============================================

export const validateCheckout = (
  userId: number,
  screeningId: number,
  seatIds: number[]
): string[] => {
  const errors: string[] = [];

  if (!userId || userId <= 0) {
    errors.push("Usuario inválido");
  }

  if (!screeningId || screeningId <= 0) {
    errors.push("Función inválida");
  }

  if (!Array.isArray(seatIds) || seatIds.length === 0) {
    errors.push("Debes seleccionar al menos un asiento");
  }

  if (seatIds.length > 10) {
    errors.push("No puedes comprar más de 10 asientos por transacción");
  }

  return errors;
};

// ============================================
// 11. RESUMEN DE ERRORES COMUNES
// ============================================

/*
ERRORES POSIBLES Y SOLUCIONES:

1. "User not found"
   → Verificar que userId exista en la base de datos
   → Asegurarse que el usuario esté autenticado

2. "Screening not found"
   → Verificar que screeningId sea válido
   → Que la función no haya sido eliminada

3. "One or more seats not found"
   → Validar que los seatIds existan
   → Que no hayan sido deletrados

4. "Cannot cancel an approved reservation"
   → Solo puedes cancelar reservas Pending
   → Las aprobadas solo pueden ser reembolsadas por admin

5. "Missing or invalid required fields"
   → Asegurarse que userId, screeningId, seatIds vengan correctamente
   → Verificar tipos de datos (userId y screeningId son números)
*/

// ============================================
// 12. CONFIGURACIÓN DE DESARROLLO VS PRODUCCIÓN
// ============================================

const API_CONFIG = {
  development: {
    baseUrl: "http://localhost:5000",
    mercadopago: {
      publicKey: "APP_USR_xxxxx-sandbox",
      mode: "sandbox",
    },
  },
  production: {
    baseUrl: "https://api.tudominio.com",
    mercadopago: {
      publicKey: "APP_USR_xxxxx-production",
      mode: "production",
    },
  },
};

const environment = process.env.NODE_ENV || "development";
export const API = API_CONFIG[environment as keyof typeof API_CONFIG];

// Uso:
// const response = await fetch(`${API.baseUrl}/api/payments/create-preference`, { ... })
