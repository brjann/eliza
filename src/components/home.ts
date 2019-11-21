/**
 * Root component for home
 */

import { Module, ModulesProgressData } from '../models';
import modulesService from '../services/modulesService';
import progressDataService from '../services/progressDataService';
import ModulesListView from './modulesListView';

type DataHome = {
	modules: Module[];
	progressData: ModulesProgressData;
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
	progressData: {},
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
