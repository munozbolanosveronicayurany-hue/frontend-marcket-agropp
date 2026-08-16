import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, signal, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastController } from '@ionic/angular/standalone';

import { AdminProductPayload, ProductService } from '../../core/services/product.service';
import { Product } from '../../core/models/app.models';

@Component({
  selector: 'app-dashboard-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './dashboard-products.component.html',
  styleUrls: ['./dashboard-products.component.css']
})
export class DashboardProductsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  constructor(
    private readonly productSvc: ProductService,
    private readonly toastController: ToastController
  ) {}

  readonly products = signal<Product[]>([]);
  readonly categories = computed(() => this.productSvc.categories());
  readonly editingId = signal<number | null>(null);
  readonly isSubmitting = signal(false);

  readonly form = this.fb.group({
    id_usuario: [1, [Validators.required, Validators.min(1)]],
    id_categoria: [1, [Validators.required, Validators.min(1)]],
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    descripcion: [''],
    origen: [''],
    peso: [''],
    rating: [0, [Validators.required, Validators.min(0), Validators.max(5)]],
    precio: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    estado: ['activo', [Validators.required]]
  });

  ngOnInit(): void {
    this.refresh();
    this.productSvc.loadCategories().subscribe({ error: () => {} });
  }

  refresh(): void {
    this.productSvc.loadAdminProducts().subscribe({
      next: list => this.products.set(list),
      error: async ({ error }) => {
        await this.toastController.create({ message: error?.error ?? 'No fue posible cargar productos.', duration: 1800, color: 'danger', position: 'top' }).then(toast => toast.present());
      }
    });
  }

  startCreate(): void {
    this.editingId.set(null);
    this.form.reset({ id_usuario: 1, id_categoria: 1, nombre: '', descripcion: '', origen: '', peso: '', rating: 0, precio: 0, stock: 0, estado: 'activo' });
  }

  edit(product: Product): void {
    this.editingId.set(product.id);
    this.form.patchValue({
      id_usuario: product.id_usuario,
      id_categoria: product.id_categoria,
      nombre: product.nombre,
      descripcion: product.descripcion ?? '',
      origen: product.origen ?? '',
      peso: product.peso ?? '',
      rating: product.rating ?? 0,
      precio: product.precio,
      stock: product.stock,
      estado: product.estado
    });
  }

  async save(): Promise<void> {
    if (this.form.invalid || this.isSubmitting()) return;
    this.isSubmitting.set(true);
    const value = this.form.getRawValue();
    const payload: AdminProductPayload = {
      id_usuario: Number(value.id_usuario ?? 1),
      id_categoria: Number(value.id_categoria ?? 1),
      nombre: value.nombre ?? '',
      descripcion: value.descripcion ?? '',
      origen: value.origen ?? '',
      peso: value.peso ?? '',
      rating: Number(value.rating ?? 0),
      precio: Number(value.precio ?? 0),
      stock: Number(value.stock ?? 0),
      estado: value.estado ?? 'activo'
    };

    const request$ = this.editingId() ? this.productSvc.updateProduct(this.editingId() as number, payload) : this.productSvc.createProduct(payload);
    request$.subscribe({
      next: async () => {
        await this.presentToast(this.editingId() ? 'Producto actualizado.' : 'Producto creado.', 'success');
        this.refresh();
        this.startCreate();
        this.isSubmitting.set(false);
      },
      error: async ({ error }) => {
        await this.presentToast(error?.error ?? 'No fue posible guardar el producto.', 'danger');
        this.isSubmitting.set(false);
      }
    });
  }

  async remove(product: Product): Promise<void> {
    if (!window.confirm(`¿Eliminar el producto ${product.nombre}?`)) return;
    this.productSvc.deleteProduct(product.id).subscribe({
      next: async () => {
        await this.presentToast('Producto eliminado.', 'success');
        this.refresh();
      },
      error: async ({ error }) => {
        await this.presentToast(error?.error ?? 'No fue posible eliminar el producto.', 'danger');
      }
    });
  }

  categoryName(idCategoria: number): string {
    return this.categories().find(category => category.id === idCategoria)?.nombre ?? `Categoría ${idCategoria}`;
  }

  private async presentToast(message: string, color: 'success' | 'danger'): Promise<void> {
    const toast = await this.toastController.create({ message, duration: 1800, color, position: 'top' });
    await toast.present();
  }
}
