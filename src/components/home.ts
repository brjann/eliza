/**
 * Root component for home
 */

import { Module, ModulesProgressData } from '../models';
import { TranslationKey } from '../models/translation';
import modulesService from '../services/modulesService';
import progressDataService from '../services/progressDataService';
import ModulesListView from './modulesListView';

type DataHome = {
	modules: Module[];
	progressData: ModulesProgressData;
};

const template = /*html*/`
	<div class="modules">
		<div class="header"><h1 class="text-uppercase">{{mainMenuLabel}}</h1></div>
		<div>
			<modules-list-view :modules="modules" :progressData="progressData"></modules-list-view>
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
	},
	computed: {
		mainMenuLabel(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.mainMenu_mainMenu);
		},
	}
};

export default instance;
