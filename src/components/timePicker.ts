import counter from './counter';

const template = `
	<div v-if="visible" class="time-picker">
		<counter ref="hoursCounter" v-model="hours" @input="onChange" :min=0 :max=23 :step=1 :min-digits="isDuration ? 1 : 2" :suffix="isDuration ? hoursSuffix : ''" wrap></counter>
		<counter v-model="minutes" @input="onChange" @minWrap="decHours" @maxWrap="incHours" :min=0 :max=59 :step=minutesStep :min-digits="isDuration ? 1 : 2" :suffix="isDuration ? minutesSuffix : ''" wrap></counter>
	</div>
`;

type Data = {
	hours: number,
	minutes: number,
};

export default {
    props: {
		default: {
			type: String,
			default: '',
		},
		value: {
			type: String,
			default: '',
		},
		minutesStep: {
			type: Number,
			default: 1,
		},
		visible: {
			type: Boolean,
			default: true,
		},
		hoursSuffix: {
			type: String,
			default: ' tim'
		},
		minutesSuffix: {
			type: String,
			default: ' min'
		},
		isDuration: {
			type: Boolean,
			default: false
		},
		hoursConnectedToMinutes: {
			type: Boolean,
			default: false
		},
	},
	template,
	data: (): Data => {
		return {
			hours: 0,
			minutes: 0,
		}
	},
	created() {
		const thatAny = this as any;

		thatAny.update();
	},
	mounted() {
	},
	destroyed() {
	},
	methods: {
		update() {
			const thatAny = this as any;

			if (thatAny.visible) {
				this.setTime(thatAny.value || thatAny.default || '00:00');
			}
		},
		setTime(time: string) {
			const that = this as unknown as Data;
			const [hours, minutes] = time.split(':');

			that.hours = Number(hours) || 0;
			that.minutes = Number(minutes) || 0;

			this.onChange();
		},
		onChange() {
			const that = this as unknown as Data;
			const thatAny =  this as any;

			const hoursStr = `${that.hours}`.padStart(2, '0');
			const minutesStr = `${that.minutes}`.padStart(2, '0');
			const timeStr = `${hoursStr}:${minutesStr}`;

			thatAny.$emit('input', timeStr);
		},
		incHours() {
			const thatAny = this as any;

			if (!thatAny.hoursConnectedToMinutes) return;

			thatAny.$refs.hoursCounter.change(1);
		},
		decHours() {
			const thatAny = this as any;

			if (!thatAny.hoursConnectedToMinutes) return;

			thatAny.$refs.hoursCounter.change(-1);
		},
	},
	computed: {
	},
	components: {
		counter,
	},
	watch: {
		visible(isVisible: boolean) {
			const thatAny = this as any;
			thatAny.update();
		},
	}
};
