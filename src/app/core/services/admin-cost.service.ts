import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';

import { OperationalCost } from '../models/app.models';

export interface AdminCostPayload {
  nombre: string;
  categoria: string;
  monto: number;
  fecha?: string;
  descripcion?: string;
  estado: string;
}

@Injectable({ providedIn: 'root' })
export class AdminCostService {
  private readonly _costs = signal<OperationalCost[]>([]);

  readonly costs = this._costs.asReadonly();

  constructor(private http: HttpClient) {}

  loadCosts() {
    return this.http.get<OperationalCost[]>('/api/admin/costs/').pipe(tap(costs => this._costs.set(costs)));
  }

  createCost(payload: AdminCostPayload) {
    return this.http.post<OperationalCost>('/api/admin/costs/', payload).pipe(tap(cost => this.upsertCost(cost)));
  }

  updateCost(costId: number, payload: Partial<AdminCostPayload>) {
    return this.http.patch<OperationalCost>(`/api/admin/costs/${costId}/`, payload).pipe(tap(cost => this.upsertCost(cost)));
  }

  deleteCost(costId: number) {
    return this.http.delete<{ message: string }>(`/api/admin/costs/${costId}/`).pipe(tap(() => this.removeCost(costId)));
  }

  private upsertCost(cost: OperationalCost): void {
    this._costs.update(current => {
      const index = current.findIndex(item => item.id === cost.id);
      if (index === -1) {
        return [cost, ...current];
      }
      const next = [...current];
      next[index] = cost;
      return next;
    });
  }

  private removeCost(costId: number): void {
    this._costs.update(current => current.filter(cost => cost.id !== costId));
  }
}