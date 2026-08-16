import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';

import { User } from '../models/app.models';

export interface AdminUserPayload {
  nombre: string;
  correo: string;
  id_rol: number;
  estado: boolean;
  contrasena?: string;
}

@Injectable({ providedIn: 'root' })
export class AdminUserService {
  private readonly _users = signal<User[]>([]);

  readonly users = this._users.asReadonly();

  constructor(private http: HttpClient) {}

  loadUsers() {
    return this.http.get<User[]>('/api/auth/admin/users/').pipe(tap(users => this._users.set(users)));
  }

  createUser(payload: AdminUserPayload) {
    return this.http.post<User>('/api/auth/admin/users/', payload).pipe(tap(user => this.upsertUser(user)));
  }

  updateUser(userId: number, payload: Partial<AdminUserPayload>) {
    return this.http.patch<User>(`/api/auth/admin/users/${userId}/`, payload).pipe(tap(user => this.upsertUser(user)));
  }

  deleteUser(userId: number) {
    return this.http.delete<{ message: string }>(`/api/auth/admin/users/${userId}/`).pipe(tap(() => this.removeUser(userId)));
  }

  private upsertUser(user: User): void {
    this._users.update(current => {
      const index = current.findIndex(item => item.id === user.id);
      if (index === -1) {
        return [user, ...current];
      }
      const next = [...current];
      next[index] = user;
      return next;
    });
  }

  private removeUser(userId: number): void {
    this._users.update(current => current.filter(user => user.id !== userId));
  }
}