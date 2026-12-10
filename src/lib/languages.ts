const COLORS: Record<string, string> = {
  'C#': '#178600',
  'C++': '#f34b7d',
  C: '#555555',
  HLSL: '#5c6bc0',
  Python: '#3572A5',
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Blazor: '#512bd4',
  'Node-RED': '#8f0000',
  Shader: '#5c6bc0',
};

export function languageColor(name: string): string {
  return Object.hasOwn(COLORS, name) ? COLORS[name] : '#8b949e';
}
