import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Form, Button } from "react-bootstrap";
import { getMovies, getScreenings, getBanners } from "../api/mockClient"; // Importa getBanners
import { useParams, useNavigate } from "react-router-dom";
import HeroCarousel from "./HeroCarousel";
import type { IHeroCarouselItem } from "./HeroCarousel";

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
  movieId: number;
}

interface ICarouselBanner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  link: string;
  isActive: boolean;
  order: number;
}

export const Cartelera: React.FC<{
  onSelectScreening: (screening: Screening, movie: Movie) => void;
}> = ({ onSelectScreening }) => {
  const { idMovie } = useParams<{ idMovie?: string }>();
  const navigate = useNavigate();

  const [movies, setMovies] = useState<Movie[]>([]);
  const [allScreenings, setAllScreenings] = useState<Screening[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [screenings, setScreenings] = useState<Screening[]>([]);
  const [filter, setFilter] = useState("");
  const [carouselBanners, setCarouselBanners] = useState<ICarouselBanner[]>([]); // Nuevo estado para los banners del carrusel

  useEffect(() => {
    const fetchData = async () => {
      const moviesData = await getMovies();
      const screeningsData = await getScreenings();
      setMovies(moviesData || []);
      setAllScreenings(screeningsData || []);
      if (idMovie) {
        const movieFromUrl = moviesData.find(
          (m: Movie) => m.idMovie === Number(idMovie),
        );
        setSelectedMovie(movieFromUrl || null);
      }

      // Cargar banners del carrusel
      const bannersData = await getBanners();
      setCarouselBanners(bannersData || []);
    };
    fetchData();
  }, [idMovie]);

  useEffect(() => {
    if (selectedMovie) {
      const fetchScreenings = async () => {
        const data = await getScreenings(selectedMovie.idMovie);
        setScreenings(data || []);
      };
      fetchScreenings();
    } else {
      setScreenings([]);
    }
  }, [selectedMovie]);

  const moviesWithScreenings = movies.filter((m) =>
    allScreenings.some((s) => s.movieId === m.idMovie),
  );

  const filtered = moviesWithScreenings.filter(
    (m) => !filter || m.genre.toLowerCase().includes(filter.toLowerCase()),
  );

  const handleMovieClick = (movie: Movie) => {
    navigate(`/cartelera/${movie.idMovie}`);
  };

  const handleBackToCartelera = () => {
    navigate("/cartelera");
  };

  // Mapear los banners activos del estado a IHeroCarouselItem
  const activeCarouselItems: IHeroCarouselItem[] = carouselBanners
    .filter(banner => banner.isActive)
    .sort((a, b) => a.order - b.order) // Ordenar por el campo 'order'
    .map(banner => ({
      id: banner.id,
      title: banner.title,
      subtitle: banner.subtitle,
      backgroundImage: banner.imageUrl, // Usamos imageUrl como backgroundImage
      trailerLink: banner.link,
      infoLink: banner.link,
    }));

  return (
    <>
      {/* El Carousel ahora se renderiza ocupando el ancho completo en la parte superior */}
      <HeroCarousel items={activeCarouselItems} />

      <Container className="py-5">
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
            {filtered.map((m) => {
              const movieScreenings = allScreenings.filter(
                (s) => s.movieId === m.idMovie,
              );
              return (
                <Col md={4} sm={6} xs={12} key={m.idMovie} className="mb-4">
                  <Card
                    className="h-100 shadow-sm border-0"
                    onClick={() => handleMovieClick(m)}
                    style={{
                      cursor: "pointer",
                      transition: "transform 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.transform = "translateY(-5px)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.transform = "none")
                    }
                  >
                    <Card.Body>
                      <Card.Img
                        variant="top"
                        style={{
                          width: "100%",
                          height: "300px",
                          objectFit: "cover",
                        }}
                        src={m.poster}
                        alt={m.name}
                        className="mb-3 rounded"
                      />
                      <Card.Title className="fw-bold text-truncate">
                        {m.name}
                      </Card.Title>
                      <Card.Subtitle className="mb-2 text-muted">
                        📂 {m.genre}
                      </Card.Subtitle>
                      <p className="text-secondary mb-1">
                        <small>⏱️ {m.length} min</small>
                      </p>
                      <p
                        className="text-secondary mb-2"
                        style={{
                          display: "-webkit-box",
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        <small>{m.description}</small>
                      </p>
                      <p className="text-muted">
                        <small>Dirección: {m.director}</small>
                      </p>
                      <hr />
                      <div>
                        <p className="fw-bold text-primary mb-2">
                          Funciones disponibles:
                        </p>
                        <div className="d-flex flex-wrap gap-2">
                          {movieScreenings.map((s) => (
                            <span
                              key={s.idScreening}
                              className="badge bg-info text-dark"
                            >
                              {new Date(s.start).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          ))}
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              );
            })}
          </Row>
        ) : (
          <div className="animate__animated animate__fadeIn">
            <Button
              variant="outline-secondary"
              onClick={handleBackToCartelera}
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
                <h3 className="fw-bold text-primary mb-4 text-center">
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
                        className="w-100 py-3 fw-bold shadow-sm"
                        onClick={() => onSelectScreening(s, selectedMovie)}
                      >
                        <div className="fs-5 mb-1">
                          {new Date(s.start).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                        <small className="text-white-50">
                          🎟️ ${s.ticketPrice}
                        </small>
                      </Button>
                    </Col>
                  ))}
                </Row>
              </Col>
            </Row>
          </div>
        )}
      </Container>
    </>
  );
};
