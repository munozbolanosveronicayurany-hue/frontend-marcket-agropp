import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { NavigationItem } from '../../dashboard.models';

@Component({
  selector: 'app-dashboard-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './dashboard-sidebar.component.html',
  styleUrls: ['./dashboard-sidebar.component.css']
})
export class DashboardSidebarComponent implements OnChanges {
  @Input({ required: true }) userName = '';
  @Input({ required: true }) items: readonly NavigationItem[] = [];
  @Input({ required: true }) currentRoute = '';
  @Output() logout = new EventEmitter<void>();

  expandedGroups: Record<string, boolean> = {};

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['items'] || changes['currentRoute']) {
      this.syncExpandedGroups();
    }
  }

  toggleGroup(label: string): void {
    this.expandedGroups = {
      ...this.expandedGroups,
      [label]: !this.expandedGroups[label]
    };
  }

  isGroupExpanded(item: NavigationItem): boolean {
    return !!this.expandedGroups[item.label];
  }

  isGroupActive(item: NavigationItem): boolean {
    return !!item.children?.some(child => this.matchesRoute(child.route));
  }

  hasChildren(item: NavigationItem): boolean {
    return !!item.children?.length;
  }

  private syncExpandedGroups(): void {
    const nextState: Record<string, boolean> = {};
    for (const item of this.items) {
      if (!item.children?.length) {
        continue;
      }
      const isActive = item.children.some(child => this.matchesRoute(child.route));
      nextState[item.label] = this.expandedGroups[item.label] ?? isActive;
      if (isActive) {
        nextState[item.label] = true;
      }
    }
    this.expandedGroups = nextState;
  }

  private matchesRoute(route?: string): boolean {
    return !!route && this.currentRoute.startsWith(route);
  }
}
