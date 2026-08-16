export interface Role {
  id: number;
  nombre_rol: string;
  permiso_grupo: string;
}

export interface User {
  id: number;
  nombre: string;
  correo: string;
  id_rol: number;
  estado: boolean;
  fecha_creacion: string;
}

export interface Category {
  id: number;
  nombre: string;
  estado: string;
}

export interface ProductPhoto {
  id: number;
  id_producto: number;
  url_archivo: string;
}

export interface Product {
  id: number;
  id_usuario: number;
  id_categoria: number;
  nombre: string;
  precio: number;
  stock: number;
  estado: string;
  categoria?: Category;
  fotos?: ProductPhoto[];
  // UI extras
  descripcion?: string;
  origen?: string;
  peso?: string;
  rating?: number;
}

export interface OrderDetail {
  id: number;
  id_orden: number;
  id_producto: number;
  nombre_producto?: string;
  cantidad: number;
  precio_unitario: number;
  subtotal?: number;
  id_descuento?: number;
  producto?: Product;
}

export interface Order {
  id: number;
  id_usuario: number;
  usuario_nombre?: string;
  usuario_correo?: string;
  fecha: string;
  estado: 'pendiente' | 'verificando' | 'pagado' | 'enviado' | 'entregado' | 'cancelado';
  comprobante_pago?: string;
  costo_envio?: number;
  subtotal?: number;
  total?: number;
  detalles?: OrderDetail[];
}

export interface OperationalCost {
  id: number;
  nombre: string;
  categoria: string;
  monto: number;
  fecha: string;
  descripcion?: string;
  estado: string;
}

export interface Transaction {
  id: number;
  id_orden: number;
  monto: number;
  estado: string;
  fecha_transaccion: string;
  tipo_transaccion: string;
}

export interface Discount {
  id: number;
  nombre: string;
  porcentaje: number;
  fecha_inicio: string;
  fecha_fin: string;
}

export interface CartItem {
  product: Product;
  cantidad: number;
}

export interface AuthResponse {
  access: string;
  refresh: string;
  user: User;
}
