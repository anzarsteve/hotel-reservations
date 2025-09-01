import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CreateRoomRequest, Room } from '../models/room.model';

@Injectable({ providedIn: 'root' })
export class RoomService {
  private readonly base = `${environment.apiUrl}/rooms`;
  constructor(private http: HttpClient) {}

  list(): Observable<Room[]> {
    return this.http.get<Room[]>(this.base);
  }

  create(payload: CreateRoomRequest): Observable<HttpResponse<void>> {
    return this.http.post<void>(this.base, payload, { observe: 'response' });
  }

  toggleAvailability(idRoom: number): Observable<HttpResponse<void>> {
    return this.http.put<void>(`${this.base}/${idRoom}`, {}, { observe: 'response' });
  }
}
