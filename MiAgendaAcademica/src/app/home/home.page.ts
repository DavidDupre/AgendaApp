import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonFabButton,
  IonIcon,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add, calendar, person } from 'ionicons/icons';
import { EventService } from '../services/event.service';
import { AuthService } from '../services/auth.service';
import { StorageService } from '../services/storage.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonFabButton,
    IonIcon,
  ],
})
export class HomePage {
  upcoming: any[] = [];
  private eventsSub: any;
  // Mini-calendar state
  calendarWeeks: Array<Array<{ day: number | null; dateIso?: string }>> = [];
  calendarLabel = '';
  calendarYear = 0;
  calendarMonth = 0; // 0-based
  selectedDateIso: string | null = null;
  constructor(
    private router: Router,
    private eventService: EventService,
    private auth: AuthService
  ) {
    addIcons({ add, calendar, person });
    this.eventService.loadEvents();
    this.eventsSub = this.eventService
      .events$()
      .subscribe(() => this.loadUpcoming());
    this.initCalendar();
  }

  ionViewWillEnter() {
    this.eventService.loadEvents();
  }

  loadUpcoming() {
    const events = this.eventService.getEvents() || [];
    const now = Date.now();
    const grace = 60 * 1000; // include events up to 1 minute in the past to avoid missing just-saved items
    // Debug: show count
    console.log('[HomePage] loadUpcoming eventsCount=', events.length);
    const mapped = events.map((e: any) => ({
      ...e,
      ts: e.dateTime ? new Date(e.dateTime).getTime() : Infinity,
    }));
    // Show the next 5 events sorted by timestamp
    const sorted = mapped.sort((a: any, b: any) => a.ts - b.ts).slice(0, 5);
    this.upcoming = sorted;
    // rebuild calendar marks when events change
    this.buildCalendar(this.calendarYear, this.calendarMonth);
  }

  initCalendar() {
    const d = new Date();
    this.calendarYear = d.getFullYear();
    this.calendarMonth = d.getMonth();
    this.buildCalendar(this.calendarYear, this.calendarMonth);
  }

  buildCalendar(year: number, month: number) {
    this.calendarLabel = new Date(year, month, 1).toLocaleString('es-ES', {
      month: 'long',
      year: 'numeric',
    });
    const first = new Date(year, month, 1);
    const startWeekday = first.getDay(); // 0 Sun .. 6 Sat
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const weeks: any[] = [];
    let week: any[] = [];
    // Fill leading nulls
    for (let i = 0; i < startWeekday; i++) week.push({ day: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      week.push({ day: d, dateIso: date.toISOString().slice(0, 10) });
      if (week.length === 7) {
        weeks.push(week);
        week = [];
      }
    }
    // Trailing nulls
    if (week.length > 0) {
      while (week.length < 7) week.push({ day: null });
      weeks.push(week);
    }
    this.calendarWeeks = weeks;
  }

  prevMonth() {
    if (this.calendarMonth === 0) {
      this.calendarMonth = 11;
      this.calendarYear -= 1;
    } else this.calendarMonth -= 1;
    this.buildCalendar(this.calendarYear, this.calendarMonth);
  }

  nextMonth() {
    if (this.calendarMonth === 11) {
      this.calendarMonth = 0;
      this.calendarYear += 1;
    } else this.calendarMonth += 1;
    this.buildCalendar(this.calendarYear, this.calendarMonth);
  }

  hasEventOn(dateIso?: string) {
    if (!dateIso) return false;
    const events = this.eventService.getEvents() || [];
    return events.some((e: any) => (e.dateTime || '').slice(0, 10) === dateIso);
  }

  selectDay(dateIso?: string) {
    // toggle selection if same date clicked
    if (this.selectedDateIso === dateIso) {
      this.selectedDateIso = null;
      this.loadUpcoming();
      return;
    }
    this.selectedDateIso = dateIso || null;
    if (this.selectedDateIso) {
      // filter upcoming to the selected day
      const events = this.eventService.getEvents() || [];
      const filtered = events
        .map((e: any) => ({
          ...e,
          ts: e.dateTime ? new Date(e.dateTime).getTime() : Infinity,
        }))
        .filter(
          (e: any) => (e.dateTime || '').slice(0, 10) === this.selectedDateIso
        )
        .sort((a: any, b: any) => a.ts - b.ts);
      this.upcoming = filtered;
    } else {
      this.loadUpcoming();
    }
  }

  ngOnDestroy() {
    try {
      this.eventsSub &&
        this.eventsSub.unsubscribe &&
        this.eventsSub.unsubscribe();
    } catch (e) {}
  }

  goToCalendar() {
    this.router.navigate(['/calendar']);
  }

  addTask() {
    this.router.navigate(['/event-form']);
  }

  goToProfile() {
    this.router.navigate(['/profile']);
  }
}
