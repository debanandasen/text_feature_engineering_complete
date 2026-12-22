const rawProjectFiles = import.meta.glob<string>(
  [
    '/package.json',
    '/index.html',
    '/vite.config.ts',
    '/tsconfig.json',
    '/metadata.json',
    '/src/**/*.ts',
    '/src/**/*.tsx',
    '/src/**/*.css',
  ],
  {
    query: '?raw',
    import: 'default',
    eager: true,
  }
);

export function getWebUiSourceFiles(): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [rawPath, content] of Object.entries(rawProjectFiles)) {
    const cleanPath = rawPath.replace(/^\/+/, '');
    if (typeof content === 'string' && cleanPath.length > 0) {
      result[cleanPath] = content;
    }
  }
  return result;
}
