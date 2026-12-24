import 'react';

declare module 'react' {
  interface CSSProperties {
    /** Ancho del panel; en celular lo ignora el CSS. */
    '--panel'?: string;
  }
}
