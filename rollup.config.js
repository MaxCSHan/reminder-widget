const resolve = require('rollup-plugin-node-resolve');
const commonjs = require('rollup-plugin-commonjs');
const babel = require('@rollup/plugin-babel');
const postcss = require('rollup-plugin-postcss');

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
      extract: true, // Extract the CSS into a separate file (optional)
      // Add any other PostCSS plugins or options here if needed
    }),
  ],
};
