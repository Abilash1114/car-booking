import { AfterViewInit, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../services/auth.service';
declare function mobilemenu():any;
declare function stickey():any;
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements AfterViewInit{

  readonly currentUser = this.authService.currentUser;

  constructor(private authService: AuthService) {}

  ngAfterViewInit(): void {
    mobilemenu();
    stickey();
  }

  signOut(): void {
    this.authService.signOut();
  }

  closeMobileMenu(): void {
    const mobileNav = document.getElementById('mobile_nav');
    if (mobileNav) {
      mobileNav.style.display = 'none';
    }
  }

  scrollTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

}
