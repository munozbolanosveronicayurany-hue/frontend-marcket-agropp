import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastController } from '@ionic/angular/standalone';

import { AdminUserService } from '../../core/services/admin-user.service';
import { AuthService } from '../../core/services/auth.service';
import { OrderService, OrderCreatePayload, OrderUpdatePayload } from '../../core/services/order.service';
import { ProductService } from '../../core/services/product.service';
import { Order, Product } from '../../core/models/app.models';

@Component({
  selector: 'app-dashboard-orders',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './dashboard-orders.component.html',
  styleUrls: ['./dashboard-orders.component.css']
})
export class DashboardOrdersComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly orderSvc = inject(OrderService);
  private readonly productSvc = inject(ProductService);
  private readonly userSvc = inject(AdminUserService);
  private readonly auth = inject(AuthService);
  private readonly toastController = inject(ToastController);

  readonly orders = computed(() => this.orderSvc.orders());
  readonly products = computed(() => this.productSvc.products().filter(product => product.estado === 'activo'));
  readonly users = computed(() => this.userSvc.users().filter(user => user.estado));
  readonly selected = signal<Order | null>(null);
  readonly editingId = signal<number | null>(null);
  readonly isSubmitting = signal(false);
  readonly isLoading = signal(false);
  readonly isLoadingOrder = signal(false);
  readonly currentUserId = computed(() => this.auth.user()?.id ?? 1);
  readonly defaultShipping = 5000;
  readonly selectedDetails = computed(() => this.selected()?.detalles ?? []);
  readonly totalOrders = computed(() => this.orders().length);
  readonly pendingOrders = computed(() => this.orders().filter(order => ['pendiente', 'verificando'].includes(order.estado)).length);
  readonly totalRevenue = computed(() => this.orders().reduce((sum, order) => sum + this.totalOrder(order), 0));

  readonly form = this.fb.group({
    id_usuario: [1, [Validators.required, Validators.min(1)]],
    estado: ['pendiente' as Order['estado'], [Validators.required]],
    comprobante_pago: [''],
    costo_envio: [this.defaultShipping, [Validators.required, Validators.min(0)]],
    items: this.fb.array([this.createLine()])
  });

  ngOnInit(): void {
    this.productSvc.loadProducts().subscribe({ error: () => {} });
    this.userSvc.loadUsers().subscribe({ error: async ({ error }) => this.presentToast(error?.error ?? 'No fue posible cargar usuarios.', 'danger') });
    this.resetForm();
    this.refresh();
  }

  refresh(): void {
    this.isLoading.set(true);
    this.orderSvc.loadOrders().subscribe({
      next: orders => {
        const currentSelection = this.selected();
        if (currentSelection) {
          this.selected.set(orders.find(order => order.id === currentSelection.id) ?? null);
        }
      },
      error: async ({ error }) => {
        await this.presentToast(error?.error ?? 'No fue posible cargar las órdenes.', 'danger');
      },
      complete: () => this.isLoading.set(false)
    });
  }

  get itemsArray(): FormArray {
    return this.form.get('items') as FormArray;
  }

  addLine(productId = this.defaultProductId(), quantity = 1): void {
    this.itemsArray.push(this.createLine(productId, quantity));
  }

  removeLine(index: number): void {
    if (this.itemsArray.length === 1) {
      this.itemsArray.at(0).patchValue({ id_producto: this.defaultProductId(), cantidad: 1 });
      return;
    }
    this.itemsArray.removeAt(index);
  }

  lineProduct(index: number): Product | undefined {
    const productId = Number(this.itemsArray.at(index).get('id_producto')?.value);
    return this.products().find(product => product.id === productId);
  }

  lineSubtotal(index: number): number {
    const product = this.lineProduct(index);
    const quantity = Number(this.itemsArray.at(index).get('cantidad')?.value || 0);
    return (product?.precio ?? 0) * quantity;
  }

  subtotal(): number {
    return this.itemsArray.controls.reduce((sum, _, index) => sum + this.lineSubtotal(index), 0);
  }

  shipping(): number {
    return Number(this.form.get('costo_envio')?.value ?? 0);
  }

  total(): number {
    return this.subtotal() + this.shipping();
  }

  startCreate(): void {
    this.editingId.set(null);
    this.selected.set(null);
    this.resetForm();
  }

  selectOrder(order: Order): void {
    this.selected.set(order);
  }

  startEdit(order: Order): void {
    this.isLoadingOrder.set(true);
    this.orderSvc.loadOrder(order.id).subscribe({
      next: fullOrder => {
        this.editingId.set(fullOrder.id);
        this.selected.set(fullOrder);
        this.fillForm(fullOrder);
        this.isLoadingOrder.set(false);
      },
      error: async ({ error }) => {
        await this.presentToast(error?.error ?? 'No fue posible cargar el detalle de la orden.', 'danger');
        this.isLoadingOrder.set(false);
      }
    });
  }

  cancelEdit(): void {
    this.startCreate();
  }

  async save(): Promise<void> {
    if (this.form.invalid || this.isSubmitting()) return;
    this.isSubmitting.set(true);

    const payload = this.form.getRawValue();
    const items = this.collectItems();
    if (!items.length) {
      await this.presentToast('Selecciona al menos un producto para la orden.', 'warning');
      this.isSubmitting.set(false);
      return;
    }

    if (this.editingId() !== null) {
      const updatePayload: OrderUpdatePayload = {
        estado: payload.estado as Order['estado'],
        comprobante_pago: payload.comprobante_pago ?? '',
        costo_envio: Number(payload.costo_envio ?? this.defaultShipping),
        items
      };
      this.orderSvc.updateOrder(this.editingId() as number, updatePayload).subscribe({
        next: async order => {
          this.selected.set(order);
          await this.presentToast('Orden actualizada correctamente.', 'success');
          this.startCreate();
          this.refresh();
          this.isSubmitting.set(false);
        },
        error: async ({ error }) => {
          await this.presentToast(error?.error ?? 'No fue posible actualizar la orden.', 'danger');
          this.isSubmitting.set(false);
        }
      });
      return;
    }

    const createPayload: OrderCreatePayload = {
      id_usuario: Number(payload.id_usuario ?? this.currentUserId()),
      costo_envio: Number(payload.costo_envio ?? this.defaultShipping),
      items
    };

    this.orderSvc.createOrder(createPayload).subscribe({
      next: async order => {
        this.selected.set(order);
        await this.presentToast('Orden creada correctamente.', 'success');
        this.startCreate();
        this.refresh();
        this.isSubmitting.set(false);
      },
      error: async ({ error }) => {
        await this.presentToast(error?.error ?? 'No fue posible crear la orden.', 'danger');
        this.isSubmitting.set(false);
      }
    });
  }

  async remove(order: Order): Promise<void> {
    if (!window.confirm(`¿Eliminar la orden #${order.id}?`)) return;
    this.orderSvc.deleteOrder(order.id).subscribe({
      next: async () => {
        this.refresh();
        if (this.selected()?.id === order.id) this.selected.set(null);
        if (this.editingId() === order.id) this.startCreate();
        await this.presentToast('Orden eliminada correctamente.', 'success');
      },
      error: async ({ error }) => {
        await this.presentToast(error?.error ?? 'No fue posible eliminar la orden.', 'danger');
      }
    });
  }

  totalOrder(order: Order): number {
    return order.total ?? ((order.subtotal ?? 0) + (order.costo_envio ?? 0));
  }

  subtotalOrder(order: Order): number {
    return order.subtotal ?? order.detalles?.reduce((sum, detail) => sum + (detail.subtotal ?? detail.precio_unitario * detail.cantidad), 0) ?? 0;
  }

  orderItemsCount(order: Order): number {
    return order.detalles?.reduce((sum, detail) => sum + detail.cantidad, 0) ?? 0;
  }

  userLabel(userId: number): string {
    const user = this.users().find(item => item.id === userId);
    return user ? `${user.nombre} · ${user.correo}` : `Usuario ${userId}`;
  }

  lineUnitPrice(index: number): number {
    return this.lineProduct(index)?.precio ?? 0;
  }

  lineStock(index: number): number {
    return this.lineProduct(index)?.stock ?? 0;
  }

  productHint(): string {
    return this.products().slice(0, 6).map(product => `${product.id}=${product.nombre}`).join(' · ');
  }

  statusLabel(status: Order['estado']): string {
    return {
      pendiente: 'Pendiente',
      verificando: 'Verificando',
      pagado: 'Pagado',
      enviado: 'Enviado',
      entregado: 'Entregado',
      cancelado: 'Cancelado'
    }[status];
  }

  private collectItems(): { id_producto: number; cantidad: number }[] {
    return this.itemsArray.controls
      .map(control => ({
        id_producto: Number(control.get('id_producto')?.value),
        cantidad: Number(control.get('cantidad')?.value)
      }))
      .filter(item => Number.isFinite(item.id_producto) && item.id_producto > 0 && Number.isFinite(item.cantidad) && item.cantidad > 0);
  }

  private createLine(productId = this.defaultProductId(), quantity = 1) {
    return this.fb.group({
      id_producto: [productId, [Validators.required, Validators.min(1)]],
      cantidad: [quantity, [Validators.required, Validators.min(1)]]
    });
  }

  private fillForm(order: Order): void {
    while (this.itemsArray.length) {
      this.itemsArray.removeAt(0);
    }
    for (const detail of order.detalles ?? []) {
      this.itemsArray.push(this.createLine(detail.id_producto, detail.cantidad));
    }
    if (!this.itemsArray.length) {
      this.addLine();
    }
    this.form.patchValue({
      id_usuario: order.id_usuario,
      estado: order.estado,
      comprobante_pago: order.comprobante_pago ?? '',
      costo_envio: order.costo_envio ?? this.defaultShipping
    });
  }

  private defaultProductId(): number {
    return this.products()[0]?.id ?? 1;
  }

  private resetForm(): void {
    while (this.itemsArray.length) {
      this.itemsArray.removeAt(0);
    }
    this.itemsArray.push(this.createLine());
    this.form.reset({
      id_usuario: this.currentUserId(),
      estado: 'pendiente',
      comprobante_pago: '',
      costo_envio: this.defaultShipping
    });
  }

  private async presentToast(message: string, color: 'success' | 'warning' | 'danger'): Promise<void> {
    const toast = await this.toastController.create({ message, duration: 1800, color, position: 'top' });
    await toast.present();
  }
}
