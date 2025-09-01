import { Routes } from '@angular/router';
import { RoomsPageComponent } from './pages/rooms/rooms.page';
import { ReservationsPageComponent } from './pages/reservations/reservations.page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'rooms' },
  { path: 'rooms', component: RoomsPageComponent },
  { path: 'reservations', component: ReservationsPageComponent },
  { path: '**', redirectTo: 'rooms' }
];
