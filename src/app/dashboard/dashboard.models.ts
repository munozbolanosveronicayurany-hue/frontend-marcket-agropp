export interface MetricCard {
  readonly title: string;
  readonly value: string;
  readonly helper: string;
  readonly icon: string;
  readonly tone: 'mint' | 'aqua' | 'teal' | 'amber' | 'orange';
}

export interface NavigationItem {
  readonly label: string;
  readonly icon: string;
  readonly route?: string;
  readonly children?: readonly NavigationItem[];
}

export interface Order {
  readonly id: string;
  readonly customer: string;
  readonly total: string;
  readonly date: string;
}

export interface Product {
  readonly name: string;
  readonly variety: string;
  readonly weight: string;
  readonly cost: string;
  readonly eta: string;
}

export interface CostItem {
  readonly label: string;
  readonly value: string;
  readonly color: string;
}
