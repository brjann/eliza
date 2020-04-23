import { ExposureSituation, Exposure } from "../models/exposureModels";
import eventBus from '../other/eventBus';

const template = `
	<div class="exposure add-exposure">
		<div v-if="situation" class="situation-description small-text">
			<span class="font-weight-bold">{{ labelSituation }} </span>{{ situation.description }}
		</div>

		<div v-if="situation" class="d-flex flex-column mt-5">
			<div v-for="exposure in situation.exposures" class="solution">
				<div class="solution-inner-div justify-content-start no-select cursor-pointer" :class="{ 'picked': isPicked(exposure) }" @click="onExposureClick(exposure)">
					<img v-if="isPicked(exposure)" src="icons/checkBlack.svg" class="edit-select-icon"/>
					<img v-else src="icons/circleBlack.svg" class="edit-select-icon"/>
					<span class="solution-summary py-2 px-4">{{ exposure.description }}</span>
				</div>
			</div>
		</div>

		<slot v-if="hasSlot('add_exposure_button_save')" name="add_exposure_button_save"></slot>
		<button v-else class="btn btn-block btn-primary" @click="onDefaultSaveButtonClick">{{ labelSaveButton }}</button>

		<slot v-if="hasSlot('add_exposure_button_cancel')" name="add_exposure_button_cancel"></slot>
		<button v-else class="btn btn-block btn-secondary" @click="onDefaultCancelButtonClick">{{ labelCancelButton }}</button>
	</div>
`;

type Data = {
	situation: ExposureSituation | undefined,
	initialExposureCount: number,
};

export default {
    props: {
		instanceId: String,
        namespace: String,
        sectionIndex: String,
		labelSituation: {
			type: String,
			default: 'Situation: '
		},
		labelSaveButton: {
			type: String,
			default: 'Spara'
		},
		labelCancelButton: {
			type: String,
			default: 'Avbryt'
		}
	},
	template,
	data: (): Data => {
		return {
			situation: undefined,
			initialExposureCount: 0,
		}
	},
	created() {
		const thatAny = this as any;

		eventBus.$on('addExposure', thatAny.onAddExposure);
		eventBus.$on('action_save', thatAny.onSave);
	},
	mounted() {
	},
	destroyed() {
		const thatAny = this as any;

		eventBus.$off('addExposure', thatAny.onAddExposure);
		eventBus.$off('action_save', thatAny.onSave);
	},
	methods: {
		hasSlot(slotName: string): boolean {
			// @ts-ignore
			return !!this.$slots[slotName];
		},
		onAddExposure(situation: ExposureSituation) {
			const that = this as unknown as Data;

			that.situation = JSON.parse(JSON.stringify(situation));
			that.initialExposureCount = situation.exposures.filter(e => e.isPicked).length;
		},
		onExposureClick(exposure: Exposure) {
			this.toggleExposure(exposure);
		},
		onDefaultSaveButtonClick() {
			const thatAny = this as any;

			eventBus.$emit('goto', {
				target: '<exposure-list>'
			});
			eventBus.$emit('action', 'save', { sectionIndex: thatAny.sectionIndex });
		},
		onDefaultCancelButtonClick() {
			eventBus.$emit('goto', {
				target: '<exposure-list>'
			});
		},
		async onSave(data: any) {
			const thatAny = this as any;
			const that = this as unknown as Data;

			if (!that.situation || !data.sectionIndex || Number(data.sectionIndex) !== Number(thatAny.sectionIndex)) return;

			thatAny.$store.commit('exposure/updateSituation', that.situation);
			await thatAny.$store.dispatch('exposure/save', { namespace: thatAny.namespace, instanceId: thatAny.instanceId });

			if (that.initialExposureCount === 0 && that.situation.exposures.length) {
				eventBus.$emit('action', 'popup', { popupid: 'exposure_first' });
			}
		},
		toggleExposure(exposure: Exposure) {
			exposure.isPicked = !exposure.isPicked;
		},
		isPicked(exposure: Exposure): boolean {
			return exposure.isPicked;
		},
	},
	computed: {
	},
	components: {
	},
};
