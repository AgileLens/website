// Node strips types but cannot load JSX or Next's @/ alias. Compile only the
// site's TSX in memory so tests exercise the real page exports without a build.
import { createRequire, registerHooks } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const src = new URL('../../src/', import.meta.url);
registerHooks({
  resolve(specifier, context, next) {
    const local = specifier.startsWith('@/') ? new URL(specifier.slice(2), src)
      : specifier.startsWith('.') && context.parentURL?.startsWith(src.href) ? new URL(specifier, context.parentURL) : null;
    if (local) {
      const file = fileURLToPath(local);
      specifier = [file, file + '.ts', file + '.tsx'].find(existsSync) ?? file;
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url.startsWith(src.href) && url.endsWith('.tsx')) {
      const result = ts.transpileModule(readFileSync(fileURLToPath(url), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
      });
      return { format: 'commonjs', source: result.outputText, shortCircuit: true };
    }
    return next(url, context);
  },
});
export const loadSite = createRequire(new URL('../../package.json', import.meta.url));
