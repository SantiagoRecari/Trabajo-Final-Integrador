import React from "react";
interface CheckoutFormProps {
    userId: number;
    screeningId: number;
    selectedSeats: number[];
    onSuccess: () => void;
}
export declare const CheckoutForm: React.FC<CheckoutFormProps>;
export declare const SuccessPage: React.FC;
export declare const SeatSelectionCart: React.FC;
export declare const usePayment: () => {
    loading: any;
    error: any;
    createPreference: any;
    getReservationStatus: any;
    cancelReservation: any;
};
export declare const CheckoutWithHook: React.FC;
export declare const useReservationStatus: (reservationId: number | null, pollInterval?: number) => {
    reservation: any;
    loading: any;
    isApproved: boolean;
};
export declare const PaymentCheckPage: React.FC;
export declare const validateCheckout: (userId: number, screeningId: number, seatIds: number[]) => string[];
export declare const API: {
    baseUrl: string;
    mercadopago: {
        publicKey: string;
        mode: string;
    };
} | {
    baseUrl: string;
    mercadopago: {
        publicKey: string;
        mode: string;
    };
};
export {};
//# sourceMappingURL=FRONTEND_INTEGRATION_EXAMPLES.d.ts.map