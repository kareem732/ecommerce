import { shellAdminUrl } from './standalone-redirect';

const shell = shellAdminUrl(new URL(window.location.href));
if (shell) {
  window.location.replace(shell.href);
} else {
  import('./bootstrap').catch((err) => console.error(err));
}
