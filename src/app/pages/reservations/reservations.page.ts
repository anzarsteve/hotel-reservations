import { Component, OnInit, signal, inject  } from '@angular/core';
import { NgIf, NgFor, CurrencyPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Reservation } from '../../models/reservation.model';
import { ReservationService } from '../../services/reservation.service';
import { Room } from '../../models/room.model';
import { RoomService } from '../../services/room.service';

// Material
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';


function toDateString(d: Date | null): string | null {
  if (!d) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

@Component({
  selector: 'app-reservations-page',
  standalone: true,
  imports: [
    NgIf, NgFor, ReactiveFormsModule, CurrencyPipe,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatSelectModule, MatDatepickerModule,
    MatNativeDateModule, MatTableModule, MatSnackBarModule, MatProgressSpinnerModule
  ],
  templateUrl: './reservations.page.html',
  styleUrls: ['./reservations.page.scss']
})
export class ReservationsPageComponent implements OnInit {
  reservations = signal<Reservation[]>([]);
  rooms = signal<Room[]>([]);
  loading = signal<boolean>(false);
  creating = signal<boolean>(false);
  displayedColumns = ['idReservation','customerName','checkInDate','checkOutDate','roomNumber','type','price','available'];

  private fb = inject(FormBuilder);

  form = this.fb.group({
    customerName: ['', [Validators.required, Validators.minLength(3)]],
    roomId: [null as number | null, [Validators.required]],
    checkIn: [null as Date | null, [Validators.required]],
    checkOut: [null as Date | null, [Validators.required]],
  });

  constructor(
    private resSvc: ReservationService,
    private roomSvc: RoomService,
    private sb: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.fetch();
    this.loadRooms();
  }

  private loadRooms(): void {
    this.roomSvc.list().subscribe({
      next: rs => this.rooms.set(rs.filter(r => r.available)),
      error: err => { console.error(err); this.sb.open('No se pudieron cargar habitaciones', 'Cerrar', { duration: 3000 }); }
    });
  }

  fetch(): void {
    this.loading.set(true);
    this.resSvc.list().subscribe({
      next: rs => { this.reservations.set(rs); this.loading.set(false); },
      error: err => { this.loading.set(false); this.sb.open('Error cargando reservas', 'Cerrar', { duration: 3000 }); console.error(err); }
    });
  }

  create(): void {
    if (this.form.invalid) return;

    const { customerName, roomId, checkIn, checkOut } = this.form.value;
    if (checkIn && checkOut && checkOut < checkIn) {
      this.sb.open('La fecha de salida no puede ser anterior a la entrada', 'Cerrar', { duration: 3000 });
      return;
    }
    const payload = {
      customerName: (customerName || '').trim(),
      checkInDate: toDateString(checkIn as Date),
      checkOutDate: toDateString(checkOut as Date),
      room: { idRoom: roomId as number }
    };

    this.creating.set(true);
    this.resSvc.create(payload as any).subscribe({
      next: resp => {
        this.creating.set(false);
        if (resp.status === 201 || resp.status === 200) {
          this.sb.open('Reserva creada', 'OK', { duration: 2000 });
          this.form.reset();
          this.fetch();
          this.loadRooms();
        } else {
          this.sb.open('Respuesta inesperada del servidor', 'Cerrar', { duration: 3000 });
        }
      },
      error: err => { this.creating.set(false); this.sb.open('No se pudo crear la reserva', 'Cerrar', { duration: 3000 }); console.error(err); }
    });
  }
}
