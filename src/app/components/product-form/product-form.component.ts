import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CanComponentDeactivate } from '../../guards/auth.guard';
import { Product } from '../../models/store.models';
import { StoreService } from '../../services/store.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="page-card">
      <div class="page-header">
        <div>
          <p class="eyebrow">Simulação de cadastro</p>
          <h2>{{ isEditing() ? 'Editar produto' : 'Novo produto' }}</h2>
        </div>
      </div>

      <form [formGroup]="form" (ngSubmit)="submit()">
        <label for="title">Nome</label>
        <input id="title" formControlName="title" />

        <label for="price">Preço</label>
        <input id="price" type="number" formControlName="price" />

        <label for="description">Descrição</label>
        <textarea id="description" formControlName="description"></textarea>

        <label for="category">Categoria</label>
        <input id="category" formControlName="category" />

        <div class="actions">
          <button type="button" class="secondary" (click)="cancel()">Cancelar</button>
          <button type="submit">Salvar</button>
        </div>
      </form>
    </section>
  `,
  styleUrls: ['./product-form.component.css']
})
export class ProductFormComponent implements CanComponentDeactivate {
  private readonly storeService = inject(StoreService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);

  readonly isEditing = signal(false);
  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    price: [0, Validators.required],
    description: ['', Validators.required],
    category: ['', Validators.required]
  });

  private productId?: number;
  private originalValue = '';

  constructor() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.productId = Number(id);
      this.isEditing.set(true);
      const existing = this.storeService.products().find((item) => item.id === this.productId);
      if (existing) {
        this.form.patchValue({
          title: existing.title,
          price: existing.price,
          description: existing.description,
          category: existing.category.name
        });
        this.originalValue = JSON.stringify(this.form.getRawValue());
      }
    }
  }

  canDeactivate(): boolean {
    if (this.form.dirty && !this.form.valid) {
      return window.confirm('Há alterações não salvas. Deseja sair?');
    }
    return true;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const product: Product = {
      id: this.productId ?? Date.now(),
      title: this.form.value.title ?? '',
      price: Number(this.form.value.price ?? 0),
      description: this.form.value.description ?? '',
      category: {
        id: this.productId ?? Date.now(),
        name: this.form.value.category ?? 'Geral',
        image: ''
      },
      images: []
    };

    if (this.isEditing()) {
      this.storeService.updateProduct(product);
    } else {
      this.storeService.addProduct(product);
    }

    this.router.navigate(['/products']);
  }

  cancel(): void {
    this.router.navigate(['/products']);
  }
}
