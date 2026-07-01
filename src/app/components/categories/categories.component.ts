import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Category } from '../../models/store.models';
import { StoreService } from '../../services/store.service';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <section class="page-card">
      <div class="page-header">
        <div>
          <p class="eyebrow">Módulo de categorias</p>
          <h2>Listagem de categorias</h2>
        </div>
        <a class="primary-link" [routerLink]="['/categories/new']">+ Nova categoria</a>
      </div>

      <div class="filters">
        <input placeholder="Buscar categoria" [(ngModel)]="search" />
        <select [(ngModel)]="sortOrder">
          <option value="name">Ordenar por nome</option>
          <option value="recent">Mais recentes</option>
        </select>
      </div>

      <div class="grid">
        @for (category of filteredCategories(); track category.id) {
          <article class="card">
            <img [src]="category.image" [alt]="category.name" />
            <div class="card-body">
              <div class="title-row">
                <h3>{{ category.name }}</h3>
                <span class="pill">#{{ category.id }}</span>
              </div>
              <div class="actions">
                <a [routerLink]="['/categories/edit', category.id]">Editar</a>
                <button type="button" (click)="confirmDelete(category)">Excluir</button>
              </div>
            </div>
          </article>
        }
      </div>
    </section>
  `,
  styleUrls: ['./categories.component.css']
})
export class CategoriesComponent {
  private readonly storeService = inject(StoreService);

  readonly categories = this.storeService.categories;
  readonly search = signal('');
  readonly sortOrder = signal<'name' | 'recent'>('name');

  readonly filteredCategories = computed(() => {
    const term = this.search().toLowerCase();
    const filtered = this.categories().filter((category) => category.name.toLowerCase().includes(term));

    return this.sortOrder() === 'recent'
      ? filtered.slice().reverse()
      : filtered.slice().sort((a, b) => a.name.localeCompare(b.name));
  });

  confirmDelete(category: Category): void {
    const shouldDelete = window.confirm(`Deseja simular a exclusão de ${category.name}?`);
    if (shouldDelete) {
      this.storeService.removeCategory(category.id);
    }
  }
}
