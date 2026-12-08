import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Breadcrumb, BreadcrumbItem, ToastHost } from '@org/ui';
import { LoginService, SessionService } from '@org/auth-service';
import { LanguageEnum, LanguageService } from '@org/shared-i18n';
import { ThemeService } from '@org/theme';
import {
  EllipsisVertical,
  Flower2,
  Languages,
  LogOut,
  LucideAngularModule,
  Moon,
  Sun,
  User,
} from 'lucide-angular';
import { filter, map, merge, startWith } from 'rxjs';
import { AdminBreadcrumbService } from './admin-breadcrumb.service';
import {
  ADMIN_NAV_ITEMS,
  PROFILE_ROUTE,
  LOGIN_ROUTE,
  ROSE_LOGO,
  storefrontHomeUrl,
  ADMIN_ACCOUNT_ROUTES,
  AdminRoute,
  SECTION_LABELS,
} from './admin-nav';

@Component({
  selector: 'app-admin-layout',
  imports: [
    NgTemplateOutlet,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    TranslatePipe,
    LucideAngularModule,
    ToastHost,
    Breadcrumb,
  ],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block h-dvh w-full',
    '(document:keydown.escape)': 'closeMenus()',
  },
})
export class AdminLayout {
  private readonly session = inject(SessionService);
  private readonly loginService = inject(LoginService);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly breadcrumbs = inject(AdminBreadcrumbService);
  protected readonly language = inject(LanguageService);

  protected readonly navItems = ADMIN_NAV_ITEMS;
  /** Bottom bar on mobile: two links, the preview button, then the other two. */
  protected readonly navStart = ADMIN_NAV_ITEMS.slice(0, 2);
  protected readonly navEnd = ADMIN_NAV_ITEMS.slice(2);

  protected readonly logo = ROSE_LOGO;
  protected readonly storefrontHome = storefrontHomeUrl(window.location);
  protected readonly profileRoute = ADMIN_ACCOUNT_ROUTES.PROFILE;

  protected readonly icons = { EllipsisVertical, Flower2, Languages, LogOut, Moon, Sun, User };

  private readonly themeService = inject(ThemeService);
  protected readonly isDark = computed(() => this.themeService.theme() === 'dark');

  protected readonly user = this.session.user;
  protected readonly fullName = computed(() => {
    const user = this.user();
    return user ? `${user.firstName} ${user.lastName}`.trim() : '';
  });
  protected readonly initials = computed(() => {
    const user = this.user();
    return user ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase() : '';
  });

  protected readonly userMenuOpen = signal(false);
  protected readonly mobileMenuOpen = signal(false);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.url),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  private readonly i18nTick = toSignal(
    merge(this.translate.onLangChange, this.translate.onTranslationChange).pipe(startWith(null)),
    { initialValue: null },
  );

  protected readonly crumbs = computed<BreadcrumbItem[]>(() => {
    this.i18nTick();
    const t = (key: string): string => this.translate.instant(key);

    const segments = this.url().split(/[?#]/)[0].split('/').filter(Boolean);
    const start = segments.findIndex((segment) => segment in SECTION_LABELS);
    const dashboard = t(SECTION_LABELS[AdminRoute.Overview]);

    if (start < 0 || segments[start] === AdminRoute.Overview) {
      return [{ label: dashboard }];
    }

    const prefix = segments.slice(0, start);
    const href = (...parts: string[]) => '/' + [...prefix, ...parts].join('/');

    const rest = segments.slice(start);
    const [section, second, third] = rest;

    const items: BreadcrumbItem[] = [
      { label: dashboard, value: href(AdminRoute.Overview) },
      {
        label: t(SECTION_LABELS[section]),
        value: rest.length > 1 ? href(section) : undefined,
      },
    ];

    if (section === AdminRoute.Products) {
      if (second === 'add') {
        items.push({ label: t('ADMIN.PRODUCTS.FORM.ADD_TITLE') });
      } else if (third === 'edit') {
        const title = this.breadcrumbs.label();
        if (title) items.push({ label: title });
      }
    }


    if (section === AdminRoute.Categories) {
      if (second === 'add') {
        items.push({ label: t('ADMIN.CATEGORIES.FORM.ADD_TITLE') });
      } else if (third === 'edit') {
        const title = this.breadcrumbs.label();
        if (title) {
          items.push({
            label: this.translate.instant('ADMIN.CATEGORIES.FORM.UPDATE_TITLE', { title }),
          });
        }
      }
    }

    return items;
  });

  protected onCrumb(item: BreadcrumbItem): void {
    if (item.value) void this.router.navigateByUrl(item.value);
  }

  protected toggleUserMenu(): void {
    this.userMenuOpen.update((open) => !open);
  }

  protected openMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  protected closeMenus(): void {
    this.userMenuOpen.set(false);
    this.mobileMenuOpen.set(false);
  }

  protected toggleTheme(): void {
    this.themeService.toggle();
  }

  protected toggleLanguage(): void {
    const next =
      this.language.currentLang() === LanguageEnum.Arabic ? LanguageEnum.English : LanguageEnum.Arabic;
    this.language.changeLanguage(next);
  }

  protected logout(): void {
    this.closeMenus();
    this.loginService.logout();
    void this.router.navigateByUrl(LOGIN_ROUTE);
  }
}
