/**
 * What a template's schema.ts may import: the building blocks for defining a template, with NO
 * dependency on the registry (importing the full `schema` barrel from a template schema would be circular).
 */
export * from './common';
export * from './template';
export * from './ui';
export * from './cues';
export * from './text';
export * from './component';
