/**
 * This plugin adds browser entry to vues package.json
 *
 * This is needed because the vue node package is pointing to a dist bundle
 * that only runs in node (requires process.xxx among other things)
 */

import fs from 'fs';

export default function myExample () {
	return {
		name: 'fix-vue-for-browser',
		load() {

			// Fix vue core
			const vuePackageFilePath = __dirname + '/node_modules/vue/package.json';
			const vuePackageFileStr = fs.readFileSync(vuePackageFilePath).toString();
			const vuePackageFileJson = JSON.parse(vuePackageFileStr);
			// vuePackageFileJson.browser = 'dist/vue.esm.browser.min.js';
			vuePackageFileJson.browser = 'dist/vue.esm.js';
			fs.writeFileSync(vuePackageFilePath, JSON.stringify(vuePackageFileJson, undefined, '  '));

			// Fix vue router
			const vueRouterPackageFilePath = __dirname + '/node_modules/vue-router/package.json';
			const vueRouterPackageFileStr = fs.readFileSync(vueRouterPackageFilePath).toString();
			const vueRouterPackageFileJson = JSON.parse(vuePackageFileStr);
			// vueRouterPackageFileJson.browser = 'dist/vue-router.esm.browser.min.js';
			vueRouterPackageFileJson.browser = 'dist/vue-router.esm.js';
			fs.writeFileSync(vueRouterPackageFilePath, JSON.stringify(vueRouterPackageFileJson, undefined, '  '));

			return null;
		}
	}
}