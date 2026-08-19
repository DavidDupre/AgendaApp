import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { EventService } from '../services/event.service';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonDatetime,
  IonButton,
  IonText,
  IonIcon,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { calendarOutline } from 'ionicons/icons';

interface Event {
  id: string;
  title: string;
  type: string;
  dateTime: string;
  reminder: string;
}

@Component({
  selector: 'app-event-form',
  templateUrl: './event-form.page.html',
  styleUrls: ['./event-form.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonItem,
    IonLabel,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonDatetime,
    IonButton,
    IonText,
    IonIcon,
    CommonModule,
    FormsModule,
  ],
})
export class EventFormPage implements OnInit {
  @ViewChild('dateTimePicker') dateTimePicker!: IonDatetime;

  event: Partial<Event> = {
    title: '',
    type: 'clase',
    reminder: 'none',
    dateTime: new Date().toISOString(),
  };
  showPicker = false;

  constructor(private router: Router, private eventService: EventService) {
    addIcons({ calendarOutline });
  }

  ngOnInit() {}

  ngAfterViewInit() {
    // ensure default dateTime is ISO string
    if (!this.event.dateTime) this.event.dateTime = new Date().toISOString();
  }

  openDateTimePicker() {
    try {
      (this.dateTimePicker as any).open();
    } catch (e) {
      try {
        // fallback: focus underlying element
        const el: any =
          (this.dateTimePicker as any).el ||
          (this.dateTimePicker as any).nativeElement;
        el && el.click && el.click();
      } catch (er) {
        console.warn('No se pudo abrir el selector de fecha');
      }
    }
  }

  togglePicker() {
    this.showPicker = !this.showPicker;
  }

  getFormattedDateTime(): string {
    if (!this.event.dateTime) {
      return 'Seleccionar fecha y hora';
    }

    const date = new Date(this.event.dateTime);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  saveEvent() {
    if (this.event.title && this.event.type && this.event.dateTime) {
      const newEvent: Event = {
        id: Date.now().toString(),
        title: this.event.title,
        type: this.event.type,
        dateTime: this.event.dateTime,
        reminder: this.event.reminder || 'none',
      };

      this.eventService.addEvent(newEvent as any);
      // ensure events persisted
      this.eventService.loadEvents();
      console.log('Evento guardado:', newEvent);
      this.router.navigate(['/home']);
    }
  }

  cancel() {
    this.router.navigate(['/home']);
  }
}
