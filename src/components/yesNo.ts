const template = /*html*/`
<div class="yes-no-container d-flex" :class="{ background }">
	<div class="yes-no-button yes w-100 cursor-pointer" :class="{ selected: isYes }" @click="onClick(true)"><span class="no-select">{{ labelYes }}</span></div>
	<div class="yes-no-button no w-100 cursor-pointer" :class="{ selected: isNo }" @click="onClick(false)"><span class="no-select">{{ labelNo }}</span></div>
</div>`;

type Data = {
}

export default {
	props: {
		value: {
			type: [String, Boolean],
			default: null,
		},
		default: {
			type: [String, Boolean],
			default: undefined,
		},
		background: {
			type: Boolean,
			default: false
		},
		labelYes: {
			type: String,
			default: 'Ja'
		},
		labelNo: {
			type: String,
			default: 'Nej'
		},
	},
	template,
	data(): Data {
		return {
		};
	},
	created() {
		const thatAny = this as any;

		thatAny.init();
	},
	methods: {
		init() {
			const thatAny = this as any;

			this.onClick(thatAny.value);

			if (thatAny.default !== undefined) {
				this.onClick(thatAny.default);
			}
		},
		onClick(value: boolean | string | null) {
			const thatAny = this as any;

			if (value === null || value === undefined || value === '') {
				return;
			}

			const asBoolean = this.asBooleanValue(value);

			const typedValue = (typeof thatAny.value === 'string') ? String(asBoolean) : asBoolean;
			thatAny.$emit('input', typedValue);
		},
		asBooleanValue(value: string | boolean): boolean | null {
			const thatAny = this as any;

			// Allow no choise as null value
			if (value === undefined || value === null || value === '') return null;

			// Parse string values or use bool if bool type
			const asBoolean = (typeof value === 'string')
				? ['true', 'yes', thatAny.labelYes.toLowerCase()].includes(value.toLowerCase())
				: value;

			return asBoolean;
		},
	},
	computed: {
		isYes(): boolean {
			const thatAny = this as any;

			return thatAny.asBooleanValue(thatAny.value) === true;
		},
		isNo(): boolean {
			const thatAny = this as any;

			return thatAny.asBooleanValue(thatAny.value) === false;
		}
	}
};
