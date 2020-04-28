import popup from './popup';
import popupPage from './popupPage';

import eventBus from '../other/eventBus';
import bassApi from '../services/bassApi';

const template = `
	<div>
		<popup id="sessionTimeoutPopup" no-close>
			<popup-page id="popup-page-0" slot=popupPageSlot>
				<p>
					<strong>Ange lösenord igen</strong>
				</p>
				<p>
					Du har varit inaktiv en lång stund och behöver ange ditt lösenord för att bekräfta
					att du fortfarande använder systemet. Var vänlig ange ditt lösenord nedan för att inte bli utloggad.
				</p>
				<p class="mt-4">
					<input type="hidden" name="username" value="" />
					<input v-model="password" type="password" placeholder="Ange lösenord" v-on:keypress.enter="logIn" />
					<span v-if="error" class="c-yellow-medium">{{ error }}</span>
					<button class="btn btn-block btn-primary" @click="logIn">Logga in</button>
					<button class="btn btn-block btn-secondary" @click="logOut">Logga ut</button>
				</p>
			</popup-page>
		</popup>
	</div>
`;

type Data = {
	active: boolean,
	password: string,
	error: string,
};

export default {
    props: {
	},
	template,
	data: (): Data => {
		return {
			active: false,
			password: '',
			error: '',
		}
	},
	created() {
		const thatAny = this as any;

		eventBus.$on('sessionTimeoutReAuth', thatAny.onSessionTimeoutReAuth);
	},
	mounted() {
	},
	destroyed() {
		const thatAny = this as any;

		eventBus.$off('sessionTimeoutReAuth', thatAny.onSessionTimeoutReAuth);
	},
	methods: {
		onSessionTimeoutReAuth() {
			const that = this as unknown as Data;

			if (that.active) return;

			that.password = '';
			that.active = true;
			eventBus.$emit('showPopup', 'sessionTimeoutPopup');
		},
		async logIn() {
			const that = this as unknown as Data;

			const reAuthResponse = await bassApi.reAuth(that.password);

			if (!reAuthResponse.successful) {
				that.error = reAuthResponse.error || 'Inloggning misslyckades';
			} else {
				that.password = '';
				that.error = '';
				that.active = false;
				eventBus.$emit('hidepopups', 'sessionTimeoutPopup');
			}
		},
		async logOut() {
			await fetch('/api/logout', { method: 'POST', credentials: 'include' });
			location.replace('/');
		}
	},
	computed: {
	},
	components: {
		popup,
		popupPage
	},
};
