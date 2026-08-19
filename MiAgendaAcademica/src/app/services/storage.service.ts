import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private mem = new Map<string, string>();
  private plugin: any = null;
  private initialized = false;

  constructor() {
    this.init();
  }

  private async init() {
    if (this.initialized) return;
    this.initialized = true;
    try {
      const pkg = '@capacitor/storage';
      const mod = await import(/* webpackIgnore: true */ pkg);
      // @capacitor/storage exports Storage
      this.plugin = (mod as any).Storage || (mod as any);
      const keysRes = await this.plugin.keys();
      const keys = keysRes && keysRes.keys ? keysRes.keys : [];
      for (const k of keys) {
        try {
          const r = await this.plugin.get({ key: k });
          if (r && r.value != null) this.mem.set(k, r.value);
        } catch (e) {
          // ignore
        }
      }
    } catch (e) {
      // fallback to localStorage: copy everything to mem
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k) this.mem.set(k, localStorage.getItem(k) as string);
        }
      } catch (er) {
        // localStorage might not be available
      }
    }
  }

  get(key: string): string | null {
    if (this.mem.has(key)) return this.mem.get(key) as string;
    try {
      const v = localStorage.getItem(key);
      if (v != null) {
        // cache it for future
        this.mem.set(key, v);
        return v;
      }
    } catch (e) {
      // ignore
    }
    return null;
  }

  set(key: string, value: string) {
    this.mem.set(key, value);
    // persist async
    if (this.plugin) {
      this.plugin.set({ key, value }).catch(() => {});
    } else {
      try {
        localStorage.setItem(key, value);
      } catch (e) {
        // ignore
      }
    }
  }

  remove(key: string) {
    this.mem.delete(key);
    if (this.plugin) {
      this.plugin.remove({ key }).catch(() => {});
    } else {
      try {
        localStorage.removeItem(key);
      } catch (e) {}
    }
  }

  // Return all keys and values currently stored (snapshot)
  exportAll(): Record<string, string> {
    const out: Record<string, string> = {};
    for (const [k, v] of this.mem.entries()) {
      out[k] = v;
    }
    return out;
  }
}
