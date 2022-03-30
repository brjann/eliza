/**
 * Root component for Key Exercises
 */

import { Module, ModulesProgressData, WorksheetOverview } from '../models';
import modulesService from '../services/modulesService';
import progressDataService from '../services/progressDataService';
import { getFormattedModules } from '../other/moduleListUtils';
import alert from './alert';
import worksheetInstances from './worksheetInstances';
import worksheetInstancesEdit from './worksheetInstancesEdit';
import { TranslationKey } from '../models/translation';

const template = /*html*/`
	<div class="modules">
		<div class="header"><h1 class="text-uppercase">{{ toolsLabel }}</h1></div>

		<div>
			<div v-if="loaded && !hasUnlockedExercises" class="container mt-3">
				<alert v-if="loaded && !hasUnlockedExercises">
					<div class="d-flex">
						<div>
							<svg class="svg-inline--fa fa-lock mr-3" style="width: 30px;" aria-hidden="true" focusable="false" data-prefix="fas" data-icon="lock" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path fill="currentColor" d="M400 224h-24v-72C376 68.2 307.8 0 224 0S72 68.2 72 152v72H48c-26.5 0-48 21.5-48 48v192c0 26.5 21.5 48 48 48h352c26.5 0 48-21.5 48-48V272c0-26.5-21.5-48-48-48zm-104 0H152v-72c0-39.7 32.3-72 72-72s72 32.3 72 72v72z"></path></svg>
						</div>
						<div>
							<h3>{{ lockedContentLabel }}</h3>
							<p>{{ lockedContentText }}</p>
						</div>
					</div>
				</alert>
			</div>

			<div class="card container key-exercises" v-for="(ws, index) in worksheets">
				<div class="card-content" :class="{ 'opacity-25': !ws.unlocked }">
					<h2 class="module-header">{{ ws.name }}</h2>

					<worksheet-instances :worksheet="ws" :no-new="isSingleInstanceAndHasInstance(ws)" />

					<p class="mt-5"/>
					<worksheet-instances-edit :worksheet="ws" :id="'worksheet-instances-edit-' + index" @instanceDeleted="onDeleted"/>
				</div>
			</div>
		</div>
	</div>`;

export default {
	template,
	data: () => {
		return {
			modules: [] as Module[],
			progressData: { modules: {} } as ModulesProgressData,
			worksheets: [] as WorksheetOverview[],
			loaded: false,
		};
	},
	components: {
		alert,
		worksheetInstances,
		worksheetInstancesEdit,
	},
	async mounted() {
		const that = this as any;

		that.modules = await modulesService.getAll();
		that.progressData = await progressDataService.getAll();

		const formattedModules = getFormattedModules(that.modules, that.progressData);
		that.worksheets = [];

		formattedModules.forEach(module => {
			module.worksheets.forEach(worksheet => {
				const isKeyExercise = worksheet.tags.some(tag =>
					tag.startsWith('type=') &&
					(tag.split('=')[1] == 'key-exercise' || tag.split('=')[1] == 'progress-key-exercise'))

				if (isKeyExercise) {
					that.worksheets.push(worksheet);
				}
			});
		});

		that.loaded = true;
		that.$forceUpdate();
	},
	methods: {
		isSingleInstanceAndHasInstance(ws: WorksheetOverview): boolean {
			if (!ws) return false;

			return ws.tags.includes('single-instance') && ws.instances && !!ws.instances.length;
		},
		onDeleted() {
			const thatAny = this as any;

			thatAny.$forceUpdate();
		}
	},
	computed: {
		hasUnlockedExercises(): boolean {
			const that = this as any;
			const worksheets = that.worksheets as WorksheetOverview[];

			return worksheets.some(worksheet => worksheet.unlocked);
		},
		toolsLabel(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.mainMenu_tools);
		},
		lockedContentLabel(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.keyExercies_lockedContent);
		},
		lockedContentText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.keyExercies_lockedContentText);
		},
	},
};
