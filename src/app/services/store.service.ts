import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of } from 'rxjs';
import { Category, Product } from '../models/store.models';

@Injectable({ providedIn: 'root' })
export class StoreService {
  readonly products = signal<Product[]>([]);
  readonly categories = signal<Category[]>([]);

  private readonly fallbackProducts: Product[] = [
    {
      id: 1,
      title: 'Notebook Aura',
      price: 4799,
      description: 'Notebook potente para trabalho e estudo.',
      category: { id: 1, name: 'Eletrônicos', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=500&q=80' },
      images: ['https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=500&q=80']
    },
    {
      id: 2,
      title: 'Cadeira Ergonômica',
      price: 1249,
      description: 'Conforto e suporte ideal para longas jornadas.',
      category: { id: 2, name: 'Home Office', image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=500&q=80' },
      images: ['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=500&q=80']
    }
  ];

  private readonly fallbackCategories: Category[] = [
    { id: 1, name: 'Eletrônicos', image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=500&q=80' },
    { id: 2, name: 'Home Office', image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=500&q=80' },
    { id: 3, name: 'Moda', image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=500&q=80' }
  ];

  constructor(private readonly http: HttpClient) {
    this.loadInitialData();
  }

  loadInitialData(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadProducts(): void {
    this.http
      .get<any[]>('https://api.escuelajs.co/api/v1/products')
      .pipe(
        map((items) => items.slice(0, 8).map((item) => this.mapProduct(item))),
        catchError(() => of(this.fallbackProducts))
      )
      .subscribe((products) => this.products.set(products));
  }

  loadCategories(): void {
    this.http
      .get<any[]>('https://api.escuelajs.co/api/v1/categories')
      .pipe(
        map((items) => items.slice(0, 6).map((item) => ({ id: item.id, name: item.name, image: item.image }))),
        catchError(() => of(this.fallbackCategories))
      )
      .subscribe((categories) => this.categories.set(categories));
  }

  addProduct(product: Product): void {
    this.products.update((items) => [product, ...items]);
  }

  updateProduct(product: Product): void {
    this.products.update((items) => items.map((item) => (item.id === product.id ? product : item)));
  }

  removeProduct(id: number): void {
    this.products.update((items) => items.filter((item) => item.id !== id));
  }

  addCategory(category: Category): void {
    this.categories.update((items) => [category, ...items]);
  }

  updateCategory(category: Category): void {
    this.categories.update((items) => items.map((item) => (item.id === category.id ? category : item)));
  }

  removeCategory(id: number): void {
    this.categories.update((items) => items.filter((item) => item.id !== id));
  }

  private mapProduct(item: any): Product {
    return {
      id: item.id,
      title: item.title ?? item.name,
      price: item.price ?? 0,
      description: item.description ?? 'Produto da Fake Store',
      category: {
        id: item.category?.id ?? 1,
        name: item.category?.name ?? 'Geral',
        image: item.category?.image ?? item.images?.[0] ?? ''
      },
      images: item.images ?? ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=500&q=80']
    };
  }
}
