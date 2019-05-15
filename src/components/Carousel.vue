<template>
  <div class="d-flex flex-column h-100">
    <div id="header">
      {{ title }}
    </div>
    <div class="eliza-carousel-item container" v-for="(section, index) in sections" :key="index" :class="{ 'd-none': index !== sectionIndex, 'd-block': index === sectionIndex }">
      <div class="card h-100" v-html="section"></div>
    </div>
    <div class="eliza-carousel-selectors p-3 d-flex justify-content-center">
      <a href="#" class="mx-1" v-for="(section, index) in sections" :key="index" @click="selectSection(index)">&bullet;</a>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import showdown from 'showdown';
import WorksheetDetails from '@/models/Worksheet';

@Component({})
export default class Carousel extends Vue {
  public worksheet: WorksheetDetails | null = null;

  private converter: showdown.Converter = new showdown.Converter();
  private sections: any[] = [];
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
    container.innerHTML = this.converter.makeHtml(this.worksheet.text);

    this.title = container.querySelectorAll('h1')[0].innerText;

    container.querySelectorAll('h1').forEach((element) => {
      container.removeChild(element);
    });

    container.querySelectorAll('section').forEach((element) => {
      this.sections.push(this.converter.makeHtml(element.innerHTML));
    });
  }
}
</script>

<style>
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
</style>

