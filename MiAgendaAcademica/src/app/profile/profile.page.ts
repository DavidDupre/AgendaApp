import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { StorageService } from '../services/storage.service';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    CommonModule,
    FormsModule,
  ],
})
export class ProfilePage implements OnInit {
  name = '';
  email = '';
  showChangePassword = false;
  currentPassword = '';
  newPassword = '';
  constructor(
    private router: Router,
    private auth: AuthService,
    private storage: StorageService
  ) {}

  ngOnInit() {}

  ionViewWillEnter() {
    const user = this.auth.getCurrentUser();
    if (user) {
      this.name = user.name || '';
      this.email = user.email;
    }
  }

  logout() {
    // Mostrar confirmación antes de cerrar sesión
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
      // Aquí iría la lógica para cerrar sesión
      this.auth.logout();
    }
  }

  // Método para cambiar contraseña (podrías implementarlo)
  changePassword() {
    this.showChangePassword = true;
  }

  async submitChangePassword() {
    if (!this.currentPassword || !this.newPassword) {
      alert('Escribe la contraseña actual y la nueva');
      return;
    }
    const ok = this.auth.changePassword(this.currentPassword, this.newPassword);
    if (ok) {
      alert('Contraseña actualizada');
      this.showChangePassword = false;
      this.currentPassword = '';
      this.newPassword = '';
    } else {
      alert('La contraseña actual es incorrecta');
    }
  }

  // Método para toggle de notificaciones
  toggleNotifications() {
    // Lógica para cambiar estado de notificaciones
    console.log('Toggle notificaciones');
  }

  exportData() {
    try {
      const data = this.storage.exportAll();
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const now = new Date().toISOString().replace(/[:.]/g, '-');
      a.download = `miagenda-export-${now}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('Error exportando datos');
    }
  }
}
