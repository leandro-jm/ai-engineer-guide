import { describe, expect, it } from 'vitest';
import { detectLang } from './i18n';

describe('idioma', () => {
  it('usa o primeiro idioma do navegador que seja português ou inglês', () => {
    expect(detectLang(null, ['pt-BR', 'en-US'])).toBe('pt');
    expect(detectLang(null, ['en-GB', 'pt-PT'])).toBe('en');
    expect(detectLang(null, ['es-AR', 'pt-BR', 'en'])).toBe('pt');
    expect(detectLang(null, ['PT'])).toBe('pt');
  });
  it('cai em inglês para qualquer outro idioma', () => {
    expect(detectLang(null, ['de-DE', 'fr'])).toBe('en');
    expect(detectLang(null, [])).toBe('en');
  });
  it('a escolha explícita vence o navegador', () => {
    expect(detectLang('en', ['pt-BR'])).toBe('en');
    expect(detectLang('pt', ['en-US'])).toBe('pt');
    expect(detectLang('xx', ['pt-BR'])).toBe('pt');
  });
});
