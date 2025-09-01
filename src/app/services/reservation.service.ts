import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Reservation, CreateReservationRequest } from '../models/reservation.model';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly base = `${environment.apiUrl}/reservations`;
  constructor(private http: HttpClient) {}

  list(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.base);
  }

  create(payload: CreateReservationRequest): Observable<HttpResponse<void>> {
    return this.http.post<void>(this.base, payload, { observe: 'response' });
  }
}
