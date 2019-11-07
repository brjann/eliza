/**
 * Root component for Key Exercises
 */

import { Module, ProgressData, WorksheetOverview } from '../models';
import modulesService from '../services/modulesService';
import progressDataService from '../services/progressDataService';
import { getFormattedModules, getIcon } from '../other/moduleListUtils';
import alert from './alert';

type DataKeyExercise = {
	modules: Module[];
	progressData: ProgressData;
	unlockedWorksheets: any[];
};

const template = /*html*/`
	<div>
		<h1 class="header uppercase">Nyckelövningar</h1>

		<alert v-if="unlockedWorksheets.length === 0">
			<h2>Låst innehåll</h2>
			<p>När du kommit längre i ditt huvudspår kommer du kunna jobba med nyckelövningar här!</p>
			<svg aria-hidden="true" focusable="false" data-prefix="fas" data-icon="lock" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" class="svg-inline--fa fa-lock fa-w-14 fa-4x"><path fill="currentColor" d="M400 224h-24v-72C376 68.2 307.8 0 224 0S72 68.2 72 152v72H48c-26.5 0-48 21.5-48 48v192c0 26.5 21.5 48 48 48h352c26.5 0 48-21.5 48-48V272c0-26.5-21.5-48-48-48zm-104 0H152v-72c0-39.7 32.3-72 72-72s72 32.3 72 72v72z" class=""></path></svg>
		</alert>

		<div class="container">
			<div class="card key-exercises">
				<h2>Dina nyckelövningar</h2>

				<router-link v-for="ws in unlockedWorksheets" :key="ws.id" :to="'/worksheet/' + ws.parentModule.id + '/' + ws.id" class="unlocked">
					<img :src="getIcon(ws)" alt="Icon" class="ws-icon">
					<p>{{ ws.name }}</p>
				</router-link>
			</div>
		</div>
	</div>`;

const data: DataKeyExercise = {
	modules: [],
	progressData: { modules: {} },
	unlockedWorksheets: [],
};

async function mounted() {
	data.modules = await modulesService.getAll();
	data.progressData = await progressDataService.getAll();

	const formattedModules = getFormattedModules(data.modules, data.progressData);
	data.unlockedWorksheets = [];

	formattedModules.forEach(module => {
		module.worksheets.forEach(worksheet => {
			let type;

			worksheet.tags.forEach(tag => {
				if (tag.startsWith('type=')) {
					type = tag.split('=')[1];
				}
			});

			if (worksheet.unlocked && (type === 'key-exercise' || type === 'progress-key-exercise')) {
				data.unlockedWorksheets.push(worksheet);
			}
		});
	});
}

export default {
	template,
	data: () => data,
	components: {
		alert,
	},
	mounted,
	methods: {
		getIcon(ws: WorksheetOverview): string {
			return getIcon(ws);
		},
	},
};
