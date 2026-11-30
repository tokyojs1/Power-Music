import { readdir, readFile as readfile } from 'node:fs/promises';
import { spawnSync as spawnsync } from 'node:child_process';
import { parse } from 'acorn';
import { fileURLToPath as fileurltopath } from 'node:url';
// Copyright (c) 2026 Power Development
const allowed = new Set([' Copyright (c) 2026 Power Development', ' Developed by Power Development', ' Power Development - All Rights Reserved']);
async function files(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const result = [];
  for (const entry of entries) {
    const path = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
    if (entry.isDirectory()) result.push(...await files(path));
    else if (entry.name.endsWith('.js')) result.push(path);
  }
  return result;
}
function identifiers(pattern) {
  if (!pattern) return [];
  if (pattern.type === 'Identifier') return [pattern.name];
  if (pattern.type === 'RestElement') return identifiers(pattern.argument);
  if (pattern.type === 'AssignmentPattern') return identifiers(pattern.left);
  if (pattern.type === 'ArrayPattern') return pattern.elements.flatMap(identifiers);
  if (pattern.type === 'ObjectPattern') return pattern.properties.flatMap(property => identifiers(property.value ?? property.argument));
  return [];
}
function inspect(node, names) {
  if (!node || typeof node !== 'object') return;
  if (['VariableDeclarator', 'ClassDeclaration', 'ClassExpression', 'FunctionDeclaration', 'FunctionExpression'].includes(node.type)) names.push(...identifiers(node.id));
  if (['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression'].includes(node.type)) names.push(...node.params.flatMap(identifiers));
  if (node.type === 'CatchClause') names.push(...identifiers(node.param));
  if (['ImportSpecifier', 'ImportDefaultSpecifier', 'ImportNamespaceSpecifier'].includes(node.type)) names.push(node.local.name);
  if (node.type === 'MethodDefinition' && !node.computed) names.push(node.key.name);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) for (const child of value) inspect(child, names);
    else if (value && typeof value === 'object') inspect(value, names);
  }
}
let total = 0;
for (const folder of ['src', 'test', 'scripts']) for (const url of await files(new URL(`../${folder}/`, import.meta.url))) {
  const source = await readfile(url, 'utf8');
  const comments = [];
  const tree = parse(source, { ecmaVersion: 'latest', sourceType: 'module', onComment: comments });
  if (!comments.some(comment => comment.value === ' Copyright (c) 2026 Power Development') || comments.some(comment => comment.type !== 'Line' || !allowed.has(comment.value))) throw new Error(`Invalid copyright/comments: ${url.pathname}`);
  const names = [];
  inspect(tree, names);
  if (names.some(name => name && name !== name.toLowerCase())) throw new Error(`Non-lowercase declaration: ${url.pathname}`);
  const checked = spawnsync(process.execPath, ['--check', fileurltopath(url)], { encoding: 'utf8' });
  if (checked.status !== 0) throw new Error(checked.stderr);
  if (folder === 'src' && !['index.js', 'config.js'].includes(url.pathname.split('/').at(-1))) await import(url);
  total++;
}
console.log(`Verified ${total} JavaScript files: syntax, imports, lowercase declarations, copyright comments.`);
