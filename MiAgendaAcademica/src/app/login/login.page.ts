import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonIcon,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { logoGoogle, logoApple } from 'ionicons/icons';
import { AuthService } from '../services/auth.service';
import { oauthConfig } from '../../environments/environment';

@Component({
  selector: 'app-login',
  templateUrl: '../login/login.page.html',
  styleUrls: ['./login.page.scss'],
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
    IonIcon,
    CommonModule,
    FormsModule,
  ],
})
export class LoginPage implements OnInit {
  email = '';
  password = '';

  constructor(private router: Router, private auth: AuthService) {
    addIcons({ logoGoogle, logoApple });
  }

  ngOnInit() {}

  ngAfterViewInit() {
    this.initGoogleIdentity();
  }

  goToHome() {
    this.router.navigate(['/home']);
  }

  goToRegister(event: Event) {
    event.preventDefault();
    this.router.navigate(['/register']);
  }

  async loginWithGoogle() {
    if (!oauthConfig.googleClientId) {
      alert('Google Client ID no configurado. Añádelo en environment.ts');
      return;
    }

    // Try to use Google Identity Services token client if available
    // This flow requests an ID token which contains the user's email.
    const g = (window as any).google;
    if (!g || !g.accounts || !g.accounts.oauth2) {
      // Fallback: use the credential API
      if (
        (window as any).google &&
        (window as any).google.accounts &&
        (window as any).google.accounts.id
      ) {
        (window as any).google.accounts.id.prompt();
        return;
      }
      // If no GSI oauth2 client available, open the OAuth consent screen
      // as a fallback using the authorize endpoint (will require a
      // redirect URI registered in Google Console).
      if (oauthConfig.googleAuthUri && oauthConfig.googleRedirectUri) {
        const params = new URLSearchParams({
          response_type: 'token',
          client_id: oauthConfig.googleClientId,
          redirect_uri: oauthConfig.googleRedirectUri,
          scope: 'openid email profile',
          include_granted_scopes: 'true',
        });
        const url = `${oauthConfig.googleAuthUri}?${params.toString()}`;
        window.open(url, '_blank');
        return;
      }
      alert('Google Identity no disponible en este entorno');
      return;
    }

    try {
      const client = g.accounts.oauth2.initTokenClient({
        client_id: oauthConfig.googleClientId,
        scope: 'openid email profile',
        callback: (resp: any) => {
          if (resp && resp.access_token) {
            // fetch userinfo
            fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${resp.access_token}` },
            })
              .then((r) => r.json())
              .then((info) => this.handleExternalLogin(info.email, info.name))
              .catch(() => alert('No se pudo obtener info de Google'));
          }
        },
      });
      client.requestAccessToken();
    } catch (e) {
      console.error(e);
      alert('Error iniciando flujo Google');
    }
  }

  async loginWithICloud() {
    if (!oauthConfig.appleClientId || !oauthConfig.appleRedirectUri) {
      alert('Apple Client ID/Redirect no configurado en environment.ts');
      return;
    }
    // Construct the Apple OAuth URL (web) and open in new window
    const params = new URLSearchParams({
      response_type: 'code id_token',
      client_id: oauthConfig.appleClientId,
      redirect_uri: oauthConfig.appleRedirectUri,
      scope: 'name email',
      response_mode: 'form_post',
    });
    const url = `https://appleid.apple.com/auth/authorize?${params.toString()}`;
    window.open(url, '_blank');
  }

  private handleExternalLogin(email: string, name?: string) {
    if (!email) {
      alert('No se recibió email del proveedor externo');
      return;
    }
    this.auth.loginOrCreateExternal(email, name);
    this.router.navigate(['/home']);
  }

  private initGoogleIdentity() {
    if (!oauthConfig.googleClientId) return;
    if (
      (window as any).google &&
      (window as any).google.accounts &&
      (window as any).google.accounts.id
    ) {
      // initialize credential client for one-tap
      (window as any).google.accounts.id.initialize({
        client_id: oauthConfig.googleClientId,
        callback: (response: any) => {
          try {
            // response.credential is a JWT id_token
            const parts = response.credential.split('.');
            const payload = JSON.parse(atob(parts[1]));
            this.handleExternalLogin(
              payload.email,
              payload.name || payload.given_name
            );
          } catch (e) {
            console.error('Invalid credential', e);
          }
        },
      });
      // Optionally render a button
      (window as any).google.accounts.id.renderButton(
        document.getElementById('google-signin-button'),
        { theme: 'outline', size: 'large' }
      );
    } else {
      // dynamically load script
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => this.initGoogleIdentity();
      document.head.appendChild(script);
    }
  }

  doLogin() {
    try {
      const user = this.auth.login(this.email, this.password);
      if (user) {
        this.router.navigate(['/home']);
      } else {
        alert('Credenciales inválidas');
      }
    } catch (e: any) {
      alert(e.message || 'Error al iniciar sesión');
    }
  }
}
