// @types/react-dom is not installed, and this is the only function we use from it.
declare module 'react-dom/server' {
  export const renderToStaticMarkup: (element: React.ReactElement) => string;
}
