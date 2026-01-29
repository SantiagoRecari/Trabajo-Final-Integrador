import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Form, Button } from "react-bootstrap";
import { getMovies, getScreenings } from "../api/mockClient";

interface Movie {
  idMovie: number;
  name: string;
  description: string;
  length: number;
  genre: string;
  categorie: string;
  director: string;
  lenguage: string;
  subtitles: boolean;
  poster: string;
}

interface Screening {
  idScreening: number;
  date: string;
  start: string;
  end: string;
  ticketPrice: number;
}

export const Cartelera: React.FC<{
  onSelectScreening: (screening: Screening, movie: Movie) => void;
}> = ({ onSelectScreening }) => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [screenings, setScreenings] = useState<Screening[]>([]);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    const fetchMovies = async () => {
      const data = await getMovies();
      setMovies(data || []);
    };
    fetchMovies();
  }, []);

  useEffect(() => {
    if (selectedMovie) {
      const fetchScreenings = async () => {
        const data = await getScreenings();
        setScreenings(data || []);
      };
      fetchScreenings();
    }
  }, [selectedMovie]);

  const filtered = movies.filter(
    (m) => !filter || m.genre.toLowerCase().includes(filter.toLowerCase()),
  );

  return (
    <Container className="py-5 ">
      <h1 className="mb-4 fw-bold text-primary">🎬 Cartelera</h1>
      <Row className="mb-4 justify-content-center">
        <Col md={4}>
          <Form.Group>
            <Form.Label className="fw-bold">Filtrar por género</Form.Label>
            <Form.Control
              type="text"
              placeholder="Ingresa un género..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </Form.Group>
        </Col>
      </Row>

      {!selectedMovie ? (
        <Row className="justify-content-center">
          {filtered.map((m) => (
            <Col md={4} sm={6} xs={12} key={m.idMovie} className="mb-4">
              <Card
                className="h-100 shadow-sm border-0 cursor-pointer"
                onClick={() => setSelectedMovie(m)}
                style={{ cursor: "pointer", transition: "transform 0.2s" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.transform = "translateY(-5px)")
                }
                onMouseLeave={(e) => (e.currentTarget.style.transform = "none")}
              >
                <Card.Body>
                  <Card.Img
                    variant="top"
                    style={{ width: "100%", height: "300px" }}
                    src={m.poster}
                    alt={m.name}
                    className="mb-3"
                  />
                  <Card.Title className="fw-bold text-truncate">
                    {m.name}
                  </Card.Title>
                  <Card.Subtitle className="mb-2 text-muted">
                    📂 {m.genre}
                  </Card.Subtitle>
                  <p className="text-secondary">
                    <small>⏱️ {m.length} min</small>
                  </p>
                  <p className="text-secondary">
                    <small>{m.description}</small>
                  </p>
                  <p className="text-muted">
                    <small>Dirección: {m.director}</small>
                  </p>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      ) : (
        <div>
          <Button
            variant="outline-secondary"
            onClick={() => setSelectedMovie(null)}
            className="mb-4"
          >
            ← Volver a Cartelera
          </Button>
          <Row className="justify-content-center">
            <Col md={8}>
              <h2 className="fw-bold text-primary mb-3">
                {selectedMovie.name}
              </h2>
              <p className="lead text-muted">{selectedMovie.description}</p>
              <p>
                <strong>Director:</strong> {selectedMovie.director}
              </p>
              <p>
                <strong>Duración:</strong> {selectedMovie.length} minutos
              </p>
            </Col>
          </Row>

          <Row className="mt-5 justify-content-center">
            <Col>
              <h3 className="fw-bold text-primary mb-4">
                🕐 Horarios Disponibles
              </h3>
              <Row className="justify-content-center">
                {screenings.map((s) => (
                  <Col
                    md={3}
                    sm={6}
                    xs={12}
                    key={s.idScreening}
                    className="mb-3"
                  >
                    <Button
                      variant="primary"
                      className="w-100 py-3 fw-bold"
                      onClick={() => onSelectScreening(s, selectedMovie)}
                    >
                      <div>{new Date(s.start).toLocaleTimeString()}</div>
                      <small>💰 ${s.ticketPrice}</small>
                    </Button>
                  </Col>
                ))}
              </Row>
            </Col>
          </Row>
        </div>
      )}
    </Container>
  );
};
