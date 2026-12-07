import { HttpContext, HttpContextToken, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import ProductsEndPoint from '../enums/end-points';
import { UploadService } from './upload.service';

describe('UploadService', () => {
  let service: UploadService;
  let http: HttpTestingController;

  const file = new File(['x'], 'rose.png', { type: 'image/png' });
  const response = { status: true, code: 201, payload: { url: '/api/upload/temp/abc' } };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UploadService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('POSTs the file as multipart form data under the "image" field', () => {
    service.uploadImage(file).subscribe();

    const req = http.expectOne(ProductsEndPoint.UPLOAD);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeInstanceOf(FormData);
    expect((req.request.body as FormData).get('image')).toBeInstanceOf(File);
    req.flush(response);
  });

  it('returns the response body', () => {
    let result: unknown;
    service.uploadImage(file).subscribe((res) => (result = res));

    http.expectOne(ProductsEndPoint.UPLOAD).flush(response);

    expect(result).toEqual(response);
  });

  it('forwards the http context', () => {
    const token = new HttpContextToken<boolean>(() => false);
    service.uploadImage(file, new HttpContext().set(token, true)).subscribe();

    const req = http.expectOne(ProductsEndPoint.UPLOAD);
    expect(req.request.context.get(token)).toBe(true);
    req.flush(response);
  });

  it('propagates http errors', () => {
    let failed = false;
    service.uploadImage(file).subscribe({ error: () => (failed = true) });

    http
      .expectOne(ProductsEndPoint.UPLOAD)
      .flush('fail', { status: 500, statusText: 'Server Error' });

    expect(failed).toBe(true);
  });
});