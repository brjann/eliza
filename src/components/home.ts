/**
 * Root component for home
 */

import { Module, ProgressData } from '../models';
import modulesService from '../services/modulesService';
import progressDataService from '../services/progressDataService';
import ModulesListView from './modulesListView';

type DataHome = {
	modules: Module[];
	progressData: ProgressData;
};

const template = /*html*/`
	<div>
		<h1 class="header uppercase">Huvudspår</h1>
		<div class="container">
			<modules-list-view :modules="modules" :progressData="progressData"></modules-list-view>
			<!-- <button @click="clearAllProgress">Clear progress</button> -->
		</div>
	</div>`;

const data: DataHome = {
	modules: [],
	progressData: { modules: {} },
};

async function mounted() {
	data.modules = await modulesService.getAll();
	data.progressData = await progressDataService.getAll();
}

const instance = {
	components: {
		'modules-list-view': ModulesListView,
	},
	template,
	data: () => data,
	mounted,
	methods: {
		async clearAllProgress() {
			await progressDataService.clearAll();
		}
	}
};

export default instance;
