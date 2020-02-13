/**
 * Root component for Profile
 */

import progressDataService from '../services/progressDataService';

const template = /*html*/`
<div>
	<div class="header"><h1 class="text-uppercase">Min profil</h1></div>
	<div class="card container">
		<div class="card-content">
			<h2>Förnamn Efternamnsson</h2>
			<div class="text-center mt-3">
				<p>epost@domaen.com</p>
				<p>070-977 13 37</p>
			</div>
			<button class="btn btn-primary m-3" @click="logout()">Logga ut</button>
			<button class="btn btn-secondary m-3" @click="clearAllProgress()">Nollställ konto</button>
		</div>
	</div>
</div>`;

async function logout(): Promise<void> {
	await fetch('/api/logout', { method: 'POST', credentials: 'include' });
	window.location.href = '/';
}

export default {
	template,
	methods: {
		logout,
		async clearAllProgress() {
			await progressDataService.clearAll();
		},
	},
};
