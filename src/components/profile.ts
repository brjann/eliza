// @ts-ignore
import { mapFields } from 'vuex-map-fields';
import { WorksheetOverview } from '../models';
import worksheet from './worksheet';

import progressDataService from '../services/progressDataService';
import { logout } from '../other/utils';

const template = /*html*/`
<div>
	<div v-if="loaded && myPage">
		<worksheet :module-id="String(myPage.moduleId)" :worksheet-id="String(myPage.id)" instance-id="00000000-0000-0000-0000-000000000000"></worksheet>
	</div>

	<div v-else-if="loaded">
		<div class="header"><h1 class="text-uppercase">Min sida</h1></div>
		<div class="card container">
			<div class="card-content">
				<div class="card-section">
					Här finns lite kontaktinformation etc.
				</div>

				<div class="card-section">
					Och annar gott

					Jodå
				</div>

				<button class="btn btn-primary m-3" @click="onLogout">Logga ut</button>
				<button class="btn btn-secondary m-3" @click="clearAllProgress()">Nollställ konto</button>
			</div>
		</div>
	</div>
</div>`;

type Data = {
	loaded: boolean;
};

export default {
	template,
	data: (): Data => {
		return {
			loaded: false,
		}
	},
	async created() {
		const that = this as unknown as Data;
		const thatAny = this as any;

		await thatAny.$store.dispatch('load');
		that.loaded = true;
	},
	methods: {
		onLogout() {
			logout();
		},
		async clearAllProgress() {
			await progressDataService.clearAll();
		},
	},
	computed: {
		...mapFields([
			'specialContent.myPage'
		]),
		profileLink(): any {
			const myPageWs: WorksheetOverview = this.myPage;

			const url = myPageWs
				? `/worksheet/${myPageWs.moduleId}/${myPageWs.id}/00000000-0000-0000-0000-000000000000`
				: '/profile';

			const key = myPageWs
				? myPageWs.id
				: 'profile';

			return { url, key };
		},
	},
	components: {
		worksheet
	},
};
