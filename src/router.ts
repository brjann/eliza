import Vue from 'vue';
import VueRouter from 'vue-router';
import Home from './components/home';
import KeyExercises from './components/keyExercises';
import Profile from './components/profile';
import Worksheet from './components/worksheet';

// @ts-ignore
Vue.use(VueRouter);

const routes = [
	{
		path: '/',
		name: 'home',
		component: Home,
	},
	{
		path: '/key-exercises',
		name: 'key-exercises',
		component: KeyExercises,
	},
	{
		path: '/profile',
		name: 'profile',
		component: Profile,
	},
	{
		path: '/worksheet/:moduleId/:worksheetId/:instanceId?',
		name: 'worksheet',
		component: Worksheet,
	},
];

export default new VueRouter({
	// @ts-ignore
	routes,
});
