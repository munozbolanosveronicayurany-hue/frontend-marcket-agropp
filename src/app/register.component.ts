import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ToastController } from '@ionic/angular/standalone';

@Component({ selector: 'app-register', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterModule], templateUrl: './register.component.html', styleUrls: ['./register.component.css'] })
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private toastController = inject(ToastController);
  private http = inject(HttpClient);
  submitted = false;
  showPassword = false;
  registerForm = this.fb.group({ name: ['', [Validators.required, Validators.minLength(3)]], email: ['', [Validators.required, Validators.email]], password: ['', [Validators.required, Validators.minLength(8)]] });
  get name() { return this.registerForm.get('name'); }
  get email() { return this.registerForm.get('email'); }
  get password() { return this.registerForm.get('password'); }

  onSubmit(): void {
    this.submitted = true;
    if (this.registerForm.invalid) return;
    this.http.post('/api/auth/register/', { nombre: this.name?.value, correo: this.email?.value, contrasena: this.password?.value }).subscribe({
      next: async () => {
        const toast = await this.toastController.create({ message: 'Cuenta creada correctamente. Ya puedes iniciar sesión.', duration: 2200, color: 'success', position: 'top' });
        await toast.present(); this.registerForm.reset(); this.submitted = false; await this.router.navigate(['/login']);
      },
      error: async ({ error }) => {
        this.submitted = false;
        const toast = await this.toastController.create({ message: error?.error ?? 'No fue posible crear la cuenta.', duration: 2600, color: 'danger', position: 'top' });
        await toast.present();
      }
    });
  }
}
