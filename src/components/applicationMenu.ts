// @ts-ignore
import { mapFields } from 'vuex-map-fields';
import { AppMode } from '../models';
import { TranslationKey } from '../models/translation';

const template = `
	<div id="footer" class="on-top-of-overlay order-3 order-sm-3 order-md-3 order-lg-1 order-xl-1">
		<div v-if="!isInReviewMode" class="menu-items">
			<router-link to="/" :class="routerLinkActiveClass('carousel')">
				<img src="icons/huvudspar.svg" :alt="mainMenuLabel" class="menu-icon">
				<span>{{mainMenuLabel}}</span>
			</router-link>

			<router-link to="/key-exercises" :class="routerLinkActiveClass(['key-exercise', 'progress-key-exercise'])">
				<img src="icons/nyckelovningar.svg" :alt="toolsLabel" class="menu-icon">
				<span>{{toolsLabel}}</span>
			</router-link>

			<router-link to="/profile" :class="{'router-link-exact-active': isProfileMenuActive}">
				<img src="icons/minprofil.svg" :alt="myPageLabel" class="menu-icon">
				<span>{{myPageLabel}}</span>
				<div v-if="showNewMessages()" class="position-relative">
					<div class="new-message-icon" :class="{big: numberOfNewMessages >= 10}">
						<span class="fa-stack">
							<span class="fas fa-circle fa-stack-2x"/>
							<span class="number fa-stack-1x">{{numberOfNewMessages}}</span>
						</span>
					</div>
				</div>
			</router-link>
		</div>
		<div v-else class="mb-5">
		</div>
	</div>
`;

type Data = {
};

export default {
	props: {
		index: Number,
	},
	template,
	data: (): Data => {
		return {
		}
	},
	created() {
	},
	mounted() {
	},
	destroyed() {
	},
	methods: {
		routerLinkActiveClass(exerciseType: string | string[]) {
			const thatAny = this as any;

			if (!Array.isArray(exerciseType)) {
				exerciseType = [exerciseType];
			}

			if (exerciseType.includes(thatAny.activeExerciseType)) {
				return 'router-link-exact-active';
			} else {
				return '';
			}
		},
		showNewMessages(): boolean {
			const thatAny = this as any;

			// Don't show icon if we are on the messages page
			if (thatAny.$router.currentRoute.path === '/profile/messages') {
				return false;
			}

			return thatAny.newMessage;
		}
	},
	computed: {
		...mapFields([
			'activeExerciseType',
			'mode',
			'treatmentInfo.newMessage',
			'isProfileMenuActive',
			'numberOfNewMessages'
		]),
		isInReviewMode(): boolean {
			return this.mode === AppMode.Review;
		},
		mainMenuLabel(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.mainMenu_mainMenuLabel);
		},
		toolsLabel(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.mainMenu_toolsLabel);
		},
		myPageLabel(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.mainMenu_myPageLabel);
		},
	},
	components: {
	},
};
