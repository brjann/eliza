import { WorksheetOverview, InstanceProgressData } from '../models';
import { getIcon } from '../other/moduleListUtils';
import * as uuid from 'uuid'
import { TranslationKey } from '../models/translation';

const template = /*html*/`
	<div class="key-exercises-instances-container">
		<div class="key-exercises-instance-container" v-for="instance in instances">
			<router-link :to="getInstanceRouterLink(worksheet, instance)" class="unlocked">
				<img :src="getIcon(worksheet)" alt="Icon" class="ws-icon">
				<p :class="['icon-list-text', colorClass]">{{ instance.instanceName }}</p>
			</router-link>
		</div>

		<div v-if="showNew" class="key-exercises-instance-container">
			<router-link :to="getNewInstanceRouterLink(worksheet)" class="unlocked" :disabled="!worksheet.unlocked">
				<img :src="newInstanceIcon" :alt="addInstanceLabel" class="ws-icon">
				<p :class="['icon-list-text', colorClass]">{{ addInstanceLabel }}</p>
			</router-link>
		</div>
	</div>`;

type Data = {
	instances: InstanceProgressData[],
	colorClass: string,
	newInstanceIcon: string,
}

export default {
	props: {
		worksheet: {
			type: Object as () => WorksheetOverview,
		},
		color: String,
		noNew: {
			type: Boolean,
			default: false
		}
	},
	template,
	data: () => {
		return {
			instances: [] as InstanceProgressData[],
			colorClass: '',
			newInstanceIcon: '',
		} as Data
	},
	components: {
	},
	mounted() {
		const that = this as any;

		that.instances = that.worksheet.instances;

		if (that.color === 'white') {
			that.colorClass = 'c-white';
			that.newInstanceIcon = 'icons/plusWhite.svg';
		} else {
			that.colorClass = '';
			that.newInstanceIcon = 'icons/plusDarkBlue.svg';
		}
	},
	methods: {
		getIcon(ws: WorksheetOverview): string {
			const that = this as any;

			const iconPath = getIcon(ws);

			if (that.color === 'white') {
				return iconPath
					.replace('-green', '-white')
					.replace('-yellow', '-white')
					.replace('-orange', '-white');

			} else {
				return iconPath;
			}
		},
		getNewInstanceRouterLink(ws: WorksheetOverview): string {
			return `/worksheet/${ws.moduleId}/${ws.id}/${uuid.v4()}`
		},
		getInstanceRouterLink(ws: WorksheetOverview, instance: InstanceProgressData): string {
			return `/worksheet/${ws.moduleId}/${ws.id}/${instance.instanceId}`
		},
	},
	computed: {
		showNew(): boolean {
			const that = this as unknown as Data;
			const thatAny = this as any;

			if (thatAny.noNew) return false;
			if (that.instances?.length && thatAny.worksheet.tags.includes('no-new-instance-icon')) return false;

			return true;
		},
		addInstanceLabel(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.keyExercies_addNewInstance);
		},
	}
};
