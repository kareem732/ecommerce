import { localRoutes } from './entry.routes';

describe('admin account routes', () => {
  it('opens account editing from the account route', () => {
    expect(localRoutes[0].children?.some((route) => route.path === 'account')).toBe(true);
  });
});
