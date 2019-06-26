<template>
	<div>
		<h1 class="header">Min profil</h1>
		<div class="card">
			<h2>Förnamn Efternamnsson</h2>
			<div class="text-center mt-3">
				<p>epost@domaen.com</p>
				<p>070-977 13 37</p>
			</div>
			<button class="btn btn-primary m-3" @click="logout()">Logga ut</button>
		</div>
	</div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';

@Component({})
export default class Profile extends Vue {
	public async logout(): Promise<void> {
		await fetch('/api/logout', { method: 'POST' });
		window.location.href = '/';
	}
}
</script>