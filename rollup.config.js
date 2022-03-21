import resolve from 'rollup-plugin-node-resolve';
import typescript from 'rollup-plugin-typescript';
import replace from 'rollup-plugin-replace';
import fixVue from './rollup-plugin-fix-vue-for-browser';
import commonjs from 'rollup-plugin-commonjs';
import builtins from 'rollup-plugin-node-builtins';

export default [
	{
		input: 'src/index.ts',
		output: {
			dir: 'dist',
			format: 'esm'
		},

		plugins: [

			// Since we have no process at all in the browser, make a hard replace of all process.env.NODE_ENV to a spcific string
			replace({
				//'process.env.NODE_ENV': JSON.stringify('develop')
				'process.env.NODE_ENV': JSON.stringify(process.env.BUILD)
			}),

			// Include the right dist-version of vue, see ./rollup-plugin-fix-vue-for-browser.ts for more details
			fixVue(),

			builtins(),

			// Resolve files in node_modules to include in the bundle, see documentation for rollup-plugin-node-resolve for more details
			resolve({
				mainFields: ['browser', 'module', 'main']
			}),

			// Erh... dont really know why, neede by some commonjs node modules to work properly
			commonjs(),

			// Compile typescript
			typescript(),
		]
	},
	{
		input: 'src/reportIndex.ts',
		output: {
			dir: 'dist',
			format: 'esm'
		},

		plugins: [

			// Since we have no process at all in the browser, make a hard replace of all process.env.NODE_ENV to a spcific string
			replace({
				//'process.env.NODE_ENV': JSON.stringify('develop')
				'process.env.NODE_ENV': JSON.stringify(process.env.BUILD)
			}),

			// Include the right dist-version of vue, see ./rollup-plugin-fix-vue-for-browser.ts for more details
			fixVue(),

			builtins(),

			// Resolve files in node_modules to include in the bundle, see documentation for rollup-plugin-node-resolve for more details
			resolve({
				mainFields: ['browser', 'module', 'main']
			}),

			// Erh... dont really know why, neede by some commonjs node modules to work properly
			commonjs(),

			// Compile typescript
			typescript(),
		]
	}
];
