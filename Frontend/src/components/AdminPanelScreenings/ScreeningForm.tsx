import React, { useState, useEffect } from 'react';
import { Form, Button } from 'react-bootstrap';
import type { Screening, Movie } from "./types";

interface ScreeningFormProps {
  initialData?: Partial<Screening>;
  movies: Movie[];
  onSave: (data: Partial<Screening>) => void;
  onCancel: () => void;
  saving?: boolean;
}

const ScreeningForm: React.FC<ScreeningFormProps> = ({ initialData = {}, movies, onSave, onCancel, saving }) => {
  const [data, setData] = useState<Partial<Screening>>(initialData);

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  const handleSubmit = () => {
    onSave(data);
  };

  return (
    <>
      <Form>
        <Form.Group className="mb-2">
          <Form.Label>Película</Form.Label>
          <Form.Select
            value={String(data.movieId ?? "")}
            onChange={(e) =>
              setData({
                ...data,
                movieId: Number(e.target.value || 0),
              })
            }
          >
            <option value="">-- seleccionar --</option>
            {movies.map((m) => (
              <option key={m.IdMovie} value={m.IdMovie}>
                {m.Name}
              </option>
            ))}
          </Form.Select>
        </Form.Group>

        <Form.Group className="mb-2">
          <Form.Label>Fecha</Form.Label>
          <Form.Control
            type="date"
            value={(data.date ?? "").slice(0, 10)}
            onChange={(e) =>
              setData({ ...data, date: e.target.value })
            }
          />
        </Form.Group>

        <Form.Group className="mb-2">
          <Form.Label>Hora Inicio</Form.Label>
          <Form.Control
            type="time"
            value={
              data.start
                ? new Date(data.start).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
                : ""
            }
            onChange={(e) => {
              const datePart = (
                data.date || new Date().toISOString()
              ).slice(0, 10);
              const iso = new Date(
                `${datePart}T${e.target.value}:00`
              ).toISOString();
              setData({ ...data, start: iso });
            }}
          />
        </Form.Group>

        <Form.Group className="mb-2">
          <Form.Label>Hora Fin</Form.Label>
          <Form.Control
            type="time"
            value={
              data.end
                ? new Date(data.end).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
                : ""
            }
            onChange={(e) => {
              const datePart = (
                data.date || new Date().toISOString()
              ).slice(0, 10);
              const iso = new Date(
                `${datePart}T${e.target.value}:00`
              ).toISOString();
              setData({ ...data, end: iso });
            }}
          />
        </Form.Group>

        <Form.Group className="mb-2">
          <Form.Label>Precio</Form.Label>
          <Form.Control
            type="number"
            value={data.ticketPrice ?? 0}
            onChange={(e) =>
              setData({
                ...data,
                ticketPrice: Number(e.target.value),
              })
            }
          />
        </Form.Group>
      </Form>
      <div className="text-end mt-3">
        <Button
            variant="secondary"
            onClick={onCancel}
            disabled={saving}
            className="me-2"
          >
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={saving}>
            {data.idScreening ? "Guardar" : "Crear"}
          </Button>
      </div>
    </>
  );
};

export default ScreeningForm;
