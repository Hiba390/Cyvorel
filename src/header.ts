// The site header: the React navbar, rendered to HTML at build time and then
// hydrated in the browser. Used by both render.ts and main.ts so the two match.
import { createElement } from 'react';
import { Navbar1 } from './components/ui/navbar-1.tsx';

export const headerElement = (path: string) => createElement(Navbar1, { path });
