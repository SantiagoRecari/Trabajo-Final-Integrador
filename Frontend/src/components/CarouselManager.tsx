import React, { useState, useEffect } from "react";
import { Button, Modal, Form, Table, Image, InputGroup } from "react-bootstrap";
import { motion, AnimatePresence } from "framer-motion";
import { Edit, Trash2, PlusCircle, Image as ImageIcon } from "lucide-react";
import HeroCarousel from "./HeroCarousel";
import type { IHeroCarouselItem } from "./HeroCarousel";
import { getBanners, updateBanners } from "../api/mockClient";
import "./CarouselManager.css";

// Interface para el banner del carrusel
interface ICarouselBanner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  link: string;
  isActive: boolean;
}

const CarouselManager: React.FC = () => {
  const [banners, setBanners] = useState<ICarouselBanner[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [currentBanner, setCurrentBanner] = useState<ICarouselBanner | null>(
    null,
  );
  const [formState, setFormState] = useState<
    Omit<ICarouselBanner, "id"> & { imageFile: File | null }
  >({
    title: "",
    subtitle: "",
    imageUrl: "",
    link: "",
    isActive: false,
    imageFile: null,
  });
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    const fetchBanners = async () => {
      const data = await getBanners();
      setBanners(data || []);
    };
    fetchBanners();
  }, []);

  useEffect(() => {
    if (formState.imageFile) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(formState.imageFile);
    } else if (formState.imageUrl) {
      setImagePreviewUrl(formState.imageUrl);
    } else {
      setImagePreviewUrl(null);
    }
  }, [formState.imageFile, formState.imageUrl]);

  const handleClose = () => {
    setShowModal(false);
    setCurrentBanner(null);
    setFormState({
      title: "",
      subtitle: "",
      imageUrl: "",
      link: "",
      isActive: false,
      imageFile: null,
    });
    setImagePreviewUrl(null);
  };
  const handleShow = () => setShowModal(true);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    setFormState((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFormState((prev) => ({ ...prev, imageFile: file, imageUrl: "" })); // Clear imageUrl if file is selected
    } else {
      setFormState((prev) => ({ ...prev, imageFile: null }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let updatedBanners;
    if (currentBanner) {
      // Update existing banner
      updatedBanners = banners.map((banner) =>
        banner.id === currentBanner.id
          ? {
              ...banner,
              ...formState,
              imageUrl: formState.imageFile
                ? imagePreviewUrl || ""
                : formState.imageUrl,
            }
          : banner,
      );
    } else {
      // Add new banner
      const newBanner: ICarouselBanner = {
        ...formState,
        id: String(banners.length + 1), // Simple ID generation
        imageUrl: formState.imageFile
          ? imagePreviewUrl || ""
          : formState.imageUrl,
      };
      updatedBanners = [...banners, newBanner];
    }
    setBanners(updatedBanners);
    await updateBanners(updatedBanners);
    handleClose();
  };

  const handleEdit = (banner: ICarouselBanner) => {
    setCurrentBanner(banner);
    setFormState({
      title: banner.title,
      subtitle: banner.subtitle,
      imageUrl: banner.imageUrl,
      link: banner.link,
      isActive: banner.isActive,
      imageFile: null,
    });
    handleShow();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar este banner?")) {
      const updatedBanners = banners.filter((banner) => banner.id !== id);
      setBanners(updatedBanners);
      await updateBanners(updatedBanners);
    }
  };

  const activeCarouselItems: IHeroCarouselItem[] = banners
    .filter((banner) => banner.isActive)
    .map((banner) => ({
      id: banner.id,
      title: banner.title,
      subtitle: banner.subtitle,
      backgroundImage: banner.imageUrl,
      trailerLink: banner.link,
      infoLink: banner.link,
    }));

  return (
    <div className="carousel-manager p-4">
      <div className="mb-5">
        <h2 className="mb-4">Previsualización del Carrusel Activo</h2>
        <HeroCarousel items={activeCarouselItems} />
      </div>

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Gestión de Cartelera Hero</h2>
        <Button
          variant="primary"
          onClick={() => {
            setCurrentBanner(null);
            handleShow();
          }}
        >
          <PlusCircle className="me-2" size={18} /> Añadir Nuevo Banner
        </Button>
      </div>

      <Table striped bordered hover responsive className="carousel-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Título</th>
            <th>Subtítulo</th>
            <th>Imagen</th>
            <th>Link</th>
            <th>Activo</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {banners.map((banner) => (
            <tr key={banner.id}>
              <td>{banner.id}</td>
              <td>{banner.title}</td>
              <td>{banner.subtitle}</td>
              <td>
                <Image
                  src={banner.imageUrl}
                  thumbnail
                  style={{ width: "100px", height: "50px", objectFit: "cover" }}
                />
              </td>
              <td>{banner.link}</td>
              <td>{banner.isActive ? "Sí" : "No"}</td>
              <td>
                <Button
                  variant="outline-info"
                  size="sm"
                  className="me-2"
                  onClick={() => handleEdit(banner)}
                >
                  <Edit size={16} />
                </Button>
                <Button
                  variant="outline-danger"
                  size="sm"
                  onClick={() => handleDelete(banner.id)}
                >
                  <Trash2 size={16} />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <AnimatePresence>
        {showModal && (
          <Modal show={showModal} onHide={handleClose} centered size="lg">
            <motion.div
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              transition={{ duration: 0.3 }}
              className="modal-content-wrapper" // A wrapper for Framer Motion to animate
            >
              <Modal.Header closeButton>
                <Modal.Title>
                  {currentBanner ? "Editar Banner" : "Añadir Nuevo Banner"}
                </Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3" controlId="formTitle">
                    <Form.Label>Título</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Introduce el título del banner"
                      name="title"
                      value={formState.title}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3" controlId="formSubtitle">
                    <Form.Label>Subtítulo</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Introduce el subtítulo"
                      name="subtitle"
                      value={formState.subtitle}
                      onChange={handleChange}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3" controlId="formImageUrl">
                    <Form.Label>URL de Imagen</Form.Label>
                    <InputGroup>
                      <Form.Control
                        type="text"
                        placeholder="O pega una URL de imagen"
                        name="imageUrl"
                        value={formState.imageUrl}
                        onChange={handleChange}
                        disabled={!!formState.imageFile} // Disable if file is selected
                      />
                    </InputGroup>
                    <Form.Text className="text-muted">
                      Si seleccionas un archivo, la URL de imagen será ignorada.
                    </Form.Text>
                  </Form.Group>

                  <Form.Group controlId="formImageFile" className="mb-3">
                    <Form.Label>Subir Imagen</Form.Label>
                    <Form.Control
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3" controlId="formLink">
                    <Form.Label>Link de Destino</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Ej: /peliculas/id-pelicula"
                      name="link"
                      value={formState.link}
                      onChange={handleChange}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3" controlId="formIsActive">
                    <Form.Check
                      type="checkbox"
                      label="Activo"
                      name="isActive"
                      checked={formState.isActive}
                      onChange={handleChange}
                    />
                  </Form.Group>

                  {(formState.title ||
                    formState.subtitle ||
                    imagePreviewUrl) && (
                    <div className="real-time-preview mb-4 p-3 border rounded">
                      <h5>Previsualización del Banner:</h5>
                      <div className="preview-card position-relative overflow-hidden rounded">
                        {imagePreviewUrl ? (
                          <Image
                            src={imagePreviewUrl}
                            fluid
                            className="preview-image"
                            alt="Previsualización del banner"
                          />
                        ) : (
                          <div className="d-flex align-items-center justify-content-center bg-light text-muted w-100 h-100 preview-placeholder">
                            <ImageIcon size={48} />
                            <span className="ms-2">Sin Imagen</span>
                          </div>
                        )}
                        <div className="preview-overlay position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-end p-3 text-white">
                          <h4 className="mb-1">
                            {formState.title || "Título de Ejemplo"}
                          </h4>
                          <p className="mb-0">
                            {formState.subtitle || "Subtítulo de Ejemplo"}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="d-flex justify-content-end">
                    <Button
                      variant="secondary"
                      onClick={handleClose}
                      className="me-2"
                    >
                      Cancelar
                    </Button>
                    <Button variant="primary" type="submit">
                      {currentBanner ? "Guardar Cambios" : "Añadir Banner"}
                    </Button>
                  </div>
                </Form>
              </Modal.Body>
            </motion.div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CarouselManager;
