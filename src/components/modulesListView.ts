import { Module, ModulesProgressData, WorksheetOverview } from '../models';
import { getFormattedModules, getGroupedWorksheets, getIcon } from '../other/moduleListUtils';
import eventBus from '../other/eventBus';
import popup from './popup';
import popupPage from './popupPage';
import worksheetInstances from './worksheetInstances'
import { defaultInstanceId } from '../other/utils';
import * as uuid from 'uuid'
import { TranslationKey } from '../models/translation';

const template = /*html*/`
	<div>
		<div class="card container" v-for="mod in getFormattedModules(modules, progressData)" :key="mod.id">
			<h2 class="module-header">{{ mod.name }}</h2>

			<ul class="icon-list">
				<li v-for="(worksheets, group) in getGroupedWorksheets(mod)" :key="group" class="icon-list-text">
					<div v-for="ws in worksheets" v-if="!isKeyExercise(ws)">
						<router-link :key="ws.id" :to="'/worksheet/' + mod.id + '/' + ws.id + '/${defaultInstanceId}'" :class="{ unlocked: ws.unlocked }" :disabled="!ws.unlocked">
							<img :src="getIcon(ws)" alt="Icon" class="ws-icon" />
							<img v-if="ws.completed" src="icons/check.svg" alt="Completed" class="ws-completed-icon"/>
							<p>{{ ws.name }}</p>
						</router-link>
					</div>
					<div v-else @click="showInstancesPopup(ws)">
						<a href="#" :class="{ unlocked: ws.unlocked }" :disabled="!ws.unlocked">
							<img :src="getIcon(ws)" alt="Icon" class="ws-icon" />
							<img v-if="ws.completed" src="icons/check.svg" alt="Completed" class="ws-completed-icon"/>
							<p>{{ ws.name }}</p>
						</a>
					</div>
				</li>
			</ul>
		</div>

		<popup id="instancesPopup">
			<popup-page id="popup-page-0" slot=popupPageSlot>
				<p><strong>{{ popupTitle }}</strong></p>
				<p>
					{{ popupText(popupWs) }}
				</p>
				<p>
					<worksheet-instances :worksheet="popupWs" color="white" :no-new="hasInstance(popupWs)"/>
				</p>
				<p v-if="showAdd(popupWs)" class="instances-popup-add-new-section mt-5 py-3">
					<router-link :to="getNewInstanceRouterLink(popupWs)" class="text-decoration-none">
						<div class="d-flex justify-content-between align-items-center">
							<span class="c-white">{{ addInstanceLabel }}</span>
							<i :alt="addInstanceLabel" class="fa fa-plus-circle c-white" aria-hidden="true"></i>
						</div>
					</router-link>
				</p>
			</popup-page>
		</popup>
	</div>
`;

const instance = {
	template,
	components: {
		popup,
		popupPage,
		worksheetInstances,
	},
	props: {
		modules: null as unknown as Module[],
		progressData: null as unknown as ModulesProgressData,
	},
	data() {
		return {
			popupTitle: '',
			popupWs: null
		}
	},
	methods: {
		getFormattedModules: (modules: Module[], progressData: ModulesProgressData): Module[] => {
			return getFormattedModules(modules, progressData);
		},
		getGroupedWorksheets: (module: Module): any => {
			return getGroupedWorksheets(module);
		},
		getIcon: (ws: WorksheetOverview): string => {
			return getIcon(ws);
		},
		isKeyExercise(ws: WorksheetOverview) : boolean {
			const isKeyExercise = ws.tags.some(tag =>
				tag.startsWith('type=') &&
				(tag.split('=')[1] == 'key-exercise' || tag.split('=')[1] == 'progress-key-exercise'));

			return isKeyExercise;
		},
		showInstancesPopup(ws: WorksheetOverview) {
			if (!ws.unlocked) return;

			const that = this as any;

			that.popupTitle = ws.name;
			that.popupWs = ws;
			eventBus.$emit('showPopup', 'instancesPopup');
		},
		hasInstance(ws: WorksheetOverview): boolean {
			if (!ws) return false;

			return ws.instances && !!ws.instances.length;
		},
		popupText(ws: WorksheetOverview): string {
			// if (!ws) return '';

			// if (this.isSingleInstanceAndHasInstance(ws)) {
			// 	return 'Välj en pågående verktyg.';
			// } else {
			// 	return 'Välj en pågående verktyg eller påbörja en ny.';
			// }

			// NOTE: This text was removed, has a feeling that something might be added again though so keep the code commented out
			return '';
		},
		getNewInstanceRouterLink(ws: WorksheetOverview): string {
			if (!ws) return '';

			return `/worksheet/${ws.moduleId}/${ws.id}/${uuid.v4()}`
		},
		showAdd(ws: WorksheetOverview): boolean {
			if (!ws) return false;

			return !ws.tags.includes('single-instance') && !!ws.instances?.length;
		}
	},
	computed: {
		addInstanceLabel(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.keyExercies_addNewInstance);
		},
	}
};

export default instance;
