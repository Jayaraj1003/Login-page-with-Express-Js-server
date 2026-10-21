import { Routes } from '@angular/router';
import { Login } from './Components/login/login';
import { Dashboard } from './Components/dashboard/dashboard';
import { Home } from './Components/home/home';
import { adminGuard, authenticatedGuard, guestGuard } from './Guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full',
    },
    {
        path: 'login',
        component: Login,
        canActivate: [guestGuard],
    },
    {
        
        path: 'home',
        component: Home,
        canActivate: [authenticatedGuard],
    },
    {
        // Admin-only area.
        path: 'admin/dashboard',
        component: Dashboard,
        canActivate: [adminGuard],
    },
    {
        path: '**',
        redirectTo: 'login',
    },
];
