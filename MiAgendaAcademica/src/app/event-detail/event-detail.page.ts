import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
} from '@ionic/angular/standalone';

interface Event {
  id: string;
  title: string;
  description: string;
  dateTime: string;
  type: string;
  reminder: string;
}

@Component({
  selector: 'app-event-detail',
  templateUrl: './event-detail.page.html',
  styleUrls: ['./event-detail.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
    CommonModule,
    FormsModule,
  ],
})
export class EventDetailPage implements OnInit {
  event?: Event;

  constructor(private router: Router) {}

  ngOnInit() {
    // Simular datos de ejemplo como en el Figma
    this.event = {
      id: '1',
      title: 'Entrega: Informe Final',
      description: 'Entrega final del proyecto, incluir reporte y código.',
      dateTime: '2025-11-10T23:59:00',
      type: 'entrega',
      reminder: 'none',
    };
  }

  getFormattedDate(): string {
    if (!this.event?.dateTime) return '2025-11-10';

    const date = new Date(this.event.dateTime);
    return date.toISOString().split('T')[0]; // Formato YYYY-MM-DD
  }

  getFormattedTime(): string {
    if (!this.event?.dateTime) return '23:59';

    const date = new Date(this.event.dateTime);
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }

  editEvent() {
    // Navegar a la página de edición
    this.router.navigate(['/event-form'], {
      state: { event: this.event },
    });
  }

  deleteEvent() {
    if (this.event) {
      // Mostrar confirmación antes de eliminar
      if (confirm('¿Estás seguro de que quieres eliminar este evento?')) {
        console.log('Evento eliminado:', this.event.id);
        // Aquí iría la lógica para eliminar el evento
        // this.eventService.deleteEvent(this.event.id);
        this.router.navigate(['/home']);
      }
    }
  }

  shareEvent() {
    // Lógica para compartir el evento
    console.log('Compartir evento:', this.event);

    // Ejemplo de compartir usando Web Share API si está disponible
    if (navigator.share) {
      navigator.share({
        title: this.event?.title,
        text: this.event?.description,
        url: window.location.href,
      });
    } else {
      // Fallback para navegadores que no soportan Web Share API
      alert('Función de compartir no disponible en este navegador');
    }
  }
}
