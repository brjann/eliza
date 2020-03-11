const template = /*html*/`
<div class="yes-no-container d-flex">
	<div class="yes-no-button yes w-100 cursor-pointer" :class="{ selected: answer === true }" @click="onClick(true)">Ja</div>
	<div class="yes-no-button no w-100 cursor-pointer" :class="{ selected: answer === false }" @click="onClick(false)">Nej</div>
</div>`;

type Data = {
	answer: boolean | null,
}

export default {
	props: {
		'value': {
			type: Boolean,
			default: null,
		}
	},
	template,
	data(): Data {
		return {
			answer: null,
		};
	},
	methods: {
		onClick(value: boolean) {
			const thatAny = this as any;
			thatAny.answer = value;

			thatAny.$emit('input', value);
		},
	},
};
