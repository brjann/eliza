import Vue from 'vue';
import router from './router';
import store from './store/store';
import Vue2TouchEvents from 'vue2-touch-events';
import Notifications from 'vue-notification';
import velocity from 'velocity-animate';

import saveNotification from './components/saveNotification';
import loadOverlay from './components/loadOverlay';

Vue.use(Vue2TouchEvents);
Vue.use(Notifications, { velocity });

const app = new Vue({
	// @ts-ignore
	router,
	store,
	components: {
		saveNotification,
		loadOverlay,
	}
});

app.$mount('#app');
