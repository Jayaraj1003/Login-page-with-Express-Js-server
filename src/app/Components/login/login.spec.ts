import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { User } from '../../Constant/constant';
import { AuthService } from '../../Services/auth.service';
import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let loginSpy: ReturnType<typeof vi.fn>;
  let navigateSpy: ReturnType<typeof vi.fn>;

  const adminUser: User = {
    email: 'jayaraj@gmail.com',
    password: '',
    fullName: 'Jayaraj',
    mobile: '5550101001',
    role: 'admin',
  };

  beforeEach(async () => {
    loginSpy = vi.fn().mockReturnValue(of(adminUser));

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        {
          provide: AuthService,
          useValue: { login: loginSpy, logout: vi.fn(), currentUser: null },
        },
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    navigateSpy = vi
      .spyOn(TestBed.inject(Router), 'navigateByUrl')
      .mockResolvedValue(true);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not call the API when the form is invalid', () => {
    component.onLogin();
    expect(loginSpy).not.toHaveBeenCalled();
  });

  it('should call the API with the entered credentials for a valid form', () => {
    component.loginForm.setValue({
      email: 'jayaraj@gmail.com',
      password: 'Pass@123',
      remember: false,
    });
    component.onLogin();
    expect(loginSpy).toHaveBeenCalledWith('jayaraj@gmail.com', 'Pass@123', false);
  });

  it('should navigate an admin to the dashboard after a successful login', () => {
    component.loginForm.setValue({
      email: 'jayaraj@gmail.com',
      password: 'Pass@123',
      remember: false,
    });
    component.onLogin();
    expect(navigateSpy).toHaveBeenCalledWith('/admin/dashboard');
  });

  it('should show an error message when the API rejects the credentials', () => {
    loginSpy.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 401 })),
    );
    component.loginForm.setValue({
      email: 'wrong@gmail.com',
      password: 'Wrong!23',
      remember: false,
    });
    component.onLogin();
    expect(component.errorMessage).toContain('Invalid email or password');
  });

  it('should clear the error message before submitting', () => {
    component.errorMessage = 'Previous error';
    component.onLogin();
    expect(component.errorMessage).toBe('');
  });
});
