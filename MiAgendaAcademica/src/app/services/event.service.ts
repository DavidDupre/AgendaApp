import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { StorageService } from './storage.service';

export interface Event {
  id: string;
  title: string;
  description?: string;
  date?: string; // YYYY-MM-DD
  time?: string; // HH:MM
  dateTime?: string; // ISO string
  type: string;
}

@Injectable({ providedIn: 'root' })
export class EventService {
  private events: Event[] = [];
  private storageKeyPrefix = 'events_';
  private eventsSubject = new BehaviorSubject<Event[]>([]);

  constructor(private auth: AuthService, private storage: StorageService) {}

  events$(): Observable<Event[]> {
    return this.eventsSubject.asObservable();
  }

  private getKey(): string {
    const user = this.auth.getCurrentUser();
    return this.storageKeyPrefix + (user ? user.id : 'anon');
  }

  getEvents(): Event[] {
    return this.events;
  }

  getEvent(id: string): Event | undefined {
    return this.events.find((e) => e.id === id);
  }

  addEvent(event: Event) {
    this.events.push(event);
    this.saveEvents();
    this.eventsSubject.next(this.events.slice());
  }

  updateEvent(event: Event) {
    const idx = this.events.findIndex((e) => e.id === event.id);
    if (idx > -1) {
      this.events[idx] = event;
      this.saveEvents();
      this.eventsSubject.next(this.events.slice());
    }
  }

  deleteEvent(id: string) {
    this.events = this.events.filter((e) => e.id !== id);
    this.saveEvents();
    this.eventsSubject.next(this.events.slice());
  }

  loadEvents() {
    const key = this.getKey();
    const data = this.storage.get(key);
    if (data) {
      try {
        const parsed = JSON.parse(data) as any[];
        this.events = (parsed || []).map((it) => this.normalizeEvent(it));
        this.eventsSubject.next(this.events.slice());
        return;
      } catch (e) {
        this.events = [];
        return;
      }
    }

    // Migration: check legacy key 'events' (older versions used a single key)
    const legacy = this.storage.get('events');
    if (legacy) {
      try {
        const parsed = JSON.parse(legacy) as any[];
        const migrated = (parsed || []).map((it) => this.normalizeEvent(it));
        this.events = migrated;
        // persist under the new per-user key
        this.saveEvents();
        this.eventsSubject.next(this.events.slice());
        return;
      } catch (e) {
        this.events = [];
        return;
      }
    }

    this.events = [];
    this.eventsSubject.next(this.events.slice());
  }

  private normalizeEvent(it: any) {
    const e = { ...it } as any;
    // Try normalize existing dateTime
    if (e.dateTime && typeof e.dateTime === 'string') {
      let dstr = e.dateTime;
      if (dstr.indexOf(' ') > -1 && dstr.indexOf('T') === -1) {
        dstr = dstr.replace(' ', 'T');
      }
      const dt = new Date(dstr);
      if (!isNaN(dt.getTime())) {
        e.dateTime = dt.toISOString();
        return e;
      }
    }

    // Try compose from date + time
    if (e.date && e.time) {
      let combined = `${e.date}T${e.time}`;
      combined = combined.replace(' ', 'T');
      const dt = new Date(combined);
      if (!isNaN(dt.getTime())) {
        e.dateTime = dt.toISOString();
        return e;
      }
    }

    // fallback: set to now
    e.dateTime = new Date().toISOString();
    return e;
  }

  saveEvents() {
    const key = this.getKey();
    this.storage.set(key, JSON.stringify(this.events));
    // ensure observers get latest
    this.eventsSubject.next(this.events.slice());
  }
}
