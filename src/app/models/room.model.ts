export interface Room {
  idRoom: number;
  number: string;
  type: string;
  price: number;
  available: boolean;
}

export type CreateRoomRequest = {
  number: string | number;
  type: string;
  price: number;
};
