import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="auth-shell">
      <div class="auth-card">
        <div class="auth-hero">
          <p class="eyebrow">FAKE STORE</p>
          <h1>Gestão inteligente de produtos</h1>
          <p>Acesse o painel para organizar categorias, produtos e fluxos de aprovação.</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <label for="email">E-mail</label>
          <input id="email" type="email" formControlName="email" placeholder="seu@email.com" />

          <label for="password">Senha</label>
          <input id="password" type="password" formControlName="password" placeholder="••••••••" />

          <button type="submit" [disabled]="form.invalid">Entrar</button>
          <p class="hint">Use qualquer e-mail e senha para simular o login JWT.</p>
          @if (errorMessage()) {
            <p class="error">{{ errorMessage() }}</p>
          }
        </form>
      </div>
    </section>
  `,
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(4)]]
  });
  readonly errorMessage = signal('');

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.authService.login(this.form.value.email ?? '', this.form.value.password ?? '').subscribe({
      next: () => this.router.navigate(['/products']),
      error: () => this.errorMessage.set('Não foi possível autenticar. Tente novamente.')
    });
  }
}
