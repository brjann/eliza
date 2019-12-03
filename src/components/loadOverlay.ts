const template = /*html*/`
	<div>
	</div>`;

export default {
	template,
    mounted() {
        const overlay = document.getElementById('load-overlay');
        if (overlay) {
            overlay.style.visibility = 'hidden'
            overlay.style.display = 'none';
        }
    }
};
