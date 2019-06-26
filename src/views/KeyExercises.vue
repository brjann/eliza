<template>
	<div>
		<h1 class="header">Nyckelövningar</h1>

		<b-alert dismissable variant="info" v-model="showDismissibleAlert">
			<h2>Låst innehåll</h2>
			<p>När du kommit längre i ditt huvudspår kommer du kunna jobba med nyckelövningar här!</p>
			<font-awesome-icon icon="lock" size="4x"></font-awesome-icon>
			<button v-on:click="showDismissibleAlert = false" class="no-button close">
				<font-awesome-icon icon="times-circle" size="2x"></font-awesome-icon>
			</button>
		</b-alert>
	</div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import { createDecorator } from 'vue-class-component';

@Component({})
export default class KeyExercises extends Vue {
	private showDismissibleAlert: boolean = true;

	public async mounted() {
		this.showDismissibleAlert = true;
	}
}
</script>