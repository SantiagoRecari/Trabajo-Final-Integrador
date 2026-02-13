import React from "react";
import { Modal, Button } from "react-bootstrap";
import type { Movie } from "./types";

interface MovieDetailModalProps {
  show: boolean;
  onHide: () => void;
  movie: Movie | null;
}

export const MovieDetailModal: React.FC<MovieDetailModalProps> = ({
  show,
  onHide,
  movie,
}) => {
  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>📽️ Detalles de la Película</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {movie && (
          <div>
            <p>
              <strong>Nombre:</strong> {movie.Name}
            </p>
            <p>
              <strong>Duración:</strong> {movie.Length} minutos
            </p>
            <p>
              <strong>Género:</strong> {movie.Genre}
            </p>
            <p>
              <strong>Director:</strong> {movie.Director}
            </p>
            <p>
              <strong>Categoría:</strong> {movie.Categorie}
            </p>
            <p>
              <strong>Idioma:</strong> {movie.Lenguage}
            </p>
            <p>
              <strong>Subtítulos:</strong> {movie.Subtitles ? "Sí ✓" : "No ✗"}
            </p>
            <p>
              <strong>Descripción:</strong>
            </p>
            <p className="border-start ps-3">{movie.Description}</p>
            {movie.Poster && (
              <div>
                <strong>Poster:</strong>
                <div className="mt-2">
                  <img
                    src={movie.Poster}
                    alt={movie.Name}
                    className="img-fluid"
                    style={{ maxHeight: "300px" }}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Cerrar
        </Button>
      </Modal.Footer>
    </Modal>
  );
};
