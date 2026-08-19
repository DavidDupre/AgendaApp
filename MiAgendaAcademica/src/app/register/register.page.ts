import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
} from '@ionic/angular/standalone';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    CommonModule,
    FormsModule,
  ],
})
export class RegisterPage {
  email = '';
  password = '';
  name = '';

  constructor(private auth: AuthService, private router: Router) {}

  register() {
    try {
      const user = this.auth.register(this.email, this.password, this.name);
      alert('Cuenta creada correctamente. Iniciando sesión...');
      this.auth.login(user.email, this.password);
      this.router.navigate(['/home']);
    } catch (e: any) {
      alert(e.message || 'Error al crear la cuenta');
    }
  }

  goToLogin(event: Event) {
    event.preventDefault();
    this.router.navigate(['/login']);
  }
}
