module.exports = () => {
    return {
        format: 'esm',
        minify: false,
        sourcemap: true,
        sourcesContent: false,
        keepNames: true,
        outputFileExtension: '.mjs',
        legalComments: 'none',
        external: ['pg-native'],
        banner: {
            // https://github.com/evanw/esbuild/issues/1921
            js: "import { createRequire } from 'module';const require = createRequire(import.meta.url);",
        }
    };
};
