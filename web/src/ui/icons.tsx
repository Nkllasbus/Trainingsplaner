// SF-Symbol-ähnliche Icons als SVG
import type { SVGProps } from "react";
type P = SVGProps<SVGSVGElement>;
const s = (p: P) => ({ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, ...p });

export const ChevronLinks = (p: P) => <svg viewBox="0 0 12 21" {...s(p)} strokeWidth={2.6}><path d="M10 2 2 10.5 10 19" /></svg>;
export const ChevronRechts = (p: P) => <svg viewBox="0 0 8 14" {...s(p)} strokeWidth={2}><path d="m1.5 1.5 5 5.5-5 5.5" /></svg>;
export const Plus = (p: P) => <svg viewBox="0 0 24 24" {...s(p)} strokeWidth={2.6}><path d="M12 4v16M4 12h16" /></svg>;
export const Haken = (p: P) => <svg viewBox="0 0 24 24" {...s(p)} strokeWidth={3}><path d="m4.5 12.5 5 5 10-11" /></svg>;
export const Haus = ({ voll, ...p }: P & { voll?: boolean }) => (
  <svg viewBox="0 0 28 28" {...p}><path d="M4 12.6 14 4l10 8.6V23a1.5 1.5 0 0 1-1.5 1.5H17v-7h-6v7H5.5A1.5 1.5 0 0 1 4 23Z"
    fill={voll ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" /></svg>);
export const Liste = ({ voll, ...p }: P & { voll?: boolean }) => (
  <svg viewBox="0 0 28 28" {...p}><rect x="4" y="4" width="20" height="20" rx="4.5" fill={voll ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8} />
    <path d="M9 10h10M9 14h10M9 18h6" stroke={voll ? "var(--bar-solid, #fff)" : "currentColor"} strokeWidth={1.8} strokeLinecap="round" /></svg>);
export const Person = ({ voll, ...p }: P & { voll?: boolean }) => (
  <svg viewBox="0 0 28 28" {...p}><circle cx="14" cy="9.5" r="5" fill={voll ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8} />
    <path d="M4.5 24c.8-5 4.6-8 9.5-8s8.7 3 9.5 8Z" fill={voll ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" /></svg>);
export const HerzIcon = ({ voll, ...p }: P & { voll?: boolean }) => (
  <svg viewBox="0 0 24 24" {...p}><path d="M12 20.5s-8-4.9-8-10.9A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8 3c0 6-8 10.9-8 10.9Z"
    fill={voll ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.9} strokeLinejoin="round" /></svg>);
export const Umschlag = (p: P) => <svg viewBox="0 0 24 24" {...s(p)}><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m4 7 8 6 8-6" /></svg>;
export const Papierkorb = (p: P) => <svg viewBox="0 0 24 24" {...s(p)}><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" /></svg>;
export const Dokument = (p: P) => <svg viewBox="0 0 24 24" {...s(p)}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></svg>;
export const Abmelden = (p: P) => <svg viewBox="0 0 24 24" {...s(p)}><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l-4 4 4 4M6 12h10" /></svg>;
export const Blitz = (p: P) => <svg viewBox="0 0 24 24" {...p}><path d="M13 2 4 14h7l-1 8 9-12h-7Z" fill="currentColor" /></svg>;
export const Apple = (p: P) => (
  <svg viewBox="0 0 24 24" {...p}><path fill="currentColor" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1ZM13.9 5c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5Z" /></svg>);
export const Google = (p: P) => (
  <svg viewBox="0 0 24 24" {...p}>
    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7Z" />
    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z" />
    <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8Z" />
    <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.8 3.6-4.9 6.7-4.9Z" /></svg>);
export const Ball = (p: P) => (
  <svg viewBox="0 0 24 24" {...s(p)} strokeWidth={1.6}><circle cx="12" cy="12" r="9.5" /><path d="m12 7.5 4 2.9-1.5 4.7h-5L8 10.4Z" fill="currentColor" />
    <path d="M12 7.5V2.6M16 10.4l4.6-1.5M14.5 15.1l2.9 4M9.5 15.1l-2.9 4M8 10.4 3.4 8.9" /></svg>);
