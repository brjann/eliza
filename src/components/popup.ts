import popupPage from './popupPage';
import eventBus from '../other/eventBus';
import { ActionData } from '../models';

const loadedPopups: string[] = [];
function addLoadedPopup(id: string) {
	loadedPopups.push(id);
}

function hasLoadedPopup(id: string): boolean {
	return loadedPopups.includes(id);
}

export { addLoadedPopup, hasLoadedPopup };

const template = /*html*/`
	<div v-if="isVisible" class="popup" :id="id">
		<div class="background"></div>
		<img v-if="!noClose" src="icons/close.svg" alt="Stäng" class="icon-popup-close" @click="close"/>
		<div class="content" v-for="page in pages">
			<slot :name="page"></slot>
		</div>
	</div>`;

type Data = {
	isVisible: boolean,
};

export default {
	props: {
		id: String,
		noClose: Boolean,
	},
	data: (): Data => {
		return {
			isVisible: false,
		}
	},
	components: {
		popupPage,
	},
	computed: {
		pages() : string[] {
			// @ts-ignore
			return Object.keys(this.$slots);
		}
	},
	template,
	methods: {
		close() {
			const that = this as unknown as Data;

			that.isVisible = false;
		},
		onShowPopup(data: string | ActionData) {
			const that = this as unknown as Data;
			const thatAny = this as any;
			const popupId = (typeof data === 'string') ? data : data.popupid;

			if (popupId !== thatAny.id) return;

			that.isVisible = true;
		},
		onHidePopup(data: string | string[] | undefined) {
			const that = this as unknown as Data;
			const thatAny = this as any;

			if (data) {
				const popupIds = Array.isArray(data) ? data : [data];
				if (!popupIds.includes(thatAny.id)) {
					return;
				}
			}

			that.isVisible = false;
		}
	},
	created() {
		const thatAny = this as any;

		eventBus.$on('action_popup', thatAny.onShowPopup);
		eventBus.$on('showPopup', thatAny.onShowPopup);
		eventBus.$on('action_hidepopups', thatAny.onHidePopup);
		eventBus.$on('hidepopups', thatAny.onHidePopup);
	},
	destroyed() {
		const thatAny = this as any;

		eventBus.$off('action_popup', thatAny.onShowPopup);
		eventBus.$off('showPopup', thatAny.onShowPopup);
		eventBus.$off('action_hidepopups', thatAny.onHidePopup);
		eventBus.$off('hidepopups', thatAny.onHidePopup);
	},
};
