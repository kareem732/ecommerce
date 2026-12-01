/** The admin dev server serves the remote; the shell owns navigation and login. */
export function shellAdminUrl(current: URL): URL | null {
  if (!['localhost', '127.0.0.1'].includes(current.hostname) || current.port !== '4201') {
    return null;
  }

  const shell = new URL(current.href);
  shell.port = '4200';
  shell.pathname = `/adminDashboard${current.pathname === '/' ? '' : current.pathname}`;
  return shell;
}
