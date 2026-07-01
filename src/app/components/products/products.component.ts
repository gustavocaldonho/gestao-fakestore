import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Product } from '../../models/store.models';
import { StoreService } from '../../services/store.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <section class="page-card">
      <div class="page-header">
        <div>
          <p class="eyebrow">Módulo de produtos</p>
          <h2>Listagem de produtos</h2>
        </div>
        <a class="primary-link" [routerLink]="['/products/new']">+ Novo produto</a>
      </div>

      <div class="filters">
        <input placeholder="Buscar por nome" [(ngModel)]="search" />
        <input placeholder="Filtrar por categoria" [(ngModel)]="categoryFilter" />
        <input type="number" placeholder="Preço mínimo" [(ngModel)]="minPrice" />
      </div>

      <div class="grid">
        @for (product of filteredProducts(); track product.id) {
          <article class="card">
            <img [src]="product.images[0]" [alt]="product.title" />
            <div class="card-body">
              <div class="title-row">
                <h3>{{ product.title }}</h3>
                <span class="pill">{{ product.category.name }}</span>
              </div>
              <p>{{ product.description }}</p>
              <div class="meta">
                <strong>R$ {{ product.price }}</strong>
                <div class="actions">
                  <a [routerLink]="['/products/edit', product.id]">Editar</a>
                  <button type="button" (click)="confirmDelete(product)">Excluir</button>
                </div>
              </div>
            </div>
          </article>
        }
      </div>
    </section>
  `,
  styleUrls: ['./products.component.css']
})
export class ProductsComponent {
  private readonly storeService = inject(StoreService);
  private readonly router = inject(Router);

  readonly products = this.storeService.products;
  readonly search = signal('');
  readonly categoryFilter = signal('');
  readonly minPrice = signal<number | null>(null);

  readonly filteredProducts = computed(() => {
    const term = this.search().toLowerCase();
    const category = this.categoryFilter().toLowerCase();
    const min = this.minPrice();

    return this.products().filter((product) => {
      const matchesText = product.title.toLowerCase().includes(term) || product.description.toLowerCase().includes(term);
      const matchesCategory = !category || product.category.name.toLowerCase().includes(category);
      const matchesPrice = min === null || product.price >= min;
      return matchesText && matchesCategory && matchesPrice;
    });
  });

  confirmDelete(product: Product): void {
    const shouldDelete = window.confirm(`Deseja simular a exclusão de ${product.title}?`);
    if (shouldDelete) {
      this.storeService.removeProduct(product.id);
      this.router.navigate(['/products']);
    }
  }
}
