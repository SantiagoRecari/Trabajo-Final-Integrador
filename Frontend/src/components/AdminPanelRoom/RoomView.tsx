import React from "react";
import { Modal, Button, Row, Col } from "react-bootstrap";
import type { Room } from "./types";

interface RoomViewProps {
  room: Room;
  onClose: () => void;
}

export const RoomView: React.FC<RoomViewProps> = ({ room, onClose }) => {
  return (
    <>
      <Modal.Body>
        <Row>
          <Col md={8}>
            <h5>
              Sala #{room.idRoom} - {room.name}
            </h5>
            <p>
              <strong>Capacidad:</strong> {room.capacity}
            </p>
            <p>
              <strong>Tipo:</strong> {room.type ?? "-"}
            </p>
          </Col>
        </Row>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose}>
          Cerrar
        </Button>
      </Modal.Footer>
    </>
  );
};
