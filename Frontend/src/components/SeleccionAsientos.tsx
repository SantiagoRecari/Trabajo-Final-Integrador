import React, { useEffect, useState } from "react";
import { Container, Row, Col, Button, Badge } from "react-bootstrap";
import { getSeats, getRoomSeats } from "../api/mockClient";

interface Seat {
  idSeat?: number;
  id?: number;
  row: number;
  column: number;
}

interface Screening {
  idScreening: number;
  date: string;
  start: string;
  end: string;
  ticketPrice: number;
  roomId?: number;
}

interface Movie {
  idMovie?: number;
  name?: string;
  IdMovie?: number;
  Name?: string;
  length?: number;
  Length?: number;
}

export const SeleccionAsientos: React.FC<{
  screening: Screening;
  movie: Movie;
  onConfirm: (seats: Seat[]) => void;
  onBack: () => void;
}> = ({ screening, movie, onConfirm, onBack }) => {
  const [occupied, setOccupied] = useState<{ row: number; column: number }[]>(
    [],
  );
  const [allSeats, setAllSeats] = useState<Seat[]>([]);
  const [selected, setSelected] = useState<Seat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Cargar asientos ocupados de la función
        const occupiedData = await getSeats(screening.idScreening);
        setOccupied(occupiedData?.occupied || []);

        // Cargar todos los asientos de la sala
        if (screening.roomId) {
          const seatsData = await getRoomSeats(screening.roomId);
          const formattedSeats = (seatsData || []).map(
            (s: any, idx: number) => ({
              id: s.idSeat || idx,
              idSeat: s.idSeat,
              row: s.row,
              column: s.column,
            }),
          );
          setAllSeats(formattedSeats);
        }
      } catch (error) {
        console.error("Error loading seats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [screening]);

  const movieName = movie.name || movie.Name || "Película";
  const maxRow = Math.max(...allSeats.map((s) => s.row), 0);
  const maxCol = Math.max(...allSeats.map((s) => s.column), 0);

  const is_occupied = (row: number, col: number) =>
    occupied.some((o) => o.row === row && o.column === col);
  const is_selected = (row: number, col: number) =>
    selected.some((s) => s.row === row && s.column === col);

  const toggle_seat = (seat: Seat) => {
    if (is_occupied(seat.row, seat.column)) return;
    if (is_selected(seat.row, seat.column)) {
      setSelected(selected.filter((s) => s.id !== seat.id));
    } else {
      setSelected([...selected, seat]);
    }
  };

  const total = selected.length * screening.ticketPrice;

  if (loading) {
    return (
      <Container className="py-5">
        <p className="text-center">Cargando asientos...</p>
      </Container>
    );
  }

  if (allSeats.length === 0) {
    return (
      <Container className="py-5">
        <p className="text-center text-danger">
          No hay datos de asientos para esta sala
        </p>
        <Button variant="outline-secondary" onClick={onBack}>
          ← Volver
        </Button>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <Button variant="outline-secondary" onClick={onBack} className="mb-4">
        ← Volver
      </Button>

      <Row className="justify-content-center">
        <Col md={8}>
          <h2 className="fw-bold text-primary mb-2">{movieName}</h2>
          <p className="text-muted">
            🕐 {new Date(screening.start).toLocaleTimeString()} | 💰 $
            {screening.ticketPrice} por asiento
          </p>
        </Col>
      </Row>

      <Row className="mt-4 mb-4 justify-content-center">
        <Col md={8}>
          <h3 className="fw-bold text-primary mb-3">
            🎭 Sala (Pantalla al frente)
          </h3>

          <div className="d-flex justify-content-center mb-4">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${maxCol}, 45px)`,
                gap: "10px",
              }}
            >
              {allSeats.map((s) => (
                <Button
                  key={s.id || s.idSeat}
                  onClick={() => toggle_seat(s)}
                  variant={
                    is_occupied(s.row, s.column)
                      ? "secondary"
                      : is_selected(s.row, s.column)
                        ? "success"
                        : "light"
                  }
                  disabled={is_occupied(s.row, s.column)}
                  className="fw-bold"
                  style={{ width: "45px", height: "45px", padding: "0" }}
                >
                  {s.column}
                </Button>
              ))}
            </div>
          </div>

          <div className="d-flex justify-content-center gap-4 mb-4">
            <div>
              <Badge bg="light" text="dark" className="me-2">
                ⬜
              </Badge>
              <small>Disponible</small>
            </div>
            <div>
              <Badge bg="success" className="me-2">
                ✓
              </Badge>
              <small>Seleccionado</small>
            </div>
            <div>
              <Badge bg="secondary" className="me-2">
                ✕
              </Badge>
              <small>Ocupado</small>
            </div>
          </div>
        </Col>
      </Row>

      <Row className="mt-4 justify-content-center">
        <Col md={8}>
          <div className="bg-light p-4 rounded mb-4 border">
            <h4 className="fw-bold text-primary mb-3">
              🎟️ Asientos Seleccionados: {selected.length}
            </h4>
            {selected.length > 0 ? (
              <div>
                {selected.map((s) => (
                  <Badge key={s.id} bg="primary" className="me-2 mb-2">
                    Fila {s.row}, Asiento {s.column}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-muted">Selecciona asientos para continuar</p>
            )}
          </div>

          <div className="bg-primary text-white p-4 rounded mb-4">
            <h3 className="fw-bold">Total: ${total}</h3>
          </div>

          <Button
            variant="primary"
            onClick={() => onConfirm(selected)}
            disabled={selected.length === 0}
            className="w-100 py-3 fw-bold"
          >
            ✓ Confirmar Reserva
          </Button>
        </Col>
      </Row>
    </Container>
  );
};
