import { Room } from './room.model';

export interface Reservation {
  idReservation: number;
  customerName: string;
  checkInDate: string;  // YYYY-MM-DD
  checkOutDate: string; // YYYY-MM-DD
  room: Room;
}

export type CreateReservationRequest = {
  customerName: string;
  checkInDate: string;
  checkOutDate: string;
  room: { idRoom: number };
};
