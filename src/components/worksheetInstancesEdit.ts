import { WorksheetOverview, InstanceProgressData, } from '../models';
import { getIcon } from '../other/moduleListUtils';
import popup from './popup';
import popupPage from './popupPage';
import eventBus from '../other/eventBus';
import progressDataService from '../services/progressDataService';

const template = /*html*/`
	<div class="d-flex flex-column">
		<div v-if="instances.length" class="d-flex flex-row justify-content-between align-items-baseline cursor-pointer" @click="expanded = !expanded">
			<h4>Redigera nyckelövningar</h4>
			<img class="collapse-link" :class="{ 'rotate-180': expanded }" src="icons/downArrowDarkBlue.svg"/>
		</div>

		<div v-if="expanded && instances.length" class="mb-3">
			<div class="small pr-5">Här kan du radera dina nyckelövningar, tänk på att när du har raderat dem kan du inte få tillbaka dem.</div>
		</div>

		<div v-if="expanded && instances.length" class="ws-instance-edit-row d-flex flex-column" v-for="(instance, index) in instances" :key="index">
			<div class="d-flex flex-row p-3 align-items-center justify-content-between">
				<div class="d-flex flex-row align-items-center">
					<img :src="getIcon(worksheet)" alt="Icon" class="ws-instance-edit-icon mr-2">
					<div class="c-blue-dark font-weight-bold small" :class="[colorClass]">{{ instance.instanceName }}</div>
				</div>
				<div class="d-flex flex-row align-items-center cursor-pointer" @click="deleteInstance(instance)">
					<img src="icons/delete.svg" alt="Radera" class="ws-instance-edit-icon mr-2">
					<div class="c-orange-dark small font-weight-bold">Radera</div>
				</div>
			</div>
		</div>

		<popup :id="confirmPopupId">
			<popup-page id="popup-page-0" slot=popupPageSlot v-if="instanceToDelete">
				<p><strong>Radera nyckelövning</strong></p>
				<p>
					Vill du verkligen radera nyckelövningen "{{ instanceToDelete.instanceName }}"?
				</p>
				<p>
					<button class="btn btn-block btn-primary" @click="confirmDelete">Ja</button>
					<button class="btn btn-block btn-primary" @click="declineDelete">Nej</button>
				</p>
			</popup-page>
		</popup>
	</div>`;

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
		}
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
		}
	}
};
