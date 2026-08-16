import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Product, Category } from '../models/app.models';
import { tap } from 'rxjs/operators';

export interface AdminProductPayload {
  id_usuario: number;
  id_categoria: number;
  nombre: string;
  descripcion?: string;
  origen?: string;
  peso?: string;
  rating: number;
  precio: number;
  stock: number;
  estado: string;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly _products = signal<Product[]>([]);
  private readonly _categories = signal<Category[]>([]);

  readonly products   = this._products.asReadonly();
  readonly categories = this._categories.asReadonly();

  constructor(private http: HttpClient) {
    this.loadProducts().subscribe({ error: () => {} });
  }

  // Swap mocks for real API when backend is ready
  loadProducts() {
    return this.http.get<Product[]>('/api/products/').pipe(
      tap(list => this._products.set(list))
    );
  }

  loadAdminProducts() {
    return this.http.get<Product[]>('/api/admin/products/').pipe(tap(list => this._products.set(list)));
  }

  createProduct(payload: AdminProductPayload) {
    return this.http.post<Product>('/api/admin/products/', payload).pipe(tap(product => this.upsertProduct(product)));
  }

  updateProduct(productId: number, payload: Partial<AdminProductPayload>) {
    return this.http.patch<Product>(`/api/admin/products/${productId}/`, payload).pipe(tap(product => this.upsertProduct(product)));
  }

  deleteProduct(productId: number) {
    return this.http.delete<{ message: string }>(`/api/admin/products/${productId}/`).pipe(tap(() => this.removeProduct(productId)));
  }

  loadCategories() {
    return this.http.get<Category[]>('/api/categories/').pipe(tap(list => this._categories.set(list)));
  }

  private upsertProduct(product: Product): void {
    this._products.update(current => {
      const index = current.findIndex(item => item.id === product.id);
      if (index === -1) {
        return [product, ...current];
      }
      const next = [...current];
      next[index] = product;
      return next;
    });
  }

  private removeProduct(productId: number): void {
    this._products.update(current => current.filter(product => product.id !== productId));
  }
}
