import { el } from '../basics.js';
// The three ways to reach me.
export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/furqonfahlevi/',
  email: 'mailto:furqonfahlevirm@gmail.com',
  github: 'https://github.com/furqonfahlevi'
};
const icon = {
    linkedin:
      '<rect x="2" y="2" width="20" height="20" rx="2.5"/><path class="in" d="M7 10v7M7 6.6v.4M11 17v-7M11 13.2c0-4.2 6-4.4 6 0V17"/>',
    email: '<rect x="2" y="4.5" width="20" height="15" rx="2"/><path class="in" d="M3 6.5l9 6.8 9-6.8"/>',
    github:
      '<path d="M9 20.5c-4.6 1.5-4.6-2.4-6.4-2.8M15.4 23v-3.7c0-1 .1-1.5-.5-2.1 3-.3 6.1-1.5 6.1-6.7 0-1.4-.5-2.6-1.3-3.6.2-.5.6-1.8-.1-3.6 0 0-1.1-.3-3.7 1.4a12.700 12.700 0 0 0-6.700 0C6.600 3 5.500 3.300 5.500 3.300c-.7 1.800-.3 3.100-.1 3.600C4.500 7.900 4 9.100 4 10.500c0 5.200 3.100 6.400 6.100 6.700-.4.400-.6 1-.6 2V23"/>'
  },
  label = { linkedin: 'LinkedIn', email: 'Email', github: 'GitHub' };
el('ways').innerHTML = Object.keys(LINKS)
  .map(
    k =>
      `<a class="way" aria-label="${label[k]}" title="${label[k]}" href="${LINKS[k]}"><svg viewBox="0 0 24 24">${icon[k]}</svg></a>`
  )
  .join('');
