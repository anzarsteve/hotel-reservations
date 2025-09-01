import { Component, OnInit, signal, inject  } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { NgIf, NgFor, CurrencyPipe } from '@angular/common';
import { Room, CreateRoomRequest } from '../../models/room.model';
import { RoomService } from '../../services/room.service';

// Material
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-rooms-page',
  standalone: true,
  imports: [
    NgIf, NgFor, ReactiveFormsModule, CurrencyPipe,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatTableModule,
    MatSnackBarModule, MatProgressSpinnerModule
  ],
  templateUrl: './rooms.page.html',
  styleUrls: ['./rooms.page.scss']
})
export class RoomsPageComponent implements OnInit {
  rooms = signal<Room[]>([]);
  loading = signal<boolean>(false);
  creating = signal<boolean>(false);
  displayedColumns = ['idRoom','number','type','price','available','actions'];

  private fb = inject(FormBuilder);

  form = this.fb.group({
    number: ['', [Validators.required]],
    type: ['', [Validators.required]],
    price: [null as number | null, [Validators.required, Validators.min(0)]],
  });

  constructor(private roomSvc: RoomService, private sb: MatSnackBar) {}

  ngOnInit(): void { this.fetch(); }

  fetch(): void {
    this.loading.set(true);
    this.roomSvc.list().subscribe({
      next: rs => { this.rooms.set(rs); this.loading.set(false); },
      error: err => { this.loading.set(false); this.sb.open('Error cargando habitaciones', 'Cerrar', { duration: 3000 }); console.error(err); }
    });
  }

  create(): void {
    if (this.form.invalid) return;
    this.creating.set(true);
    const payload = this.form.value as CreateRoomRequest;
    this.roomSvc.create(payload).subscribe({
      next: resp => {
        this.creating.set(false);
        if (resp.status === 201 || resp.status === 200) {
          this.sb.open('Habitación registrada', 'OK', { duration: 2000 });
          this.form.reset();
          this.fetch();
        } else {
          this.sb.open('Respuesta inesperada del servidor', 'Cerrar', { duration: 3000 });
        }
      },
      error: err => { this.creating.set(false); this.sb.open('No se pudo registrar', 'Cerrar', { duration: 3000 }); console.error(err); }
    });
  }

  toggle(room: Room): void {
    this.roomSvc.toggleAvailability(room.idRoom).subscribe({
      next: resp => {
        if (resp.status === 200) {
          const updated = this.rooms().map(r => r.idRoom === room.idRoom ? { ...r, available: !r.available } : r);
          this.rooms.set(updated);
          this.sb.open('Estado actualizado', 'OK', { duration: 2000 });
        } else {
          this.sb.open('Respuesta inesperada al actualizar', 'Cerrar', { duration: 3000 });
        }
      },
      error: err => { this.sb.open('No se pudo actualizar el estado', 'Cerrar', { duration: 3000 }); console.error(err); }
    });
  }
}
