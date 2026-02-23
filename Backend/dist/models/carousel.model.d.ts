export interface CarouselItem {
    id: string;
    title: string;
    subtitle: string;
    /**
     * URL pública de la imagen para dispositivos de escritorio.
     * Ejemplo: http://localhost:3000/uploads/carousel/image-123.jpg
     */
    desktopImageUrl: string;
    /**
     * URL pública de la imagen para dispositivos móviles (opcional).
     */
    mobileImageUrl?: string;
    /**
     * Enlace de destino al hacer clic en el banner.
     * Ejemplo: /movies/some-movie-id
     */
    link: string;
    /**
     * Número para determinar el orden de aparición en el carrusel.
     * Menor número = mayor prioridad.
     */
    order: number;
    /**
     * Indicador para mostrar u ocultar el item en el carrusel público.
     */
    isActive: boolean;
}
//# sourceMappingURL=carousel.model.d.ts.map