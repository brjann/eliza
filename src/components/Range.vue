<template>
	<div class="range-container">
		<span class="label">Välj ett värde:</span> <span class="cur-val">{{ rangeVal }}</span>
		<input type="range" :name="name" :min="min" :max="max" v-model="rangeVal">
	</div>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';

@Component({})
export default class Range extends Vue {
	@Prop()
	public name!: string;

	@Prop()
	public min!: number;

	@Prop()
	public max!: number;

	@Prop()
	public rangeVal!: number;
}

// Not sure why we do this...
Vue.extend(Range);
</script>

<style lang="scss">
@import '../assets/_variables.scss';

.range-container {
	padding-top: 6vw;
}

.label {
	float: left;
	font-weight: bold;
	color: $blue-dark;
}

.cur-val {
	float: right;
	font-style: italic;
}
</style>
