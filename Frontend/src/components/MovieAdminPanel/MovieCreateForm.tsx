import React, { useState, useEffect } from "react";
import { Card, Form, Row, Col, Button } from "react-bootstrap";
import type { Movie } from "./types";

interface MovieCreateFormProps {
  onSubmit: (movie: Movie) => Promise<void>;
  loading: boolean;
}

export const MovieCreateForm: React.FC<MovieCreateFormProps> = ({
  onSubmit,
  loading,
}) => {
  const initialMovie: Movie = {
    Name: "",
    Length: 0,
    Description: "",
    Genre: "",
    Categorie: "",
    Director: "",
    Lenguage: "",
    Subtitles: false,
    Poster: "",
  };
  const [newMovie, setNewMovie] = useState<Movie>(initialMovie);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(newMovie);
    setNewMovie(initialMovie);
  };

  return (
    <Card className="shadow-lg border-0">
      <Card.Header className="bg-primary text-white fw-bold">
        🎬 Crear Nueva Película
      </Card.Header>
      <Card.Body className="p-4">
        <Form onSubmit={handleSubmit}>
          <Row>
            <Col md={6} className="mb-3">
              <Form.Group>
                <Form.Label className="fw-bold">Nombre</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Título de la película"
                  value={newMovie.Name}
                  onChange={(e) =>
                    setNewMovie({ ...newMovie, Name: e.target.value })
                  }
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6} className="mb-3">
              <Form.Group>
                <Form.Label className="fw-bold">Duración (min)</Form.Label>
                <Form.Control
                  type="number"
                  placeholder="120"
                  value={newMovie.Length}
                  onChange={(e) =>
                    setNewMovie({
                      ...newMovie,
                      Length: parseInt(e.target.value),
                    })
                  }
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6} className="mb-3">
              <Form.Group>
                <Form.Label className="fw-bold">Género</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Ej: Acción, Drama"
                  value={newMovie.Genre}
                  onChange={(e) =>
                    setNewMovie({ ...newMovie, Genre: e.target.value })
                  }
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6} className="mb-3">
              <Form.Group>
                <Form.Label className="fw-bold">Director</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Nombre del director"
                  value={newMovie.Director}
                  onChange={(e) =>
                    setNewMovie({ ...newMovie, Director: e.target.value })
                  }
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6} className="mb-3">
              <Form.Group>
                <Form.Label className="fw-bold">Categoría</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Ej: PG, PG-13, R"
                  value={newMovie.Categorie}
                  onChange={(e) =>
                    setNewMovie({
                      ...newMovie,
                      Categorie: e.target.value,
                    })
                  }
                />
              </Form.Group>
            </Col>
            <Col md={6} className="mb-3">
              <Form.Group>
                <Form.Label className="fw-bold">Idioma</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Ej: Español, Inglés"
                  value={newMovie.Lenguage}
                  onChange={(e) =>
                    setNewMovie({
                      ...newMovie,
                      Lenguage: e.target.value,
                    })
                  }
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Descripción</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              placeholder="Sinopsis de la película"
              value={newMovie.Description}
              onChange={(e) =>
                setNewMovie({
                  ...newMovie,
                  Description: e.target.value,
                })
              }
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">URL del Poster</Form.Label>
            <Form.Control
              type="text"
              placeholder="https://..."
              value={newMovie.Poster}
              onChange={(e) =>
                setNewMovie({ ...newMovie, Poster: e.target.value })
              }
            />
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Check
              type="checkbox"
              label="¿Incluir subtítulos?"
              checked={newMovie.Subtitles}
              onChange={(e) =>
                setNewMovie({
                  ...newMovie,
                  Subtitles: e.target.checked,
                })
              }
            />
          </Form.Group>

          <Button
            variant="primary"
            type="submit"
            disabled={loading}
            className="w-100 py-2 fw-bold"
          >
            {loading ? "⏳ Creando..." : "✓ Crear Película"}
          </Button>
        </Form>
      </Card.Body>
    </Card>
  );
};
