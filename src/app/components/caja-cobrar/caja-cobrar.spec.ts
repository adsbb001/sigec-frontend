import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CajaCobrar } from './caja-cobrar';

describe('CajaCobrar', () => {
  let component: CajaCobrar;
  let fixture: ComponentFixture<CajaCobrar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CajaCobrar],
    }).compileComponents();

    fixture = TestBed.createComponent(CajaCobrar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
