import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CanComponentDeactivate } from '../../guards/auth.guard';
import { Category } from '../../models/store.models';
import { StoreService } from '../../services/store.service';

@Component({
  selector: 'app-category-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="page-card">
      <div class="page-header">
        <div>
          <p class="eyebrow">Simulação de cadastro</p>
          <h2>{{ isEditing() ? 'Editar categoria' : 'Nova categoria' }}</h2>
        </div>
      </div>

      <form [formGroup]="form" (ngSubmit)="submit()">
        <label for="name">Nome</label>
        <input id="name" formControlName="name" />

        <label for="image">Imagem</label>
        <input id="image" formControlName="image" />

        <div class="actions">
          <button type="button" class="secondary" (click)="cancel()">Cancelar</button>
          <button type="submit">Salvar</button>
        </div>
      </form>
    </section>
  `,
  styleUrls: ['./category-form.component.css']
})
export class CategoryFormComponent implements CanComponentDeactivate {
  private readonly storeService = inject(StoreService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);

  readonly isEditing = signal(false);
  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    image: ['', Validators.required]
  });

  private categoryId?: number;

  constructor() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.categoryId = Number(id);
      this.isEditing.set(true);
      const existing = this.storeService.categories().find((item) => item.id === this.categoryId);
      if (existing) {
        this.form.patchValue({ name: existing.name, image: existing.image });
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

    const category: Category = {
      id: this.categoryId ?? Date.now(),
      name: this.form.value.name ?? '',
      image: this.form.value.image ?? ''
    };

    if (this.isEditing()) {
      this.storeService.updateCategory(category);
    } else {
      this.storeService.addCategory(category);
    }

    this.router.navigate(['/categories']);
  }

  cancel(): void {
    this.router.navigate(['/categories']);
  }
}
