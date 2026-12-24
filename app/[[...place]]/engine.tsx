'use client';
import { useEffect } from 'react';

// The engine works on the finished page, so it starts after React has taken the page over. A module runs once, however often this is called.
export default function Engine() {
  useEffect(() => {
    import('../../engine/site.js');
  }, []);
  return null;
}
