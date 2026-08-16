import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ToastController } from '@ionic/angular/standalone';
import { AuthService } from './core/services/auth.service';

@Component({ selector: 'app-login', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterModule], templateUrl: './login.component.html', styleUrls: ['./login.component.css'] })
export class LoginComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private toastController = inject(ToastController);
  private auth = inject(AuthService);
  submitted = false;
  showPassword = false;
  loginForm = this.fb.group({ email: ['', [Validators.required, Validators.email]], password: ['', [Validators.required, Validators.minLength(6)]] });
  get email() { return this.loginForm.get('email'); }
  get password() { return this.loginForm.get('password'); }

  onSubmit(): void {
    this.submitted = true;
    if (this.loginForm.invalid) return;
    this.auth.login(this.email?.value ?? '', this.password?.value ?? '').subscribe({
      next: async ({ user }) => {
        const toast = await this.toastController.create({ message: 'Inicio de sesión exitoso.', duration: 2200, color: 'success', position: 'top' });
        await toast.present(); this.loginForm.reset(); this.submitted = false;
        await this.router.navigate([user.id_rol === 1 ? '/dashboard/home' : '/app/home']);
      },
      error: async ({ error }) => {
        this.submitted = false;
        const toast = await this.toastController.create({ message: error?.error ?? 'No fue posible iniciar sesión.', duration: 2600, color: 'danger', position: 'top' });
        await toast.present();
      }
    });
  }
}
