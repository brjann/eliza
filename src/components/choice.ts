import { PropType } from "vue";

const template = /*html*/`
<div class="choice-container">
	<div v-for="option in options" class="option" @click="onClick(option.value)">
		<div class="option-icon">
			<img v-if="value === option.value" src="icons/selectedChoice.svg" class="icon" />
			<img v-else src="icons/unselectedChoiceBlack.svg" class="icon unselected" />
		</div>
		<div class="option-text">
			<div class="title">
				<span>{{option.title}}</span>
			</div>
			<div class="text">
				<span>{{option.text}}</span>
			</div>
		</div>
	</div>
</div>`;

type Data = {
}

export type ChoiceOption = {
	title: string,
	text: string,
	value: string,
}

export default {
	props: {
		value: {
			type: String,
			default: null,
		},
		options: {
			type: Array as PropType<ChoiceOption[]>,
			default: [],
		}
	},
	template,
	data(): Data {
		return {
		};
	},
	created() {
		const thatAny = this as any;

		console.log(`Options: ${JSON.stringify(thatAny.options)}`);
	},
	methods: {
		onClick(value: string) {
			const thatAny = this as any;

			thatAny.$emit('input', value);
		},
	},
	computed: {
	}
};
