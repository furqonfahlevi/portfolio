// The places of the site and their addresses.
export const NAME = { home: 'Home', about: 'About', works: 'Works', contact: 'Contact' };
export const path = place => (place === 'home' ? '/' : '/' + place),
  address = () => Object.keys(NAME).find(k => path(k) === location.pathname) || 'lost';
