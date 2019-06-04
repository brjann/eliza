<template>
  <div class="d-flex flex-column h-100">
    <div id="header">
      {{ title }}
    </div>
    <div class="eliza-carousel-item container" v-for="index in sectionCount" :key="index" :class="{ 'd-none': (index - 1) !== sectionIndex, 'd-block': (index - 1) === sectionIndex }">
      <div class="card h-100" :ref="`section_${(index - 1)}`"></div>
    </div>
    <div class="eliza-carousel-selectors p-3 d-flex justify-content-center">
      <a href="#" class="mx-1" v-for="index in sectionCount" :key="index" @click="selectSection((index - 1))">&bullet;</a>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import showdown from 'showdown';
import WorksheetDetails from '@/models/Worksheet';

@Component({})
export default class Carousel extends Vue {
  @Prop()
  public worksheet!: WorksheetDetails;

  private converter: showdown.Converter = new showdown.Converter();
  private sectionCount: number = 0;
  private sectionIndex: number = 0;
  private title: string = '';

  public selectSection(index: number) {
    this.sectionIndex = index;
  }

  public async mounted() {
    if (this.worksheet === null) {
      return;
    }

    const container = document.createElement('div');

    // Convert markdown to HTML in this specific worksheet (outer scope, outside the "cards")
    container.innerHTML = this.converter.makeHtml(this.worksheet.text);

    this.sectionCount = container.querySelectorAll('section').length;

    // Move the first h1 to this.title and remove all h1:s from the DOM
    this.title = container.querySelectorAll('h1')[0].innerText;
    container.querySelectorAll('h1').forEach(e => {
      container.removeChild(e);
    });

    // Wait until Vue has rendered all refs
    // Without this we cannot do anything with the refs because the are not in the DOM
    await Vue.nextTick();

    // Move HTML in to the actual DOM. All operations that should bind to
    // actions etc in the browser must happend here
    container.querySelectorAll('section').forEach((element, index) => {
      const r = this.$refs['section_' + index] as HTMLElement[];
      const el = r[0];

      // Convert markdown internally in each HTML section
      el.innerHTML = this.converter.makeHtml(element.innerHTML);

      // Set up buttons with classes etc
      const buttons = el.querySelectorAll('button');
      for (const btn of buttons) {
        btn.classList.add('btn', 'btn-block', 'btn-primary', 'mb-2');

        // Buttons with data-next attribute pushes the user to the next section
        if (btn.attributes.getNamedItem('data-next')) {
          btn.addEventListener('click', e => {
            e.preventDefault();
            this.selectSection(index + 1);
          });
        }

        // This button finalizes this worksheet, push progress!
        if (btn.attributes.getNamedItem('data-finalize')) {
          btn.addEventListener('click', e => {
            e.preventDefault();
            alert('Push progress!');
          });
        }
      }

      // Run markdown convertion for tips content
      const tips = el.querySelectorAll('div.tip');
      for (const tip of tips) {
        tip.innerHTML = this.converter.makeHtml(tip.textContent || '');
      }
    });
  }
}
</script>

<style lang="scss">
.h-100 {
  height: 100%;
}
.eliza-carousel-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.eliza-carousel-item {
  flex-grow: 1;
}

.bg {
  background-color: yellow;
}

img {
  max-width: 100%;
}

.image-header {
  display: flex;
  margin-bottom: 15px;

  span {
    font-weight: bold;
  }

  img {
    max-height: 32px;
    max-width: 32px;
  }
}

.highlight {
  background-color: yellow;
}
</style>
