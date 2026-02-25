import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Alert, Card, Container, Spinner } from "react-bootstrap";
import { useAuth } from "../contexts/AuthContext";
import { getReservationPaymentStatus } from "../api/mockClient";

export const PaymentResult: React.FC<{ mode: "success" | "failure" | "pending" }> = ({
  mode,
}) => {
  const [params] = useSearchParams();
  const { token } = useAuth();
  const [status, setStatus] = useState<string>("Pending");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const reservationId = useMemo(() => {
    const ext = params.get("external_reference") || params.get("reservationId");
    return ext ? Number(ext) : null;
  }, [params]);

  useEffect(() => {
    if (!reservationId) return;

    let attempts = 0;
    const maxAttempts = 20;
    setLoading(true);

    const poll = async () => {
      try {
        const response = await getReservationPaymentStatus(
          reservationId,
          token || undefined
        );
        const reservationStatus = response?.data?.status || "Pending";
        setStatus(reservationStatus);
        if (
          reservationStatus === "Approved" ||
          reservationStatus === "Cancelled"
        ) {
          setLoading(false);
          return;
        }
      } catch (err: any) {
        setError(err.message || "No pudimos consultar el estado del pago");
      }

      attempts += 1;
      if (attempts >= maxAttempts) {
        setLoading(false);
        return;
      }

      setTimeout(poll, 2500);
    };

    poll();
  }, [reservationId, token]);

  const variant =
    status === "Approved"
      ? "success"
      : status === "Cancelled"
      ? "danger"
      : mode === "failure"
      ? "danger"
      : "warning";

  return (
    <Container className="py-5">
      <Card className="mx-auto" style={{ maxWidth: 620 }}>
        <Card.Body className="text-center">
          <h2 className="mb-3">Estado de tu pago</h2>

          {!reservationId && (
            <Alert variant="warning">
              No encontramos el ID de reserva en el retorno de Mercado Pago.
            </Alert>
          )}

          {error && <Alert variant="danger">{error}</Alert>}

          <Alert variant={variant}>
            <strong>Estado actual:</strong> {status}
          </Alert>

          {loading && (
            <p>
              <Spinner animation="border" size="sm" className="me-2" />
              Confirmando pago con backend...
            </p>
          )}

          <div className="d-flex justify-content-center gap-2 mt-3">
            <Link to="/historial" className="btn btn-primary">
              Ir a mis reservas
            </Link>
            <Link to="/cartelera" className="btn btn-outline-secondary">
              Volver a cartelera
            </Link>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
};
