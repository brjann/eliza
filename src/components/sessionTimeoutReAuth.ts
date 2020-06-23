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

				<p v-if="showCountdown">
					Tid till utloggning: {{ countdownDisplay }}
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

		<popup id="sessionTimeoutRenewPopup" no-close>
			<popup-page id="popup-page-0" slot=popupPageSlot>
				<p>
					<strong>Bekräfta att du är aktiv</strong>
				</p>
				<p>
					Du har varit inaktiv en lång stund och behöver bekräfta att du fortfarande använder systemet. Var vänlig klicka på knappen nedan för att inte bli utloggad.
				</p>

				<p v-if="showCountdown">
					Tid till utloggning: {{ countdownDisplay }}
				</p>

				<p class="mt-4">
					<span v-if="error" class="c-yellow-medium">{{ error }}</span>
					<button class="btn btn-block btn-primary" @click="renew">Bekräfta</button>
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
	hardTimeoutSec: number,
	showCountdown: boolean,
};

let countdownInterval: NodeJS.Timeout;

export default {
    props: {
	},
	template,
	data: (): Data => {
		return {
			active: false,
			password: '',
			error: '',
			hardTimeoutSec: 0,
			showCountdown: true,
		}
	},
	created() {
		const thatAny = this as any;

		countdownInterval = setInterval(thatAny.handleCountDown, 1000);

		eventBus.$on('sessionTimeoutReAuth', thatAny.onSessionTimeoutReAuth);
		eventBus.$on('sessionTimeoutRenew', thatAny.onSessionTimeoutRenew);
	},
	mounted() {
	},
	destroyed() {
		const thatAny = this as any;

		clearInterval(countdownInterval);

		eventBus.$off('sessionTimeoutReAuth', thatAny.onSessionTimeoutReAuth);
		eventBus.$off('sessionTimeoutRenew', thatAny.onSessionTimeoutRenew);
	},
	methods: {
		handleCountDown() {
			const that = this as unknown as Data;

			that.hardTimeoutSec = Math.max(0, that.hardTimeoutSec - 1);
		},
		onSessionTimeoutReAuth(hardTimeoutSec: number) {
			const that = this as unknown as Data;

			if (that.active) return;

			that.hardTimeoutSec = hardTimeoutSec || 0;
			that.showCountdown = that.hardTimeoutSec !== -1;
			that.password = '';
			that.active = true;
			eventBus.$emit('showPopup', 'sessionTimeoutPopup');
		},
		onSessionTimeoutRenew(hardTimeoutSec: number) {
			const that = this as unknown as Data;

			if (that.active) return;

			that.hardTimeoutSec = hardTimeoutSec || 0;
			that.showCountdown = that.hardTimeoutSec !== -1;
			that.password = '';
			that.active = true;
			eventBus.$emit('showPopup', 'sessionTimeoutRenewPopup');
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
		async renew() {
			const that = this as unknown as Data;

			const result = await bassApi.renew();

			if (!result) {
				that.error = 'Misslyckades att bekräfta'
			} else {
				that.error = '';
				that.active = false;
				eventBus.$emit('hidepopups', 'sessionTimeoutRenewPopup');
			}
		},
		async logOut() {
			await fetch('/api/logout', { method: 'POST', credentials: 'include' });
			location.replace('/');
		}
	},
	computed: {
		countdownDisplay(): string {
			const that = this as unknown as Data;
			const minutes = Math.floor(that.hardTimeoutSec / 60);
			const seconds = that.hardTimeoutSec % 60;

			return `${minutes} min ${seconds} sek`;
		}
	},
	components: {
		popup,
		popupPage
	},
};
