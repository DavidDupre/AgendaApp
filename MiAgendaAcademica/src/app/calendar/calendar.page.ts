import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonIcon,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline } from 'ionicons/icons';
import { EventService, Event } from '../services/event.service';

@Component({
  selector: 'app-calendar',
  templateUrl: './calendar.page.html',
  styleUrls: ['./calendar.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonIcon,
    CommonModule,
    FormsModule,
  ],
})
export class CalendarPage implements OnInit {
  emptyHours: number[] = [6, 7, 8, 9, 11, 12, 13, 15, 17, 18, 19, 20, 21, 22];
  events: Event[] = [];

  constructor(private router: Router, private eventService: EventService) {
    addIcons({ addOutline });
  }

  ngOnInit() {}

  ionViewWillEnter() {
    this.eventService.loadEvents();
    this.events = this.eventService.getEvents();
  }

  goToEventForm() {
    this.router.navigate(['/event-form']);
  }

  onEventClick(event: any) {
    // Navegar al detalle del evento
    this.router.navigate(['/event-detail'], {
      state: { event },
    });
  }
}
