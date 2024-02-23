import { TranslationKey } from '../models/translation';
import subSection from './subSection';
import timePicker from './timePicker';
import timePickerView from './timePickerView';

const template = /*html*/`
<sub-section collapsable :header-only="readOnly">
	<template v-slot:headerSlot>
		<div class="d-flex flex-grow-1 align-items-center justify-content-between mr-2">
			<div class="title mb-0">{{ label }}</div>
			<time-picker-view class="flex-shrink-0 ml-5" :value="value" :disabled="readOnly" :prefix="clockPrefixStr" :is-duration="isDuration" :hours-suffix="hoursSuffixStr" :minutes-suffix="minutesSuffixStr" :pick-str="pickStr"></time-picker-view>
		</div>
	</template>

	<template v-if="!readOnly">
		<time-picker
			@input="onInput"
			:value="value"
			:default="defaultTime"
			:minutesStep="minutesStep"
			:hours-suffix="hoursSuffixStr"
			:minutes-suffix="minutesSuffixStr"
			:is-duration="isDuration"
			hours-connected-to-minutes
			class="mx-auto my-4">
		</time-picker>
	</template>
</sub-section>
`;

type Data = {
}

export default {
	props: {
		value: {
			type: String,
			default: ''
		},
		label: {
			type: String,
			default: ''
		},
		defaultTime: {
			type: String,
			default: '',
		},
		minutesStep: {
			type: Number,
			default: 1,
		},
		readOnly: {
			type: Boolean,
			default: false,
		},
		prefix: {
			type: String,
		},
		isDuration: {
			type: Boolean,
			default: false,
		},
		hoursSuffix: {
			type: String,
		},
		minutesSuffix: {
			type: String,
		},
		labelPick: {
			type: String,
		}
	},
	template,
	data(): Data {
		return {
		};
	},
	created() {
	},
	destroyed() {
	},
	methods: {
		onInput(value: string) {
			const thatAny = this as any;

			thatAny.$emit('input', value);
		}
	},
	computed: {
		pickStr() {
			const thatAny = this as any;
			const str = thatAny.labelPick || thatAny.$store.getters.getTranslation(TranslationKey.general_pick) as string;
			return str;
		},

		clockPrefixStr() {
			const thatAny = this as any;
			const str = thatAny.prefix || thatAny.$store.getters.getTranslation(TranslationKey.general_clockPrefix) as string;
			return str;
		},

		hoursSuffixStr() {
			const thatAny = this as any;
			const str = thatAny.hoursSuffix || ` ${thatAny.$store.getters.getTranslation(TranslationKey.general_hoursShort) as string} `;
			return str;
		},

		minutesSuffixStr() {
			const thatAny = this as any;
			const str = thatAny.minutesSuffix || ` ${thatAny.$store.getters.getTranslation(TranslationKey.general_minutesShort) as string} `;
			return str;
		}
	},
	components: {
		subSection,
		timePicker,
		timePickerView,
	}
};
