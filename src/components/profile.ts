/**
 * Root component for Profile
 */

const template = /*html*/`
<div>
	<h1 class="header uppercase">Min profil</h1>
	<div class="container">
		<div class="card">
			<h2>Förnamn Efternamnsson</h2>
			<div class="text-center mt-3">
				<p>epost@domaen.com</p>
				<p>070-977 13 37</p>
			</div>
			<button class="btn btn-primary m-3" @click="logout()">Logga ut</button>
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
	},
};
