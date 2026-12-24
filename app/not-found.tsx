import Page from './[[...place]]/page';

// The same page: the engine sees that the address does not exist and hangs an empty frame in front of it.
export default function NotFound() {
  return <Page />;
}
