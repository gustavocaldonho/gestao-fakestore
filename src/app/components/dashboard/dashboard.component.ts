import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: `
    <div class="app-shell">
      <aside class="sidebar">
        <div>
          <p class="eyebrow">Platzi Fake Store</p>
          <h1>Gestão</h1>
        </div>

        <nav>
          <a routerLink="/products" routerLinkActive="active">Produtos</a>
          <a routerLink="/categories" routerLinkActive="active">Categorias</a>
        </nav>

        <div class="user-card">
          <p>{{ userName() }}</p>
          <button type="button" (click)="logout()">Sair</button>
        </div>
      </aside>

      <main class="content-area">
        <router-outlet />
      </main>
    </div>
  `,
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly userName = this.authService.currentUser;

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
