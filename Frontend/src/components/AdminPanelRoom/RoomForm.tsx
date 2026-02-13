import React, { useState, useEffect } from "react";
import { Form, Button } from "react-bootstrap";
import type { Room } from "./types";

interface RoomFormProps {
  initialData?: Partial<Room>;
  onSave: (data: Partial<Room>) => void;
  onCancel: () => void;
  saving?: boolean;
}

export const RoomForm: React.FC<RoomFormProps> = ({
  initialData = {},
  onSave,
  onCancel,
  saving,
}) => {
  const [data, setData] = useState<Partial<Room>>(initialData);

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
          <Form.Label>Nombre</Form.Label>
          <Form.Control
            value={data.Name ?? ""}
            onChange={(e) => setData({ ...data, Name: e.target.value })}
          />
        </Form.Group>
        <Form.Group className="mb-2">
          <Form.Label>Capacidad</Form.Label>
          <Form.Control
            type="number"
            value={data.Capacity ?? 0}
            onChange={(e) =>
              setData({ ...data, Capacity: Number(e.target.value) })
            }
          />
        </Form.Group>
        <Form.Group className="mb-2">
          <Form.Label>Ubicación</Form.Label>
          <Form.Control
            value={data.Location ?? ""}
            onChange={(e) => setData({ ...data, Location: e.target.value })}
          />
        </Form.Group>
        <Form.Group className="mb-2">
          <Form.Label>Layout</Form.Label>
          <Form.Control
            value={data.Layout ?? ""}
            onChange={(e) => setData({ ...data, Layout: e.target.value })}
          />
        </Form.Group>
      </Form>
      <div className="d-flex justify-content-end gap-2 mt-3">
        <Button variant="secondary" onClick={onCancel} disabled={saving}>
          Cancelar
        </Button>
        <Button variant="primary" onClick={handleSubmit} disabled={saving}>
          {data.idRoom ? "Guardar" : "Crear"}
        </Button>
      </div>
    </>
  );
};
