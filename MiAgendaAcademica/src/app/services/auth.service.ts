import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { StorageService } from './storage.service';

export interface User {
  id: string;
  email: string;
  password: string;
  name?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private usersKey = 'users';
  private currentUserKey = 'currentUser';
  private currentUser: User | null = null;

  constructor(private router: Router, private storage: StorageService) {
    const raw = this.storage.get(this.currentUserKey);
    this.currentUser = raw ? JSON.parse(raw) : null;
  }

  private saveUsers(users: User[]) {
    this.storage.set(this.usersKey, JSON.stringify(users));
  }

  private readUsers(): User[] {
    const raw = this.storage.get(this.usersKey);
    return raw ? JSON.parse(raw) : [];
  }

  register(email: string, password: string, name?: string): User {
    const users = this.readUsers();
    if (users.find((u) => u.email === email)) {
      throw new Error('El email ya está registrado');
    }
    const user: User = { id: Date.now().toString(), email, password, name };
    users.push(user);
    this.saveUsers(users);
    // log the user in after registration
    this.currentUser = user;
    this.storage.set(this.currentUserKey, JSON.stringify(user));
    return user;
  }

  login(email: string, password: string): User | null {
    const users = this.readUsers();
    const user =
      users.find((u) => u.email === email && u.password === password) || null;
    this.currentUser = user;
    if (user) {
      this.storage.set(this.currentUserKey, JSON.stringify(user));
    }
    return user;
  }

  logout() {
    this.currentUser = null;
    this.storage.remove(this.currentUserKey);
    this.router.navigate(['/login']);
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  changePassword(currentPassword: string, newPassword: string): boolean {
    if (!this.currentUser) return false;
    // If stored user has empty password (external provider), allow change without checking
    if (
      this.currentUser.password &&
      this.currentUser.password !== currentPassword
    ) {
      return false;
    }
    const users = this.readUsers();
    const idx = users.findIndex((u) => u.id === this.currentUser!.id);
    if (idx === -1) return false;
    users[idx].password = newPassword;
    this.saveUsers(users);
    // update currentUser and persisted currentUser
    this.currentUser = users[idx];
    this.storage.set(this.currentUserKey, JSON.stringify(this.currentUser));
    return true;
  }

  // Create or login a user from an external provider (email-based).
  loginOrCreateExternal(email: string, name?: string): User {
    const users = this.readUsers();
    let user = users.find((u) => u.email === email);
    if (!user) {
      user = { id: Date.now().toString(), email, password: '', name };
      users.push(user);
      this.saveUsers(users);
    }
    this.currentUser = user;
    this.storage.set(this.currentUserKey, JSON.stringify(user));
    return user;
  }
}
