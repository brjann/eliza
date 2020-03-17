import Vue from 'vue';
import router from './router';
import store from './store/store';
import Vue2TouchEvents from 'vue2-touch-events';
import Notifications from 'vue-notification';
// @ts-ignore
import velocity from 'velocity-animate';
// @ts-ignore
import VDragged from 'v-dragged';
import VueObserveVisibility from 'vue-observe-visibility'

import applicationMenu from './components/applicationMenu';
import sessionTimeoutReAuth from './components/sessionTimeoutReAuth';
import saveNotification from './components/saveNotification';
import loadOverlay from './components/loadOverlay';
import deleteMenu from './components/deleteMenu';

//@ts-ignore
import offlineOverlay from './components/offlineOverlay';

import { monitorSessionTimeout } from './other/handleLoginTimeout';

Vue.use(Vue2TouchEvents, {
	swipeTolerance: 50
});
Vue.use(Notifications, { velocity });
Vue.use(VDragged);
Vue.use(VueObserveVisibility);

const app = new Vue({
	// @ts-ignore
	router,
	store,
	components: {
		applicationMenu,
		sessionTimeoutReAuth,
		saveNotification,
		loadOverlay,
		offlineOverlay,
		deleteMenu,
	},
	methods: {
	}
});

app.$mount('#app');

monitorSessionTimeout();
