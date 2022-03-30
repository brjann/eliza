import { TranslationKey } from "../models/translation";

const template = /*html*/`<div class="range-container">
	<span class="label">{{ pickValueLabel }}</span> <span class="cur-val">{{ curValue }}</span>
	<input type="range" :name="name" :min="min" :max="max" v-model="curValue" @change="pushFormData" v-touch:swipe.stop="" v-touch:moving.stop="" v-touch:start.stop="" v-touch:end.stop="">
</div>`;

export default {
	props: ['name', 'min', 'max', 'init-value', 'form-data'],
	template,
	data(): any {
		return {
			// @ts-ignore
			curValue: this.initValue,
		};
	},
	methods: {
		pushFormData(): void {
			// We do this weird shit because vue has one-way data binding on props,
			// but for us to emit and receive events is PPAAAAIIINN in this specific application
			// @ts-ignore
			this.formData[this.name] = this.curValue;
		},
	},

	// We need the watcher, because when the component is created, the prop "initVal" is actually missing
	// It is first loaded later when the server respons with an actual value
	watch: {
		initValue(newVal: any) {
			// @ts-ignore
			this.curValue = newVal;
		},
	},
	computed: {
		pickValueLabel(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.rangeComponent_pickValue);
		}
	}
};
