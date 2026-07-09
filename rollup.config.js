const resolve = require('rollup-plugin-node-resolve');
const commonjs = require('rollup-plugin-commonjs');
const babel = require('@rollup/plugin-babel');
const postcss = require('rollup-plugin-postcss');
const serve = require('rollup-plugin-serve');

// import resolve from 'rollup-plugin-node-resolve';
// import commonjs from 'rollup-plugin-commonjs';
// import babel from '@rollup/plugin-babel';
// import postcss from 'rollup-plugin-postcss';
// import serve from 'rollup-plugin-serve';

module.exports = {
  input: './src/index.js',
  output: {
    file: 'dist/reminder-widget.js',
    format: 'umd',
    name: 'ReminderWidget',
    sourcemap: true,
  },
  plugins: [
    resolve(),
    commonjs(),
    babel({
      presets: ['@babel/preset-env'],
      babelHelpers: 'bundled',
    }),
    postcss({
      extract: false, // Extract the CSS into a separate file (optional)
      // Add any other PostCSS plugins or options here if needed
    }),
    serve({
      contentBase: ['dist'],
      port: 3000,
    }),
  ],
};
