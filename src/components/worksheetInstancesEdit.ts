import { WorksheetOverview, InstanceProgressData, } from '../models';
import { getIcon } from '../other/moduleListUtils';
import popup from './popup';
import popupPage from './popupPage';
import eventBus from '../other/eventBus';
import progressDataService from '../services/progressDataService';
import * as uuid from 'uuid'
import { TranslationKey } from '../models/translation';

const template = /*html*/`
	<div class="d-flex flex-column">
		<div v-if="instances.length" class="d-flex flex-row justify-content-between align-items-baseline cursor-pointer" @click="expanded = !expanded">
			<h4>{{ editHeader }}</h4>
			<img class="collapse-link" :class="{ 'rotate-180': expanded }" src="icons/downArrowDarkBlue.svg"/>
		</div>

		<div v-if="expanded && instances.length" class="mb-3">
			<div class="small pr-5">{{ editText }}</div>
		</div>

		<div v-if="expanded && instances.length" class="ws-instance-edit-row d-flex flex-column" v-for="(instance, index) in instances" :key="index">
			<div class="d-flex flex-row p-3 align-items-center justify-content-between">
				<div class="d-flex flex-row align-items-center">
					<img :src="getIcon(worksheet)" alt="Icon" class="ws-instance-edit-icon mr-2">
					<div class="c-blue-dark font-weight-bold small" :class="[colorClass]">{{ instance.instanceName }}</div>
				</div>
				<div class="action-container d-flex flex-row align-items-center justify-content-between cursor-pointer" @click="deleteInstance(instance)">
					<img src="icons/delete.svg" :alt="removeInstanceLabel" class="ws-instance-edit-icon">
					<div class="c-orange-dark small font-weight-bold">{{ removeInstanceLabel }}</div>
				</div>
			</div>
		</div>

		<!-- Add new instance -->
		<div v-if="expanded && showAdd" class="ws-instance-edit-row d-flex flex-column">
			<div class="d-flex flex-row p-3 align-items-center justify-content-between">
				<div class="d-flex flex-row align-items-center">
					<div class="c-blue-dark font-weight-bold small" :class="[colorClass]"></div>
				</div>
				<router-link :to="getNewInstanceRouterLink(worksheet)" class="text-decoration-none">
					<div class="action-container d-flex flex-row align-items-center justify-content-between cursor-pointer">
						<i :alt="addInstanceLabel" class="fa fa-plus-circle c-blue-dark" aria-hidden="true"></i>
						<div class="c-blue-dark small font-weight-bold">{{ addInstanceLabel }}</div>
					</div>
				</router-link>
			</div>
		</div>

		<popup :id="confirmPopupId">
			<popup-page id="popup-page-0" slot=popupPageSlot v-if="instanceToDelete">
				<p><strong>{{ removeInstanceConfirmationTitle }}</strong></p>
				<p>
					{{ removeInstanceConfirmationText }} "{{ instanceToDelete.instanceName }}"?
				</p>
				<p>
					<button class="btn btn-block btn-primary" @click="confirmDelete">{{ yesLabel }}</button>
					<button class="btn btn-block btn-primary" @click="declineDelete">{{ noLabel }}</button>
				</p>
			</popup-page>
		</popup>
	</div>`;

type Data = {
	instances: InstanceProgressData[],
	colorClass: string,
	expanded: boolean,
	instanceToDelete: InstanceProgressData,
	showPopup: boolean,
};

export default {
	props: {
		id: String,
		worksheet: {
			type: Object as () => WorksheetOverview,
		},
		color: String,
	},
	template,
	data: () => {
		return {
			instances: [] as InstanceProgressData[],
			colorClass: '',
			expanded: false,
			instanceToDelete: null as unknown as InstanceProgressData,
			showPopup: false,
		} as Data
	},
	components: {
		popup,
		popupPage,
	},
	created() {
	},
	mounted() {
		const that = this as any;

		that.instances = that.worksheet.instances;

		if (that.color === 'white') {
			that.colorClass = 'c-white';
		} else {
			that.colorClass = '';
		}
	},
	destroyed() {
	},
	methods: {
		getIcon(ws: WorksheetOverview): string {
			return getIcon(ws);
		},
		deleteInstance(instance: InstanceProgressData) {
			const thatAny = this as any;

			thatAny.instanceToDelete = instance;
			thatAny.showPopup = true;
			eventBus.$emit('showPopup', thatAny.confirmPopupId);
		},
		addInstance() {

		},
		getNewInstanceRouterLink(ws: WorksheetOverview): string {
			return `/worksheet/${ws.moduleId}/${ws.id}/${uuid.v4()}`
		},
		declineDelete() {
			const thatAny = this as any;

			eventBus.$emit('hidepopups');
			thatAny.showPopup = false;
			thatAny.instanceToDelete = null;
		},
		async confirmDelete() {
			const thatAny = this as any;

			eventBus.$emit('hidepopups');
			thatAny.showPopup = false;

			await progressDataService.deleteInstance(thatAny.worksheet, thatAny.instanceToDelete.instanceId);

			const instanceIndex = thatAny.worksheet.instances.indexOf(thatAny.instanceToDelete)
			if (instanceIndex !== -1) {
				thatAny.worksheet.instances.splice(instanceIndex, 1);
			}

			thatAny.$emit('instanceDeleted', thatAny.instanceToDelete);

			thatAny.instanceToDelete = null;

			if (!thatAny.worksheet.instances.length) {
				thatAny.expanded = false;
			}
		},
	},
	computed: {
		confirmPopupId(): string {
			const thatAny = this as any;

			return `confirmDeletePopup-${thatAny.id}`;
		},
		showAdd(): boolean {
			const thatAny = this as any;
			const singleInstance = thatAny.worksheet.tags.includes('single-instance');

			return !singleInstance;
		},
		editHeader(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.keyExercies_edit);
		},
		editText(): string {
			const thatAny = this as any;
			const result = thatAny.showAdd
				? thatAny.$store.getters.getTranslation(TranslationKey.keyExercies_editWithAddText)
				: thatAny.$store.getters.getTranslation(TranslationKey.keyExercies_editOnlyRemoveText);

			return result;
		},
		removeInstanceLabel(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.keyExercies_removeInstance);
		},
		removeInstanceConfirmationText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.keyExercies_removeInstanceConfirmationText);
		},
		removeInstanceConfirmationTitle(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.keyExercies_removeInstanceConfirmationTitle);
		},
		yesLabel(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.general_yes);
		},
		noLabel(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.general_no);
		},
		addInstanceLabel(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.keyExercies_addNewInstance);
		},
	}
};
