import site from '../site.json';
import pkg from '../package.json';

export const SITE_URL = site.url.replace(/\/$/, '');
export const SITE_NAME = site.name;
export const APP_VERSION = pkg.version;
