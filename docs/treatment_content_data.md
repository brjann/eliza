# Generellt

Varje "treatment_content" blir en ikon i listan i huvudspåret. Varje modul blir ett eget "kort" (alltså en sektion med vit baksida). "Inför behandlingen" är t ex Välkommen-modulen.

## Tags

### group

Används endast för att gruppera ikoner i vyn huvudspåret, grupper med samma namn hamnar på samma **rad**. Används t ex så här:

    group=1

### icon

Används för att bestämma vilken ikon som övningen skall ha i listan. Följande ikoner finns att välja på (kombinera vänsterkolumen med färg-raden, t.ex. "intro-orange":

|           | -yellow | -orange | -green |
| --------- | ----- | ------ | ------ |
| intro     | ![](../static/icons/intro-yellow.svg) | ![](../static/icons/intro-orange.svg) | ![](../static/icons/intro-green.svg) |
| education | ![](../static/icons/education-yellow.svg) | ![](../static/icons/education-orange.svg) | ![](../static/icons/education-green.svg) |
| faq       | ![](../static/icons/faq-yellow.svg) | ![](../static/icons/faq-orange.svg) | ![](../static/icons/faq-green.svg) |
| worksheet | ![](../static/icons/worksheet-yellow.svg) | ![](../static/icons/worksheet-orange.svg) | ![](../static/icons/worksheet-green.svg) |
| key       | ![](../static/icons/key-yellow.svg) | ![](../static/icons/key-orange.svg) | ![](../static/icons/key-green.svg) |
| help      | ![](../static/icons/help-yellow.svg) | ![](../static/icons/help-orange.svg) | ![](../static/icons/help-green.svg) |

Används på samma sätt som group typ, exempel:

    icon=intro-orange

### type

Det finns i dagsläget tre typer:

#### carousel

Används för "vanliga" övningar, flera kort som det går att klicka sig fram och tillbaka mellan.

#### key-exercise

Används för nyckelövningar, då använder den olika komponenter i innehållet för hur innehållet ska rendreras. Huvudskillnaden är att nyckelövningar scrollas nedåt och karusellen åt sidan.

#### progress-key-exercise

Samma som key-exercise men sektioner låses upp genom att göra en next-action. Ej upplåsta sektioner är utgråade.

#### single-instance

Kan bara finnas en instans av övningen.

#### instance-name-week

Namnet på instanserna sätts till aktuellt veckonummer. Kan skrivas över genom att ett input-element med ```data-instance-name```-attribut finns i övningen.

#### instance-name-incremental, instance-name

Namnet på instanserna sätts till taggen ```instance-name``` med en siffra efteråt som räknas upp för
varje instans som skapats. T.ex. "Dagbok", "Dagbok 1", "Dagbok 2" etc.

#### no-new-instance-icon

Gömmer den stora ikonen för att lägga till ny instans av en övning (kan endast lägga till ny instans
visa "Redigera verktyg" eller i popup).

### edit-only-active-section

När denna tag är satt så kan användaren enbart använda den aktuella sektionen i en "progress-key-exercise"-övning. Sektioner före och efter är utgråade.

### unlocked

När denna tag är satt så behöver övningen inte låsas upp genom att genomföra tidigare steg. (Bra när man vill testa något snabbt).

# Content

Content i treatment containers skrivs om till HTML i Eliza och fungerar lite annorlunda beroende på vilken "type" som specificerats ovan.

## Generellt - alla typer

För att sätta rubrik för en sektion (h1:an på sidan), skriv din titel i title-attributet i section-taggen.
```html
<section title="Sidtitel">
	**Fetare text i början på kortet, med _färgad text_ i**

	Bildar ett "kort", en sektion med vit bakgrund. Detta kort tar upp hela sidans höjd.
</section>
```

Alla HTML-element måste ligga inuti en section. (Undantag är popups, se dokumentation här under)

Content inuti section-taggar konverteras från [markdown (showdown style)](https://github.com/showdownjs/showdown/wiki/Showdown%27s-Markdown-syntax) till HTML, med vissa inbyggda specialare, se nedan:

**OBS! Se till att din kod i din section-tagg är konsekvent indenterad (alltså samma indrag, en tab, två blanksteg t ex), annars kommer inte markdown-till-HTML-konverteringen fungera som tänkt**

## Sektionsdelar (sub sections)

En sektion (```<section>```) kan delas in i mindre delar med hjälp av elementet ```<sub-section>```.
Man kan bl.a. välja om sub-sektionen skall gå att expandera, avgränsas med horisontella linjer, ha en rubrik etc.

Föjande attribut finns tillgängliga:

| attribut       | beskrivning |
| -------------- | ----------- |
| no-split       | Finns detta attribut så kommer inte horizontella linjerna att synas. |
| title          | Sätter en rubrik som visas högst upp, t.ex. ```title="En rubrik"```. |
| collapsable    | Finns detta attribut så kommer sub-sektionen gå att expandera. |
| start-expanded | Finns detta attribut och ```collapsable``` så kommer sub-sektionen att vara expanderad från start. |
| top-image      | Sätter en bild som hamnar högst upp, över rubriken. |

Här följer ett par exempel:
```html
<sub-section title="Exempel" collapsable>
    Här är ett exempel där denna text ej syns från början.
</sub-section>

<sub-section title="Exempel">
    Här är ett exempel där denna text och rubriken syns från början.
</sub-section>

<sub-section title="Exempel" top-image="icons/person01.svg" collapsable>
    Här är ett exempel med bild högst upp.
</sub-section>
```

## Knappar

Knappar skapas med taggen `<button>` och kan ha olika "actions": save, next, previous, complete, popup. Det kan även finnas specifika actions för vissa special-element, t.ex. problemsolving.

**save** Sparar innehållet i samtliga inputs eller textareas i hela worksheetet
**next** Flyttar användaren till nästa <section>
**previous** Flyttar användaren till föregående <section>
**complete** Markerar worksheetet som "complete", vilket låser upp nästa worksheet i listan. Attributet ```data-next-page``` kan sättas till ```main_menu``` eller ```key_exercises``` för att styra vilken sida som visas efter complete.
**popup** Visar en popup (se popup-sektionen för mer detaljer)
**hidepopups** Döljer alla popupups
**collapse_sub_sections** Fäll ihop alla expanderade ```<sub-section>```

Speciella actions (som inte direkt används i vanliga övningar):
**send_support_request** Skickar en "kontakta mig"-förfrågan till BASS där användaren kommer flaggas. Meddelandet i BASS går att styra genom att sätta attributet ```data-support-message```

Flera actions kan kombineras. Exempel:

```html
    <button data-action="save">Spara</button>
    <button data-action="save,next">Färdig, visa nästa</button>
```

Exempel med complete som går till huvudmenyn:

```html
    <button data-action="save,complete" data-next-page="main_menu">Färdig, gå till huvudmeny</button>
```

### Olika utseende på knappar

Genom att sätta olika klasser (i attributet ```class```) på knappen så kontrolleras knappens utseende.
Primära utseended är standard och behöver ej väljas.

| Utseende | klass |
| -------- | ----- |
| Sekundär | btn-secondary |

Exempel:

```html
<button class="btn-secondary" data-action="previous">Avbryt</button>
```

### Validering av inputs

För att validera input-fält vid knapptryckning så kan ett attribut sättas. För att t.ex. validera att flera fält har text i sig:

```html
    <input type="text" name="namn">
    <input type="text" name="efternamn">
    <button data-action="save" data-validate="namn,efternamn">Spara</button>
```

## Användar-genererad data, inputs

Det finns några olika inputs, dessa är:

```html
    <input type="text" name="ettNamn">
    <textarea rows="3" name="ettAnnatNamn">Kan ha fler eller färre rows också</textarea>
    <select name="ettTredjeNamn">
      <option value="something">Något</option>
      <option value="else">Något annat</option>
    </select>
    <input type="range" name="ettFjaerdeNamn" min="0" max="10">
    <rate
    	name="rateNamn"
    	label-low="Håller inte med"
        label-high="Håller fullständigt med"
        min="1"
        max="5"
    ></rate>
```

Inputs kan ha olika actions som utförs när ENTER-knappen trycks ner. Se [Knappar](#knappar) för list över de actions som finns tillgängliga.

Exempel:

```html
    <input type="text" name="ettNamn" data-enter-action="next">
    <input type="text" name="ettNamn" data-enter-action="popup" data-popupid="ett-popup-id">
```

För att begränsa hur många tecken som skan skrivas in i ett input-fält så kan attributet ```maxlength``` användas, ex:

```html
    <input type="text" name="ettNamn" maxlength="10">
```

### Input från annan övning

Man kan visa ett inputfält från en annan övning, för att göra detta så sätter man samma ```name``` och väljer från vilket namespace man vill hämta värdet ifrån med attributet ```data-from-namespace```, t.ex:

```html
<textarea rows="5" name="problemlista" data-from-namespace="safungerardet"></textarea>
```

#### Dataview

Man kan också använda det den mer generella komponenten ```<dataview>``` vilket dyker upp som vanlig
löpande text och inte som ett input-fält. Denna text kan också formatteras med class-attributet för
att få olika utseenden. Exempel:

```html
<dataview data-from-namespace="safungerardet" name="problemlista" class="text-success"></dataview>
```

Följande attribut kan sättas på `<dataview>`:

| Attribut | Beskrivning |
| -------- | ----------- |
| data-from-namespace | Sätts för att hämta input-värde från annat namespace |
| name | Sätts för att hämta data från input-element (input, textarea, range, multi-select osv) |
| data-from-assessment | Namnet på den instrument/assessment-mappning som skapats i arbetsblad med taggen `eliza-assessment-mapping`. |
| data-key | Namnet på det dynamiska fält i mappningen som skall visas. T.ex. `text` eller `example1` från mappningen ovan. |
| data-index | Indexet för det rangordnade resultatet från instrumentet som skall visas. Indexet börjar på 0 och räknas upp för varje rangordnat resultat. T.ex. den fråga med högst poäng från instrumentet har index 0, den med näst högst poäng har index 1 etc. Svar med samma poäng sorteras i andra hand på den ordning i instrumentet som dom kommer där en tidigare fråga rankas högre. |

##### Vilkorsstyrt innehåll
`<dataview>` kan kombineras med `<case>` för att visa olika innehåll beroende på värde från input-fält.

Exempel:

```html
<section>
    **Välj en av tre**

    <multi-select name="valet" min="1" max="1" class="single-column">
        <option>Ett</option>
        <option>Två</option>
        <option>Tre</option>
    </multi-select>

    <button data-action="save,next" data-validate="valet">Spara och gå vidare</button>
</section>

<section>    
    <dataview name="valet">
        <case value="Ett">
            Du valde ett.
        </case>
        <case value="Två">
            Du valde två.
        </case>
        <case value="Tre">
            Du valde tre.
        </case>
    </dataview>
</section>

```

Större exempel av dynamiskt innehåll beroende på input med `<multi-select>` `<dataview>` och `<case>`:
```html
<section>
    <label>**Välj mellan tankar att fokuera extra på**</label>
    <multi-select class="single-column" name="tankar" min="1" max="3">
          <option>Ono</option>
          <option>Dos</option>
          <option>Tres</option>
          <option>En fjärde</option>
          <option>En femte</option>
          <option>En sjätte</option>
    </multi-select>
    <br>
    <button data-action="save,next" data-validate="tankar">Spara</button>
</section>

<section>
    <label>**Dina tankar**</label>
    Tankar med index:
    <dataview name="tankar" data-index="0" label="Val 1: "></dataview>
    <dataview name="tankar" data-index="1" label="Val 2: "></dataview>
    <dataview name="tankar" data-index="2" label="Val 3: "></dataview>
    <p></p>
    <dataview name="tankar">
        <case value="Ono">
            Input knutet till tanke 1: <input type="range" name="tanke1_input"></input>
        </case>
        <case value="Dos">
            Input knutet till tanke 2: <input type="range" name="tanke2_input"></input>
        </case>
        <case value="Tres">
            Input knutet till tanke 3: <input type="range" name="tanke3_input"></input>
        </case>
        <case value="En fjärde">
            Input knutet till tanke 4: <input type="range" name="tanke4_input"></input>
        </case>
        <case value="En femte">
            Input knutet till tanke 5: <input type="range" name="tanke5_input"></input>
        </case>
        <case value="En sjätte">
            Input knutet till tanke 6: <input name="tanke6_input"></input>
        </case>
    </dataview>

    <button data-action="save,next">Spara</button>
</section>

<section>
    <label>**Dina tankar och dess input**</label>
    <dataview name="tankar">
      <case value="Ono">
        Tanke: 1
        <dataview name="tanke1_input" label="Input: "></dataview>
      </case>
      <case value="Dos">
        Tanke: 2
        <dataview name="tanke2_input" label="Input: "></dataview>
      </case>
      <case value="Tres">
        Tanke: 3
        <dataview name="tanke3_input" label="Input: "></dataview>
      </case>
      <case value="En fjärde">
        Tanke: 4
        <dataview name="tanke4_input" label="Input: "></dataview>
      </case>
      <case value="En femte">
        Tanke: 5
        <dataview name="tanke5_input" label="Input: "></dataview>
      </case>
      <case value="En sjätte">
        Tanke: 6
        <dataview name="tanke6_input" label="Input: "></dataview>
      </case>
    </dataview>
</section>
```

### Val av flera alternativ

För att skapa en lista med val där användaren kan välja flera av alternativen så kan ```<multi-select>``` användas.
```html
<multi-select name="kanslor" class="" min="2" max="4" label-less-than-min="Välj åtminstone {} alternativ">
    <option>Glad</option>
    <option>Ledsen</option>
    <option>Hoppfull</option>
    <option>Skeptisk</option>
    <option>Lugn</option>
    <option>Orolig</option>
    <option>Fokuserad</option>
    <option>Splittrad</option>
</multi-select>
```

Följande värden finns för attributet ```class```:

| class | Beskrivning |
| -------- | ----------- |
| ```single-column``` | Lista alla alternativ i en kolumn med full bredd (standard är två kolumner) |
| ```min``` | Min antal alternativ som kan väljas (standard är 0) |
| ```max``` | Max antal alternativ som kan väljas (standard är obegränsat) |
| ```label-less-than-min``` | Text som visas när man inte valt tillräckligt med alternativ. Standard är "Välj åtminstone {} alternativ" |

## Bilder

### Bilder med bildtext

#### Visa bild

För att visa en bild på ett snyggare sätt i en sektion så kan taggen ```<section-image>``` användas.
Där finns valet att visa med eller utan bildtext och med blå eller gul bakgrund. Man kan också lägga bilden
högst upp i sektionen (topp-bild) eller vart som helst i sektionen (som en vanlig bild). Även bredden på bilden kan styras.

Följande attribut finns för ```<section-image>```:

| Attribut | Beskrivning |
| -------- | ----------- |
| transparent | Bekriver om bilden är transparent eller inte, vilket styr hur bilden presenteras. Tänkt att användas när en .png eller .svg med transparent bakgrund skall visas. |
| background | Kan vara antingen "blue" eller "yellow".  |
| width | Kan sättas till 0-100% (relativ till bredden på sektionen). Kan även sättas till godtyckligt nummer (t.ex. 100) och då är enheten pixlar. |

#### Exempel

| Exempel | Beskrivning | Kod |
| ------- | ----------  | --- |
| <img src="docs/img/section-image-trans-blue-text.png" width="160" /> | Transparent bild högst upp i sektionen med blå bakgrund och bildtext. | [Exempelkod](#transparent-bild-högst-upp-i-sektionen-med-blå-bakgrund-och-bildtext) |
| <img src="docs/img/section-image-trans-yellow-text.png" width="160" /> | Transparent bild högst upp i sektionen med gul bakgrund och bildtext. | [Exempelkod](#transparent-bild-högst-upp-i-sektionen-med-gul-bakgrund-och-bildtext) |
| <img src="docs/img/section-image-trans-yellow-no-text.png" width="160" /> | Transparent bild högst upp i sektionen med gul bakgrund och ingen bildtext. | [Exempelkod](#transparent-bild-högst-upp-i-sektionen-med-gul-bakgrund-och-ingen-bildtext) |
| <img src="docs/img/section-image-blue-text.png" width="160" /> | Bild som inte är transparent högst upp i sektionen med blå bakgrund och bildtext. | [Exempelkod](#bild-som-inte-är-transparent-högst-upp-i-sektionen-med-blå-bakgrund-och-bildtext) |
| <img src="docs/img/section-image-yellow-no-text.png" width="160" /> | Bild som inte är transparent högst upp i sektionen med gul bakgrund och ingen bildtext. | [Exempelkod](#bild-som-inte-är-transparent-högst-upp-i-sektionen-med-gul-bakgrund-och-ingen-bildtext) |
| <img src="docs/img/section-image-yellow-text-no-top.png" width="160" /> | Bild som inte är transparent vart som helst i sektionen. | [Exempelkod](#bild-som-inte-är-transparent-vart-som-helst-i-sektionen) |

##### Transparent bild högst upp i sektionen med blå bakgrund och bildtext
```html
    <section>
        <section-image src="icons/standardDrinks.svg" background="blue" transparent>Transparent bild högst upp i sektionen med blå bakgrund och lite bildtext!</section-image>
    </section>
```

##### Transparent bild högst upp i sektionen med gul bakgrund och bildtext
```html
    <section>
        <section-image src="icons/standardDrinks.svg" background="yellow" transparent>Transparent bild högst upp i sektionen med blå bakgrund och lite bildtext!</section-image>
    </section>
```

##### Transparent bild högst upp i sektionen med gul bakgrund och ingen bildtext
```html
    <section>
        <section-image src="icons/standardDrinks.svg" background="yellow" transparent></section-image>
    </section>
```

##### Bild som inte är transparent högst upp i sektionen med blå bakgrund och bildtext
```html
<section>
    <section-image src="https://theengineeringmanager.com/wp-content/uploads/2017/12/20111228.gif" background="blue" width="100%">En bild som inte är transparent, bredd satt till 100% och en blå bakgrund (ram).</section-image>
</section>
```

##### Bild som inte är transparent högst upp i sektionen med gul bakgrund och ingen bildtext
```html
<section>
    <section-image src="https://theengineeringmanager.com/wp-content/uploads/2017/12/20111228.gif" background="yellow" width="100%"></section-image>
</section>
```

##### Bild som inte är transparent vart som helst i sektionen
```html
<section>
    **Vanlig text**

    Lite vanlig text.

    <section-image src="https://lh3.google.com/u/1/d/1frX0ekmNa--h9aQyMbl8PtobmmxJo8AH=w1920-h2029-iv1" background="yellow" transparent>Här är en bild som inte är transparent, inte ligger högst upp i sektionen, har gul bakgrund och har den storlek som orginalbilden har (ingen bredd satt).</section-image>

    Sen kommer det lite mer vanlig text.
</section>
```

### Vanliga bilder (markdown och html)

#### Visa bild

För att visa en bild vart som helst i en section:

```html
<section>
	Text innan bilden

	![En bild](bildlänk)

	Text efter bilden
</section>
```

I ovanstående exempel så får dock bilden alltid maxbredd satt (skalar upp för att fylla upp hela sidan). Vill man justera
storleken på en bild så måste HTML-elementet ```<img>``` användas istället med tillhörande width/height attribut.
Denna metod måste också användas om bilden är bredare än 320px (minsta mobilen) och då måste bredd sättas för att bilden skall skalas korrekt, t.ex:

```html
<section>
    Här kommer det en bild som har en procentuell bredd av sektionens bredd:

    <img src="icons/person01.svg" width="20%"/>

    Här kommer det en bild som är centrerad:

    <img src="icons/person01.svg" width="10%" class="center"/>
</section>
```

#### Olika justeringar och formateringar för bilder

Bilder kan justeras och formateras genom att använda sig av HTML elementet ```<img>``` för att visa en bild.
Attributet ```class``` kan då sättas till olika värden för att ge önskad effekt. Då flera värden används så
skall dom separeras med mellanslag.

Följande olia värden finns:

| class-värde | Beskrivning |
| ----------- | ----------- |
| center      | centrerar bilden |
| shadow      | bilden får en skugga |

Exempel:

```html
    Centrerad bild med skugga:

    <img src="icons/person01.svg" width="30%" class="center shadow"/>
````

### Topp-bilder (legacy)

Följande sätt är det gamla sättet att skapa topp-bilder på. Se avsnittet "Bilder med bildtext" ovan för det nya sättet.

#### Högerställd toppbild i en sektion

En högerställd toppbild fungerar endast ihop med en klump av text. Det är viktigt att bilden alltid deklareras först:

```html
<section>
	![Beskrivning av bilden, hamar i alt-attributet](bildlänk) Lite text som ska ligga till vänster om bilden
</section>
```

#### Bild högst upp

För att visa en bild högst upp i en modul, se bara till att bilden bor högst upp, själv, i en sektion:

```html
<section>
	![Beskrivning av bilden, hamar i alt-attributet](bildlänk)

	Text eller annat längre ned i sektionen
</section>
```

### Ladda upp bilder

Det går att ladda upp bilder i adminet där treatment containers (alltså content i det här dokumentet) editeras. URL:en till bilderna kan listas ut genom att titta på URL:en till bildlänken i uppladdningsgränssnittet.

### Tillgängliga bilder och ikoner

#### Exempelpersoner

För att lägga in en bild på en exempelperson så kan man göra följande:

```html
<section>
    Exempelperson:

    ![En person](icons/person02.svg)
    ![En glad person](icons/person02g.svg)
</section>
```

Sökvägen till bilden skall alltså vara ```icons/personXX.svg``` där ```XX``` är siffror (t.ex. 01, 02 03, 15).
En del personer finns i neutral och glad variant, glad variant fås genom att lägga på "g" på slutet av siffrorna. För att se vilka siffror som mappar mot vilka personer, se följande karta (* = finns i neutral och glad version, glad version visas nedan):

![Karta över alla exempelpersoner](docs/img/all_persons.jpg)

## Extra vertikalt utrymme

För att lägga till extra vertikalt utrymme, lägg till en `&nbsp;` mellan de två prylarna du vill ha utrymmet mellan. T ex så här:

    <section>
    	Lite text

    	&nbsp;

    	Text som nu är rätt långt ifårn "Lite text" ovanför
    </section>

## Pratbubblor

Visa pratbubbla:
```html
<section>
	<div class="bubble">
		**Fet text**

		Annat innehåll
	</div>
</section>
```
Gör en pratbubbla möjlig att dölja:
```html
<section>
	<div class="bubble collapsable">
		**Fet text, visas alltid (oavsett fethet)**

		Annat innehåll, kommer vara dolt om inte rutan är utfälld.

		Det här kommer också vara dolt
	</div>
</section>
```
En pratbubbla kan ha flera sidor, för att lägga till en sida skapa ett
div-element med class ```bubble-page```.
En sida kan ha en "topp-bild" vilket sätts genom attributet ```data-top-image```.
När pratbubblan har flera sidor
dyker automatiskt en navigeringspanel upp längst ner men man kan också skapa
länkar till sidor genom att skapa ett div-element med class ```bubble-page-link```
och attributet ```data-page``` satt till sidan man vill länka till.

Gör en pratbubbla med flera sidor, bild och med "topp-bild":
```html
<div class="bubble collapsable">
    **Tips!**

    <div class="bubble-page">
        Detta är sida ett.

        ![En bildbeskrivning](länk-till-bild.png)

        <div class="bubble-page-link" data-page="2">Gå till sida 2</div>
    </div>

    <div class="bubble-page" data-top-image="länk-till-bild.svg">
        **En rubrik**
        Detta är sida två.
    </div>
</div>
```

Ofta används exempelpersoner eller liknande i pratbubblor och man kan då
vilja gruppera bilderna för dessa samt visa dom i mindre storlkek. Detta 
görs genom att skapa ett div-element med klassen bubble-page-images. Se
följande exempel:
```html
<div class="bubble collapsable">
    **Tips!**
    
    Här kommer det tips med tre stycken exempelpersoner.

    <div class="bubble-page-images">
        ![Simon](icons/person20.svg)
        ![Jasmina](icons/person19.svg)
        ![Simon](icons/person02.svg)
    </div>
</div>
```

## Visa innehåll från en input

För att vissa innehållet i t ex ett input-fält eller textarea på en annan plats, gör så här:

    <div class="input-data" data-formname="namnetPåInputen"></div>

Hela div:en i sin helhet kommer bli ersatt av värdet på namnetPåInputen, i kursiv stil.

## Popup

Popups är dolda tills de aktiveras med en action från t.ex. knapp eller input. De beskrivs i content som så här:

    <section>...</section>
    <popup id="uniktPopupId1">Innehåll i popupen</popup>
    <section>...</section>

För att göra en knapp som visar just den här popupen:

    <button data-action="popup" data-popupid="uniktPopupId1">Visa popup</button>

För att göra en input som visar just den här popupen vid ENTER:

    <input type="text" name="input-namn" data-enter-action="popup" data-popupid="uniktPopupId1">

### Popup med medalj eller klarmarkering

En popup kan också ha en något annorlunda design, med en förstaprismedalj eller klarmarkering som bild. Denna används t ex i designskisserna som "slutruta" för carousel-typen.

```html
    <popup firstPlace id="uniktPopupId2">Innehåll i popupen</popup>
    <popup done id="uniktPopupId2">Innehåll i popupen</popup>
```

## Speciella element

Det finns ett par speciella element som inte används i övningar, utan istället på sidor som t.ex. "Min sida".

### Behandlingstid

Behandlingstiden för den inloggade användaren kan skrivas ut genom att använda elementet ```<treatment-info>```.

Följande attribut finns tillgängliga:

| attribut | beskrivning |
| -------- | ----------- |
| start-date-label | Text som skrivs ut innan behandlingens startdatum. Defaultvärde: "Startdatum:". |
| end-date-label | Text som skrivs ut innan behandlingens slutdatum. Defaultvärde: "Slutdatum:". |
| limited-access-end-date-label | Text som skrivs ut innan slutdatum för begränsad tillgång. Defaultvärde: "Inloggning möjlig till:". |

Exempel:
```html
<treatment-info start-date-label="Behandlingens start:" end-date-label="Behandlingens slut:" limited-access-end-date-label="Begränsad tillgång till och med:"></treatment-info>
```

### Support

Support information skall visas annorlunda beroende på om man har begränsad tillgång eller ej, därför måste informationen läggas i ett specialelement: ```<support>```.

Inom ```<support>```-taggarna så skrivs dynamiskt innehåll som vanligt.

Följande attribut finns tillgängliga:

| attribut | beskrivning |
| -------- | ----------- |
| limited-access-label | Text som skrivs ut då användaren har begränsad tillgång. Defaultvärde: "Nu är din period slut och du kan inte längre få teknisk hjälp". |

Exempel:
```html
<support limited-access-label="Teknisk support ej längre tillgänglig">
    Vill du att vi ringer upp dig om 1-2 arbetsdagar?
    
    <button data-action="collapse_sub_sections,send_support_request,popup" data-popupid="popup_support_done" data-support-message="Användaren har begärt att få kontakt med handläggare">Ja - kontakta mig</button>
</support>
```

### Sekretessinformation

Information om sekretess kan skrivas ut genom att använda elementet ```<privacy-notice>```. Informationen hämtas från BASS.

Exempel:
```html
**Sekretessinformation:**

<privacy-notice></privacy-notice>
```

### Knapp till meddelanden

Visar en knapp som tar en till meddelanden/chat-sidan. Knappen kommer inte synas
om meddelandefunktionen är helt avstängd.
Knappen kommer ha en indikator som visar när nya meddelanden finns att läsa.

Exempel:
```html
<messages-button></messages-button>
```

## carousel

Det finns inga specialare för content i carousel som inte också finns i key-exercise.

## Specifik funktionalitet för type=key-exercise och type=progress-key-exercise

**OBS! Alla popups måste ligga högst upp, ovanför allt annat content, i key-exercises**

Key exercises byggs upp av flera sections. Det som skiljer key-exercise mot
progress-key-exercise är att man ser allt innehåll i key-exercise medans
progress-key-exercise kräver att man går vidare för att se nästa steg
(likt carousel). Man kan dock alltid se tidigare steg i progress-key-exercise.
Exempel nedan:

```html
<section title="Första rubriken">
	Här är en beskrivande text om just den här sektionen.

	Här är två olika textinputs som kan spara och hämta data.

	<input type="text" name="bosse">
	<textarea rows="3" name="lasse"></textarea>

	Här nedan visas en knapp som sparar innehållet i de två inputsen ovan och går till nästa sektion

	<button data-action="next,save">Spara</button>
</section>

<div class="popup" id="liteinfo">En popup som är dold från början</div>

<section title="Ytterliggare en rubrik">
	vanlig text

	<button data-action="complete">Slutför övningen</button>
</section>
```

### Instanser

Nyckelövningar kan startas i flera olika instanser. För att sätta namn på en
instans (vilket kommer synas i menyerna) så kan attributet ```data-instance-name```
användas på en input.

För att t.ex. gör en input som styr namnet på en instans:

```html
    <input type="text" name="aName" data-enter-action="save" data-instance-name>
```

### Sektion i separat vy

Nyckelövningar kan visa en sektion i egen vy, där övriga sektioner inte syns.
Ett exempel på när detta används är t.ex. när tid registreras i Sömnfönster-övningen.

För att en sektion skall visas i separat vy så skall attributet ```separate-view```
sätta i ```<section>```.

Actions så som ```previous``` och ```next``` kommer fungera på samma sätt som vanligt
enligt den ordning sektionerna ligger i.

Exempel:

```html
<section title="Steg 1">
    Denna sektion syns i vanliga vyn

    <button data-action="next">Gå till separat sektion</button>
</section>

<section title="Separat sektion" separate-view>
    När denna sektion visas kommer inte övriga sektioner att synas

    <button data-action="next">Gå vidare</button>
    <button data-action="previous">Gå tillbaka</button>
</section>

<section title="Steg 2">
    Denna sektion syns i vanliga vyn
</section>
```

### Problemlösning

Denna fungerar bäst i progress-key-exercise eller key-exercise eftersom den
tenderar att bli lång och att man ofta vill kunna gå tillbaka och titta på
tidigare steg.

En problemlösningsövning är uppdelad i två olika specialelement och kräver popup
med visst id samt en editerbar ```<section>``` där  ```<problem-solving-list>``` ligger:

- ```<problem-solving-list>``` - lista, skriva för- och nackdelar och välja lösninga
- ```<problem-solving>``` - arbeta med valda lösningar (planera och utvärdera)

Exempel:
```html
<section title="Lista och välj" editable>
    <problem-solving-list></problem-solving-list>
</section>

<section title="Testa och utvärdera">
    <problem-solving></problem-solving>
</section>
```

#### Konfiguration

##### Parametrar

Följade parametrar går att ändra på genom att sätta attribut i respektive problemlösnings-element:

| element | attribut-namn | beskrivning |
| ------- | ------------- | ----------- |
| ```<problem-solving>``` | solution-when-max-days | Anger max antal dagar som kan matas in vid plannering av en lösning. |

Exempel:
```html
<problem-solving solution-when-max-days="14"></problem-solving>
```

##### Knappar

Vissa knappar (```<button>```-element) kan ändras genom att skapa ett element med matchande id inne i respektive problemlösnings-element.
Användningsbart om man vill t.ex. visa en popup istället för att bara spara och gå vidare till nästa sektion.
Följande knappar går att ändra på:

| element | button-id | beskrivning |
| ------- | ------------- | ----------- |
| ```<problem-solving-list>``` | problem_solving_list_button_continue | Knapp som dyker upp när minst en lösning är vald. |
| ```<problem-solving>``` | problem_solving_button_continue | Knapp som dyker upp när minst en lösning är utvärderad. |

Exempel:
```html
<popup id="problemsolving_review_problem">
  Känner du att ditt problem är löst eller vill du fortsätta testa fler lösningar?

  <button data-action="hidepopups">Testa fler lösningar</button>
  <button data-action="next,save,hidepopups">Utvärdera problem</button>
</popup>

<problem-solving-list>
    <button id="problem_solving_list_button_continue" data-action="next,save">Gå vidare till testa & utvärdera!</button>
</problem-solving-list>

<problem-solving>
    <button id="problem_solving_button_continue" data-action="popup" data-popupid="problemsolving_review_problem">Utvärdera problem</button>
</problem-solving>
```

##### Texter / Labels

Samtliga texter som visas kan ändras genom att skicka med dom som attribut i
```<problem-solving-list>``` och ```<problem-solving>```, exempel för samtliga attribut:

```html
<problem-solving-list
    label-list-intro="Skriv ned så många förslag du bara kan på lösningar till ditt problem."
    label-pick-intro="Lista fördelar och nackdelar med de lösningar du har föreslagit, välj sen vilka du vill jobba vidare med!"
    label-solution-input-header="Skriv förslag på lösningar här:"
    label-solution-input="Skriv en lösning här"
    label-solution-pick-header="Skriv för- och nackdelar med dina lösningar här och välj sedan en lösning du vill prova:"
    label-solution-pros="Fördelar"
    label-solution-cons="Nackdelar"
    label-solution-pros-input="Skriv fördelar här"
    label-solution-cons-input="Skriv nackdelar här"
    label-menu-list="Lista"
    label-menu-pick="Välj"
    label-solution-save-button="Spara"
    label-solution-pick-button="Välj"
    label-solution-picked="Lösning tillagd"
    label-continue-button="Gå vidare till testa & utvärdera!"
    label-popup-edit-no-solutions="När du har skrivit lösningar kan du ändra dem här.">
</problem-solving-list>
```

```html
<problem-solving
    label-solution-plan="Planera när, var och hur det ska göras:"
    label-solution-plan-input="Skriv din plan här"
    label-solution-plan-when-date="När ska du utvärdera?"
    label-solution-plan-when-input="Skriv antal dagar här"
    label-solution-planned-when="Utvärdera senast:"
    label-solution-review-emotions="Hur kände du dig när du gjorde det?"
    label-solution-review-text="Utveckla gärna:"
    label-solution-review-text-input="Skriv din text här"
    label-planned-title="Nu är din lösning planerad!"
    label-planned-text="När du är klar med det du ska göra - kom tillbaka hit för att utvärdera!"
    label-planned-button="Stäng lösning">
</problem-solving>
```

Pratbubblor kan ändras genom att specificera dom som element innuti
problem-solving-elementet med rätt id, exempel med de olika id som finns
tillängliga:

```html
<problem-solving>
    <div class="bubble collapsable" id="bubble-solution-plan">
      **Tips!**

      Tips för att skapa en lösning...
    </div>

    <div class="bubble collapsable" id="bubble-solution-planned">
      **Tips!**

      Tips när lösningen är planerad...
    </div>

    <div class="bubble collapsable" id="bubble-solution-review">
      **Tips!**

      Tips när lösningen skall utvärderas...
    </div>
</problem-solving>
```

##### Popups

Popups i problemlösning kan konfigureras genom att sätta korrekt id på en popup-tag.
Följande id finns tillgängliga:
- ```problemsolving_first``` (när första lösningen är vald)
- ```problemsolving_planned``` (när en lösning är planerad)
- ```problemsolving_reviewed``` (när en lösning har utvärderats)
- ```problemsolving_review_problem``` (när användaren klickar på knappen för att gå vidare till utvärdering av hela problemet )

Nedan följer exempel där samtliga popups för problemlösning är konfigurerade:

```html
<popup firstPlace id="problemsolving_first">
    **Toppen**

    Toppen! Du har nu valt din första lösning. Nu kan du planera hur och när din lösning skall utföras.

    <button data-action="hidepopups">Fortsätt här</button>
    <button data-action="next,save,hidepopups">Gå till testa och utvärdera!</button>
</popup>

<popup firstPlace id="problemsolving_planned">
    **Toppen**

    Toppen! Du har nu planerat din första lösning. Nu kan du testa och utvärdera din lösning.

    <button data-action="hidepopups">Stäng</button>
</popup>

<popup firstPlace id="problemsolving_tried">
    **Toppen**

    Nu har du prövat din lösning, bra jobbat! Nu kan du utvärdera den, eller testa den igen!

    <button data-action="hidepopups">Stäng</button>
</popup>

<popup firstPlace id="problemsolving_reviewed">
    **Bra jobbat! Din utvärdering är nu sparad!**

    Du vet väl att ju fler gånger du gör ett nytt beteende, desto lättare blir det en god vana!

    <button data-action="hidepopups,complete">Jag är nöjd med min lösning på problemet!</button>
    <button data-action="hidepopups">Gör den här lösningen en gång till</button>
    <button data-action="hidepopups,problemsolving_enter_new_solution">Lägg till en ny lösning</button>
    <button data-action="hidepopups">Stäng</button>
</popup>
```

#### Actions

Följande actions är specifika för problemlösning och kan sättas som action på t.ex. en knapp:

- ```problemsolving_enter_new_solution``` - Scrollar upp till början av sektionen och ställer markören i input-fältet för att mata in en ny lösning.

Exempel:
```html
<button data-action="problemsolving_enter_new_solution">Lägg till fler lösningar</button>
```

### Sömnfönster

Denna nyckelövning passar bäst med typen progress-key-exercise då vissa steg måste göras innan kommande steg kan påbörjas. Vissa sektioner (t.ex. att registrera sömn) bör även
vara en setion som ligger utanför flödet och visas på separat skärm, vilket åstakommes genom att sätt attributet ```separate-view``` på sektionen.

En sömnfönsterövning är uppdelad i fyra olika element vilket bör fördelas i olika sektioner:
- ```<sleep-window-estimate>``` - Första steget i övningen där användaren uppskattar sin sömn, görs en gång.
- ```<sleep-window-configuration>``` - Andra steget i övningen. Här ställer användaren in sitt sömnfönster. Görs varje gång det är dags för nytt sömnfönster.
- ```<sleep-window-list>``` - Tredje steget i övningen. Det är här användaren kan se sin registrerade sömn och välja att registrera ny sömn. Aktiv under pågående sömnfönster.
- ```<sleep-window-register>``` - Del av tredje steget i övningen, aktiv när användaren väljer att registrera ny sömn.

Exempel:
```html
<section title="Uppskatta din sömn">
    För att beräkna ditt sömnfönster behöver du först uppskatta din sömn som den ser ut idag. Om du sover väldigt olika från dag till dag, ange då ett veckogenomsnitt.

    <sleep-window-estimate></sleep-window-estimate>

    <button data-action="next,save">Spara</button>
</section>

<section title="Ditt sömnfönster">
    <sleep-window-configuration></sleep-window-configuration>

    <button data-action="next,save">Spara</button>
</section>

<section title="Min sömn">
    <sleep-window-list></sleep-window-list>
</section>

<section title="Registrera sömn" separate-view>
    <sleep-window-register></sleep-window-register>

    <button data-action="previous,save">Spara</button>
</section>
```

#### Konfiguration

##### Parametrar

Följande parametrar går att ändra på genom att sätta följande attribut i respektive sömnfönster-element:

| element | attribut-namn | beskrivning |
| ------- | ------------- | ----------- |
| ```<sleep-window-configuration>``` | days | Antal dagar i ett sömnfönster, default är 3. |
| ```<sleep-window-configuration>``` | good-sleep-percentage | Gräns som anses som god sömn i procent (tid som man sover av den totala tiden i sängen), default är 85. |
| ```<sleep-window-configuration>``` | minutes-increase | Antal minuter som ett sömnfönster ökar med när ett nytt större sömnfönster skapas, default är 15. |
| ```<sleep-window-configuration>``` | minutes-decrease | Antal minuter som ett sömnfönster minskar med när ett nytt mindre sömnfönster skapas, default är 15. |
| ```<sleep-window-configuration>``` | time-picker-minutes-step | Antal minuter som minuter stegas med när man väljer klockslag, default är 15. |
| ```<sleep-window-configuration>``` | time-picker-to-bed-default | Den tid som är förvald när man skall välja klockslag då man gick till sängs, default är 22:00. |
| ```<sleep-window-configuration>``` | time-picker-out-of-bed-default | Den tid som är förvald när man skall välja klockslag då man gick upp ur sängen, default är 07:00. |

Exempel:
```html
<sleep-window-configuration
    days=3
    good-sleep-percentage=85
    minutes-increase=15
    minutes-decrease=15
    time-picker-minutes-step=15
    time-picker-to-bed-default="22:00"
    time-picker-out-of-bed-default="07:00"
></sleep-window-configuration>
```

##### Texter / Labels

Samtliga texter som visas i sömnfönster-elementen kan konfigureras genom att sätta attribut för respektive element, exempel med alla konfigurerbara attribut:

```html
<sleep-window-list
    label-register="Registrera sömn"
    label-night-before="Natten till"
    label-within-window="Inom sömnfönstret"
    label-quality="Kvalitet"
    label-efficiency="Effektivitet"
    label-average="Genomsnitt:"
    label-new-window-saved-header="Bra, nu är ditt sömnfönster bestämt!"
    label-new-window-saved-text="Börja registrera din sömn så snart du vaknat imorgon. Om x dagar behöver du utvärdera om du ska ändra ditt sömnfönster."
    label-first-night-registered-header="Bra jobbat!"
    label-first-night-registered-text="Nu har du registrerat din första natts sömn, välkommen tillbaka imorgon!"
    label-new-window-header="Dags att ändra sömnfönster!"
    label-new-window-text="Nu har du registrerat sömn i ett antal dagar och det är dags att modifiera ditt sömnfönster."
    label-missing-days="Men det finns oregistrerade dagar, så först behöver du estimera sömnen för de dagarna."
    label-missing-days-button="Registrera missade dagar"
    label-new-window-button="Ändra sömnfönster"
    label-within-window-popup-intro="Ditt sömnfönster är satt till:"
    label-within-window-popup-text="Tänk på att inte lägga dig INNAN det eller att gå upp EFTER det."
    label-within-window-popup-go-to-bed="Gå och lägg dig"
    label-within-window-popup-go-out-of-bed="Gå upp"
    label-within-window-popup-all-ok="Du har lagt dig och gått upp inom ditt sömnfönster"
    label-within-window-popup-all-not-ok="Du har lagt dig och gått upp utanför ditt sömnfönster"
    label-within-window-popup-out-of-bed-ok="Du har lagt dig utanför ditt sömnfönster men gått upp inom ditt sömnfönster"
    label-within-window-popup-to-bed-ok="Du har lagt dig inom ditt sömnfönster men gått upp utanför ditt sömnfönster"
>
</sleep-window-list>
```

```html
<sleep-window-estimate
    label-goes-to-bed="När brukar du gå och lägga dig?"
    label-out-of-bed="När brukar du gå upp?"
    label-time-in-bed="Tid i sängen"
    label-awake-in-bed="Av den här tiden, hur lång tid var du vaken?"
></sleep-window-estimate>
```

```html
<sleep-window-configuration
    label-first-window-intro="Ditt sömnfönster bestämmer mellan vilka tider du får ligga i sängen. Genom att bara vara i sängen inom ditt sömnfönster kommer du att kunna somna snabbare, sova djupare och stärka associationen mellan säng och sömn."
    label-suggested-window="Du bör börja med ett sömnfönster:"
    label-active-window="Ditt nuvarande sömnfönster:"
    label-out-of-bed="När behöver du gå upp?"
    label-goes-to-bed="Gå och lägg dig tidigast"
    label-new-window-good-sleep-question="Du har nu haft en {} (över {}%) enligt sömnregistreringen för den senaste perioden {}. Hur du ska arbeta vidare med sömnfönstret under nästa period beror därför på hur du har <b>upplevt din nattsömn</b> och <b>sömntrycket på dagarna</b>."
    label-good-sleep-effectivity="hög sömneffektivitet"
    label-new-window-bad-sleep-percentage="Din sömneffektivitet är {} så du bör minska ditt sömnfönster till:"
    label-new-window-slept-bad-title="Jag har sovit dåligt på nätterna."
    label-new-window-slept-bad-text="(Korta {} minuter)"
    label-new-window-slept-good-and-not-tired-title="Jag har sovit bra på nätterna och inte varit sömnig på dagarna."
    label-new-window-slept-good-and-not-tired-text="(Behåll sömnfönster)"
    label-new-window-slept-good-but-tired-title="Jag har sovit bra på nätterna, men jag har varit sömnig på dagarna."
    label-new-window-slept-good-but-tired-text="(Förläng {} minuter)"
    label-new-window="Ditt nya sömnfönster:"
    days=3
    good-sleep-percentage=85
    minutes-increase=15
    minutes-decrease=15
    time-picker-minutes-step=15
    time-picker-to-bed-default="22:00"
    time-picker-out-of-bed-default="07:00"
></sleep-window-configuration>
```

```html
<sleep-window-register
    hide-daylight-saving-notice
    label-night-before="Natten till?"
    label-when-in-bed="När gick du till sängs?"
    label-when-out-of-bed="När steg du upp?"
    label-awake="Hur länge var du vaken däremellan?"
    label-quality="Sömnkvalitet (Hur bra sov du?)"
    label-time-in-bed="Tid i sängen"
    label-asleep="Sömn"
    label-efficiency="Sömneffektivitet"
    label-dayligt-saving-notice="Påverkad av sommar-/vintertid"
></sleep-window-register>
```

### Exponering

Denna nyckelövning passar bäst med typen progress-key-exercise då vissa steg måste göras innan kommande steg kan påbörjas.

En exponeringsövning är uppdelad i två olika element vilket bör fördelas i olika sektioner:
- ```<exposure-pick-situations>``` - Första steget i övningen där användaren väljer situationer. Här kan användaren även skriva in egena situationer. Sektionen med detta element bör ha attributet ```grey``` för att korten med situationer skall se bra ut.
- ```<exposure-list>``` - Andra steget i övningen. Det är här användaren kan arbeta med sina valida situationer genom att lägga till exponeringar och jobba med dessa.

Exempel:
```html
<popup done id="exposure_first">
    **Bra jobbat! Nu har du skapat din första exponering!**

    Nu kan du välja att skapa fler exponeringar eller att planera den du har skapat.

    <button data-action="hidepopups">Stäng</button>
</popup>

<popup id="exposure_custom_situation">
  **Egen situation**
  
  Du rekommenderas att använda någon av de färdiga situationer som passar bäst in men du kan också skapa din egen situation.
  
  <button data-action="exposure_create_custom_situation,hidepopups">Skapa egen</button>
  <button class="btn-secondary" data-action="hidepopups">Stäng</button>
</popup>

<section title="Välj situationer" grey>
    <exposure-pick-situations>
        <situation description="Jag är rädd för att springa, för att jag kan få lågt blodsocker.">
            <exposure>Spring kort runt kvarteret tillsammans med någon</exposure>
            <exposure>Spring en medellång välkänd runda</exposure>
            <exposure>Spring en lång sträcka i ett område som inte är välkänt</exposure>
        </situation>

        <situation description="Jag undviker att tala om för någon att jag har diabetes, för att jag skäms.">
            <exposure>Ta insulin inför en vän</exposure>
        </situation>

        <button id="exposure_pick_situations_button_continue" data-action="next,save">Till situationer & exponeringar!</button>
    </exposure-pick-situations>
</section>

<section title="Mina situationer & exponeringar" ediable>
    <exposure-list></exposure-list>
</section>
```

#### Konfiguration

##### Situationer och exponeringar

För att konfigurera vilka situationer och exponeringar som skall finnas tillgängliga så används elementen ```situation``` och ```exposure``` innut i ```exposure-pick-situations``` enligt examplet ovan.

##### Parametrar

Följande parametrar går att ändra på genom att sätta följande attribut i respektive element:

| element | attribut-namn | beskrivning |
| ------- | ------------- | ----------- |
| ```<situation>``` | description | Beskrivning av en situation. |
| ```<exposure-list>``` | resistance-min | Minsta värdet när man väljer hur mycket motstånd man känner/har känt. |
| ```<exposure-list>``` | resistance-max | Högsta värdet när man väljer hur mycket motstånd man känner/har känt. |

##### Texter / Labels

Samtliga texter som visas i övningen kan konfigureras genom att sätta attribut för respektive element, exempel med alla konfigurerbara attribut:

```html
<exposure-pick-situations
    label-agree-button="Stämmer"
    label-disagree-button="Stämmer ej"
    label-reset-button="Till början"
    label-continue-button="Till situationer & exponeringar"
    label-save-button="Spara"
    label-done="Toppen, nu har du gått igenom alla situationer! nu kan du börja jobba med exponeringar, eller kolla igenom alla situationer från början igen."
    label-no-situations-picked="Du har inte valt några situationer. Gå igenom situationerna igen och välj en eller flera som närmast passar för dig."
    label-situation-in-progress="Exponering påbörjad"
    label-previous-question="Tillbaka"
    label-next-question="Nästa"
    label-custom-situation-button="Skapa egen situation"
    label-custom-situation-placeholder="Skriv din text här"
></exposure-pick-situations>
```

```html
<exposure-list
    label-add-own-exposure="Skriv en egen exponering"
    label-plan="Välj när och hur du ska göra:"
    label-plan-input="Skriv här"
    label-plan-resistance="Hur mycket motstånd känner du?"
    label-resistance-low="Lite"
    label-resistance-high="Mycket"
    label-count="Hur många gånger har du gjort det?"
    label-save-button="Spara"
    label-review-title="Utvärdera"
    label-review-button="Utvärdera"
    label-review-summary="Hur jobbigt var det?"
    label-review-summary-input="Skriv här"
    label-review-resistance="Hur mycket motstånd kände du?"
    label-planned-title="Nu är din exponering planerad!"
    label-planned-text="När du är klar med det du ska göra - kom tillbaka hit för att utvärdera!"
    label-planned-button="Stäng exponering"
></exposure-list>
```

##### Popups

Popups kan konfigureras genom att sätta korrekt id på en popup-tag.
Följande id finns tillgängliga:
- ```exposure_first``` (när första exponeringen är planerad)
- ```exposure_custom_situation``` (när användaren väljer att lägga till egen situation, måste ha en knapp med action ```exposure_create_custom_situation``` för att ta sig vidare till att skapa egen situation)

Nedan följer exempel där samtliga popups är konfigurerade:

```html
<popup done id="exposure_first">
    **Bra jobbat! Nu har du skapat din första exponering!**
    
    Nu kan du välja att skapa fler exponeringar eller att planera den du har skapat.
    
    <button data-action="hidepopups">Stäng</button>
</popup>

<popup id="exposure_custom_situation">
  **Egen situation**
  
  Du rekommenderas att använda någon av de färdiga situationer som passar bäst in men du kan också skapa din egen situation.
  
  <button data-action="exposure_create_custom_situation,hidepopups">Skapa egen</button>
  <button class="btn-secondary" data-action="hidepopups">Stäng</button>
</popup>
```

### Alkoholdagbok

Denna nyckelövning passar bäst med typen progress-key-exercise då vissa steg måste göras innan kommande steg kan påbörjas.

Övningen är uppdelad i fyra olika element vilket bör fördelas i olika sektioner:
- ```<alcohol-goal>``` - Första steget i övningen där användaren väljer mellan att inte dricka alls eller ett kontrollerat drickande. Knapparna kan konfigureras genom att specificera dom med namnen alcohol_goal_no_drinking_button och alcohol_goal_managed_drinking_button (se exempel).
- ```<alcohol-configuration>``` - Andra steget i övningen. Här väljer användaren vilka gränser som skall gälla för målet och datum när registreringen skall påbörjas.
- ```<alcohol-list>``` - Tredje steget i övningen. Här kan användaren få en överblick över sitt drickande och välja att registrera dagar. Detta element konfigureras också med hur lång period som skall registreras (se exampel).
- ```<alcohol-register>``` - Del av tredje steget i övningen. Här kan användaren registrera hur många enheter som konsumerats för varje dag.

Om det skall finnas en sektion för utvärdering av övningen så måste ```<section>```-elementet ha satt ```name``` till ```alcohol_review_section``` för att navigeringen skall fungera korrekt. Se exempel nedan.

Exempel:
```html
<popup done id="alcohol_sober_popup">
    Du har valt att inte dricka alls de kommande fyra veckorna - vad bra!

    När du har valt detta kommer du inte kunna ändra till "kontrollerat drickande".

    <button data-action="hidepopups,next">Välj inte dricka alls</button>
    <button class="btn-secondary" data-action="hidepopups">Avbryt</button>
</popup>

<popup done id="alcohol_limit_change_when_no_drinking_popup">
    Du har valt att inte dricka alls i föregående steg men väljer nu istället ett kontrollerat drickande om nu frångår förvalda gränser.

    <button data-action="hidepopups">Ok</button>
</popup>

<popup done id="alcohol_invalid_limits">
    **Felaktiga gränser**

    Du har inte valt alla gränser eller så går ett eller flera val inte ihop.

    Du kan till exempel inte välja:
    - 7 dagar helt utan alkohol och något annat än max 0 glas per dag eller vecka.
    - Max 1 glas per vecka och max 2 glas per dag.

    <button data-action="hidepopups">Stäng</button>
</popup>

<section title="1. Sätta mål">
    **Vad är ditt mål för de följande fyra veckorna?**

    Inte dricka alkohol alls (0 enheter) eller om du vill öva på så kallat kontrollerat drickande och bestämma en gräns för hur många enheter du vill dricka.

    <alcohol-goal>
        <button id="alcohol_goal_no_drinking_button" data-action="popup" data-popupid="alcohol_sober_popup">Inte dricka alls</button>
        <button id="alcohol_goal_managed_drinking_button" data-action="next">Kontrollerat drickande</button>
    </alcohol-goal>
</section>

<section title="Dina mål" separate-view>
    <alcohol-configuration>
        <sub-section title="Vad är ett standardglas?" top-image="icons/standardDrinks.svg" collapsable>
            <div class="alcohol-standard-drinks">
                | Enhet | Antal standardglas |
                | ----- | ------------------ |
                | En liten starköl (33 cl) | 1 st |
                | Ett glas vin (10-15 cl) | 1 st |
                | Drink/shot på 4 cl sprit | 1 st |
                | Ett litet glas starkvin (8 cl) | 1 st |
                | En halvliter starköl (50 cl) | 1.5 st |
                | Ett glas vin på restaurang | 1.5 st |
                | En flaska vin (75 cl) | 6 st |
                | En flaska sprit (70 cl) | 18 st |
            </div>
        </sub-section>
    </alcohol-configuration>

    <button data-action="next,save">Spara</button>
    <button class="btn-secondary" data-action="previous">Avbryt</button>
</section>

<section title="2. Registrera antal enheter alkohol">
    <alcohol-list duration-weeks=3>
    </alcohol-list>
</section>

<section title="Registrera antal" separate-view>
    <sub-section>
        Välj hur många standardglas du har druckit.
    </sub-section>

    <sub-section title="Vad är ett standardglas?" top-image="icons/standardDrinks.svg" collapsable>
        <div class="alcohol-standard-drinks">
            | Enhet | Antal standardglas |
            | ----- | ------------------ |
            | En liten starköl (33 cl) | 1 st |
            | Ett glas vin (10-15 cl) | 1 st |
            | Drink/shot på 4 cl sprit | 1 st |
            | Ett litet glas starkvin (8 cl) | 1 st |
            | En halvliter starköl (50 cl) | 1.5 st |
            | Ett glas vin på restaurang | 1.5 st |
            | En flaska vin (75 cl) | 6 st |
            | En flaska sprit (70 cl) | 18 st |
        </div>
    </sub-section>

    <alcohol-register>
    </alcohol-register>
</section>

<section title="3. Utvärdera nyckelövning" name="alcohol_review_section">
    **Hur har det gått? Vad har du lärt dig?**

    <textarea name="review" rows=5 placeholder="Skriv ditt svar här"></textarea>

    <button data-action="save,complete">Spara</button>
</section>
```

#### Konfiguration

##### Antal veckor

För att konfigurera hur många veckor som alkoholdagboken skall pågå då användaren kan registrera konsumtion så sätts attributet ```duration-weeks``` i elementet ```alcohol-list```.

Exempel:
```html
<alcohol-list duration-weeks=1>
</alcohol-list>
```
##### Beskrivning av standardglas

Beskrivningen över vad ett standardglas innebär styrs helt från markdown genom att skapa ett ```div```-element med ```class``` satt till ```alcohol-standard-drinks``` och sedan innehålla en tabell.

Exempel:
```html
<div class="alcohol-standard-drinks">
    | Enhet | Antal standardglas |
    | ----- | ------------------ |
    | En liten starköl (33 cl) | 1 st |
    | Ett glas vin (10-15 cl) | 1 st |
    | Drink/shot på 4 cl sprit | 1 st |
    | Ett litet glas starkvin (8 cl) | 1 st |
    | En halvliter starköl (50 cl) | 1.5 st |
    | Ett glas vin på restaurang | 1.5 st |
    | En flaska vin (75 cl) | 6 st |
    | En flaska sprit (70 cl) | 18 st |
</div>
```

##### Knappar

Följande knappar går att ändra på genom att specificiera dom med rätt ```name``` i respektive element:

| element | namne | beskrivning |
| ------- | ------------- | ----------- |
| ```<alcohol-goal>``` | alcohol_goal_no_drinking_button | Knapp för att välja inget drickande |
| ```<alcohol-goal>``` | alcohol_goal_managed_drinking_button | Knapp för att välja kontrollerat drickande |

##### Parametrar

Följande parametrar går att ändra på genom att sätta följande attribut i respektive element:

| element | attribut-namn | beskrivning |
| ------- | ------------- | ----------- |
| ```<alcohol-list>``` | duration-weeks | Antal veckor som alkoholdagboken skall pågå. Default är 4 |

##### Texter / Labels

Samtliga texter som visas i övningen kan konfigureras genom att sätta attribut för respektive element, exempel med alla konfigurerbara attribut:

```html
<alcohol-configuration
    label-into-no-drinking="Du har valt att inte dricka alls de kommande veckorna"
    label-intro-managed-drinking="Du ska nu få sätta dina egna gränser för din alkoholkonsumption"
    label-sober-days-per-week-title="Hur många dagar per vecka helt utan alkohol?"
    label-sober-days-per-week-text="Riskabel alkoholkonsumtion är om du dricker 14 eller fler glas per vecka om du är man eller 9 eller fler glas per vecka om du är kvinna. Att dricka sig berusad innebär också alltid en risk."
    label-drinks-per-day-title="Hur många standardglas är max på en dag?"
    label-drinks-per-day-text="Om du dricker fler än 4 glas som man, flera än 3 glas som kvinna vid ett och samma tillfälle, eller om du har över 0,6 promille i blodet räknas det som berusning oavsett om du känner dig berusad eller inte. Om du dricker mindre än detta räknas det som måttlig alkoholkonsumtion."
    label-drinks-per-week-title="Hur många standardglas är max på en vecka?"
    label-drinks-per-week-text="Riskabel alkoholkonsumtion är om du dricker 14 eller fler glas per vecka om du är man eller 9 eller fler glas per vecka om du är kvinna. Att dricka sig berusad innebär också alltid en risk."
    label-start-date-title="Från när vill du börja registerara din alkoholkonsumtion?"
    label-start-date-text="Lättaste sättet att få en överblick är att börja med en måndag, välj därför om du vill börja registrera från och med måndag denna vecka eller nästa vecka."
    label-start-date-this-week="Denna vecka ({})"
    label-start-date-next-week="Nästa vecka ({})"
    label-pick="välj"
    label-limits-title="Mina egna gränser per vecka"
    label-limits-days-sober="Dagar utan alkohol"
    label-limits-drinks-per-day="Max glas / dag"
    label-limits-drinks-per-week="Max glas / vecka"
>
</alcohol-configuration>

<alcohol-list
    duration-weeks=1
    label-register="Registrera enheter"
    label-limits-title="Mina egna gränser per vecka"
    label-limits-days-sober="Dagar utan alkohol"
    label-limits-drinks-per-day="Max glas / dag"
    label-limits-drinks-per-week="Max glas / vecka"
    label-week="Vecka"
    label-drinks-per-day="Glas / dag"
    label-drinks-per-week="Glas / vecka"
    label-days-sober="Dagar utan alkohol"
    label-all-days-registered-title="Bra jobbat!"
    label-all-days-registered-text="Nu har du registrerat all din alkoholkonsumtion fram till idag. Välkommen tillbaka imorgon för att registrera mer."
    label-duration-over-title="Nu har du registrerat alkohol i {}!"
    label-duration-over-text="Prova gärna att göra nyckelövningen en gång till - då kan du prova med nya gränser för din alkoholkonsumtion."
    label-review-exercise="Utvärdera nyckelövning"
    label-standard-drinks-title="Vad är ett standardglas?"
    label-edit-save-button="Spara"
    label-edit-cancel-button="Avbryt"
    label-edit-registered-days="Registrerade dagar:"
    label-before-start-title="Bra jobbat!"
    label-before-start-text="Nu har du satt upp dina mål, välkommen tillbaka {} för att registrera din första dag."
    label-summar-prefix="Hittills"
>
</alcohol-list>

<alcohol-register
    label-missing-days="Dagar du inte har registrerat din alkoholkonsumtion:"
    label-pick="Välj"
    label-save-button="Spara"
    label-cancel-button="Avbryt"
>
</alcohol-register>
```

##### Popups

Popups kan konfigureras genom att sätta korrekt id på en popup-tag.
Följande id finns tillgängliga:
- ```alcohol_limit_change_when_no_drinking_popup``` (när användaren valt att inte dricka alls men sedan ändrar på gränserna till ett kontrollerat drickande)
- ```alcohol_invalid_limits``` (när användaren har valt gränser/mål som inte stämmer överens med varandra, t.ex. max antal glas i veckan 1 och max antal glas per dag 2)

Nedan följer exempel där samtliga popups är konfigurerade:

```html
<popup done id="alcohol_limit_change_when_no_drinking_popup">
    Du har valt att inte dricka alls i föregående steg men väljer nu istället ett kontrollerat drickande om nu frångår förvalda gränser.

    <button data-action="hidepopups">Ok</button>
</popup>

<popup done id="alcohol_invalid_limits">
    **Felaktiga gränser**

    Du har inte valt alla gränser eller så går ett eller flera val inte ihop.

    Du kan till exempel inte välja:
    - 7 dagar helt utan alkohol och något annat än max 0 glas per dag eller vecka.
    - Max 1 glas per vecka och max 2 glas per dag.

    <button data-action="hidepopups">Stäng</button>
</popup>
```

### Journal

Verktyget Journal är flexibel och kan användas till flera olika övningar.
Den används t.ex. i Daglig Aktivering och Orosstund.

Användaren fyller varje dag i information och får en överblick av hurvida i fylld information är positiv eller om icke-ifylld information är negativt.
Efter en vecka så kan användaren utvärdera veckan.

Informationen som fylls i styrs av handledaren som skapat övningen och kan vara utformade med hjälp av alla generella komponenter som kan använas i vanliga övningar.

För att använda verktyget så används taggen ```<journal>```. För att styra vad som skall registreras varje dag så används taggen ```<journal-entry>```.
Det kann finnas flera ```<journal-entry>```. Innehållet i ```<journal-entry>``` kan vara generellt innehåll som i vilken önving som helst.
Kom ihåg att alla input-fält (inputrutor, ja/nej-knappar, skattning etc.) måste ha ett unikt ```name```-attribut!.

Innehåll i ```<journal-entry>``` kan visas/gömmas beroende på om användaren anger att något har gjorts eller ej den dagen,
detta görs genom att lägga innehåll som skall visas/gömmas i en div med class ```data-hide-on-no-entry```. Se exempel nedan.

Exempel på Orosstund som använder sig utav ```<journal>```:
```html
<section title="Orosstund">
    Välkommen till Nyckelövning - Orosstund. Här kan du registrera din dagliga oro.

    <br>

    <button data-action="next,save">Börja nu</button>
</section>

<section title="Registrera orosstund">
    <journal
        weeks=2
        review-each-week
        auto-expand-current-day
        display-today-label
        label-save-button="Spara"
        label-week-header="Vecka {}"
        label-pick=""
        label-today="Idag {}"
        label-review-week-button="Utvärder veckan"
        label-review-week="Vad tycker jag om veckan som gått?"
        label-duration-over-title="Färdig med övningen!"
        label-duration-over-text="Du är nu färdig med övningen, bra jobbat! Du kan välja att starta en ny övning i menyn om du vill."
    >
        <journal-entry results-header="Registrerad" has-entry="ja_oro">
            <checkbox name="ja_oro" background>Jag har oroat mig idag</checkbox>
            <div data-hide-on-no-entry>
                <br>
                <label>**Hur kände du dig när du gjorde det?**</label>
                <multi-select name="kanslor">
                    <option>Glad</option>
                    <option>Ledsen</option>
                    <option>Hoppfull</option>
                    <option>Skeptisk</option>
                    <option>Lugn</option>
                    <option>Orolig</option>
                    <option>Fokuserad</option>
                    <option>Splittrad</option>
                </multi-select>
                <br>
                <label>**Utveckla gärna**</label>
                <textarea rows="3" name="behagligt" placeholder="Skriv här"></textarea>
            </div>

            <br>

            <div class="bubble collapsable">
                **Tips!**

                <div class="bubble-page">
                    Tipsa om något.
                </div>
            </div>
        </journal-entry>
    </journal>

    <button data-action="next">Utvärdera övningen</button>
</section>

<section title="Utvärdera veckan">
    **Vad tycker jag om veckorna som gått?**

    <textarea name="utvardering_ovning"></textarea>
    <button data-action="save,complete">Klar!</button>
</section>
```

Exempel på Daglig Aktivering som använder sig av ```<journal>```:

```html
<section title="Daglig aktivering">
    Välkommen till Nyckelövning - Daglig aktivering. Här kan du registrera din dagliga aktivering - och sen utvärdera hur veckan har gått!

    <br>

    <sub-section title="Mina produktiva aktiviteter" collapsable>
        <textarea rows="5" name="produktiva_aktiviteter" data-from-namespace="dagligaktivering_intro"></textarea>
    </sub-section>

    <sub-section title="Mina behagliga aktiviteter" collapsable>
        <textarea rows="5" name="behagliga_aktiviteter" data-from-namespace="dagligaktivering_intro"></textarea>
    </sub-section>

    <sub-section title="Mina fysiska aktiviteter" collapsable>
        <textarea rows="5" name="fysiska_aktiviteter" data-from-namespace="dagligaktivering_intro"></textarea>
    </sub-section>

    <button data-action="next,save">Börja nu</button>
</section>

<section title="Registrera daglig aktivering">
    <journal
        auto-expand-current-day
        show-missing-day-icon
        show-registered-nothing-icon
        display-today-label
        label-save-button="Spara"
        label-week-header="Vecka {}"
        label-pick="Välj"
        label-today="Idag {}"
    >
        <journal-entry results-header="Produktivt" has-entry="ja_produktivt">
            <sub-section>
                <label>**Har jag gjort något produktivt idag?**</label>
                <yes-no background name="ja_produktivt"></yes-no>
                <div data-hide-on-no-entry>
                    <br>
                    <label>**Vad?**</label>
                    <textarea rows="3" name="produktivt" placeholder="Skriv ditt svar här"></textarea>
                </div>
            </sub-section>
        </journal-entry>

        <journal-entry results-header="Behagligt" has-entry="ja_behagligt">
            <sub-section>
                <label>**Har jag gjort något behagligt idag?**</label>
                <yes-no background name="ja_behagligt"></yes-no>
                <div data-hide-on-no-entry>
                    <br>
                    <label>**Vad**</label>
                    <textarea rows="3" name="behagligt" placeholder="Skriv ditt svar här"></textarea>
                </div>
            </sub-section>
        </journal-entry>

        <journal-entry results-header="Fysiskt" has-entry="ja_fysiskt">
            <sub-section>
                <label>**Har jag gjort något idag som är fysiskt?**</label>
                <yes-no background name="ja_fysiskt"></yes-no>
                <div data-hide-on-no-entry>
                    <br>
                    <label>**Vad**</label>
                    <textarea rows="3" name="fysiskt" placeholder="Skriv ditt svar här"></textarea>
                </div>
            </sub-section>
        </journal-entry>
    </journal>

    <button data-action="next">Utvärdera veckan</button>
</section>

<section title="Utvärdera veckan">
    **Vad tycker jag om min aktivering veckan som gått?**

    <textarea name="utvardering"></textarea>
    <button data-action="save,complete">Klar!</button>
</section>
```

#### Konfiguration

##### Inställningar

Inställningar för ```<journal>``` kan göras genom följande attribut:

| Attribut | Beskrivning |
| -------- | ----------- |
| weeks | Antal veckor som journalen skall pågå. Default är 1. |
| review-each-week | Visa knapp och inputfält för att göra utvärderingar varje vecka. |
| auto-expand-current-day | Dagens datum fälls automatiskt ut när övningen öppnas upp. |
| display-today-label | Visa attributet ```label-today``` istället för standarddatum för dagens datum. |
| show-missing-day-icon | Visa en ikon med gult frågetecken om en dag inte är registrerad. |
| show-registered-nothing-icon | Visa en ikon med rött kryss om valt att det inte finns något att registrera. |
| do-not-show-alert-when-done | Visa inte informationsruta när veckorna har passerat och övningen är klar. |

Inställningar för ```<journal-entry>``` kan göras genom följande attribut:

| Attribut | Beskrivning |
| -------- | ----------- |
| results-header | Rubrik för kolumnen som visas i veckosammanfattningen. |
| has-entry | Namn på element som styr hurvida användaren har något att fylla i eller ej. Används för att t.ex peka ut en kryssruta som säger "Jag har gjort något idag" |
| has-no-entry | Namn på element som styr hurvida användaren har något att fylla i eller ej. Används för att t.ex peka ut en kryssruta som säger "Jag har INTE gjort något idag" |

##### Texter / Labels

Samtliga texter som visas i övningen kan konfigureras genom att sätta attribut:

```html
<journal
    label-week-header="Vecka {}"
    label-save-button="Spara"
    label-save-review-button="Spara utvärdering"
    label-pick="Välj"
    label-today="Idag {}"
    label-input="Skriv ditt svar här"
    label-review-week-button="Utvärdera veckan"
    label-review-week="Vad tycker du om veckan som gått?"
    label-duration-over-title="Färdig med övningen!"
    label-duration-over-text="Du är nu färdig med övningen, bra jobbat! Du kan välja att starta en ny övning i menyn om du vill."
>
</journal>
```

# Speciellt applikationsinnehåll
Visst innehåll som t.ex. "Min sida" går att styra genom att i BASS skapa en modul med taggen "eliza-special-content" och sedan arbetsblad i den modulen med specifika taggar.

Innehållet i arbetsbladen specifieras precis på samma sätt som för vanliga övningar.

## Min sida
Sidan "Min sida" går att styra genom att skapa ett arbetsblad med taggen "my-page" och lägga det i specialmodulen med taggen "eliza-special-content".

Exempel på hur "Min sida" kan se ut med information kring behandlingstid och användandet av en action för att få "kontakta-mig-support":
```html
<popup id="popup_support_confirm">
    Vill du att vi ringer upp dig om 1-2 arbetsdagar?

    <button data-action="hidepopups,collapse_sub_sections,send_support_request,popup" data-popupid="popup_support_done" data-support-message="Användaren har begärt att få kontakt med handläggare">Ja - kontakta mig</button>
    <button data-action="hidepopups">Avbryt</button>
</popup>

<popup id="popup_support_done">
    **Tack!**

    Nu kommer en handläggare hos oss höra av sig till dig inom 1-2 arbetsdagar, tänk på att samtalet ka komma från ett dolt eller okänt nummer.

    <button data-action="hidepopups">Stäng</button>
</popup>

<section title="MIN SIDA">
    <center>
    	# Min behandlingstid

    	<treatment-info></treatment-info>
    </center>

    <br>

    <sub-section title="Support" collapsable>
        Vill du få hjälp med verktyget? Väljer du att bli kontaktad kommer vi ringa upp dig inom 1-3 arbetsdagar.

        <button data-action="popup" data-popupid="popup_support_confirm">Kontakta mig</button>

        Eller så kan du kontakta projektets koordinator per telefon: [08-888 88 88](tel:088888888)
    </sub-section>

    <sub-section title="Akut försämrat mående" collapsable>
        Om du börjar må akut psykiskt dåligt kan du vända dig till:

        **Jourmottagningen på Psykiatri Sydväst**
        Alla dagar kl 08.00 - 22.00
        Telefon: [08-585 849 20](tel:0858584920)

        Övriga tider kan du vända dig till:

        **Akutmottagningen vid Sankt Görans sjukhus**
        Telefon: [08-123 492 00](tel:0812349200)
    </sub-section>

    <sub-section title="Om sekretess" collapsable>
    	<privacy-notice></privacy-notice>
    </sub-section>

    <br>

    <messages-button></messages-button>
    
    <button data-action="logout">Logga ut</button>
</section>
```

## Översättningar (och texter i applikationen)
De texter som inte går att konfigurera genom attribut på element kan justeras genom att
skapa ett arbetsblad med taggen ```eliza-settings``` och lägga detta i modulen med
taggen ```eliza-special-content```.

Det finns även möjlighet att lägga in översättningar och välja vilket språk som skall
användas i applikationen.

Nedan följer exempel på de texter som är konfigurerbara:

```json
{
	"language": "sv",
	"translations": {
		"general_yes": {
			"sv": "Ja",
			"en": "Yes"
		},
		"general_no": {
			"sv": "Nej",
			"en": "No"
		},
		"general_close": {
			"sv": "Stäng",
			"en": "Close"
		},
		"general_pick": {
			"sv": "Välj",
			"en": "Pick"
		},
		"general_today": {
			"sv": "Idag",
			"en": "Today"
		},
		"general_hours": {
			"sv": "Timmar",
			"en": "Hours"
		},
		"general_minutes": {
			"sv": "Minuter",
			"en": "Minutes"
		},
		"general_hoursShort": {
			"sv": "tim",
			"en": "hrs"
		},
		"general_minutesShort": {
			"sv": "min",
			"en": "min"
		},
		"general_MondayShort2": {
			"sv": "Må",
			"en": "Mo"
		},
		"general_TuesdayShort2": {
			"sv": "Ti",
			"en": "Tu"
		},
		"general_WednesdayShort2": {
			"sv": "On",
			"en": "We"
		},
		"general_ThursdayShort2": {
			"sv": "To",
			"en": "Th"
		},
		"general_FridayShort2": {
			"sv": "Fr",
			"en": "Fr"
		},
		"general_SaturdayShort2": {
			"sv": "Lö",
			"en": "Sa"
		},
		"general_SundayShort2": {
			"sv": "Sö",
			"en": "Su"
		},
		"general_monthJan": {
			"sv": "Jan",
			"en": "Jan"
		},
		"general_monthFeb": {
			"sv": "Feb",
			"en": "Feb"
		},
		"general_monthMar": {
			"sv": "Mar",
			"en": "Mar"
		},
		"general_monthApr": {
			"sv": "Apr",
			"en": "Apr"
		},
		"general_monthMay": {
			"sv": "Maj",
			"en": "May"
		},
		"general_monthJun": {
			"sv": "Jun",
			"en": "Jun"
		},
		"general_monthJul": {
			"sv": "Jul",
			"en": "Jul"
		},
		"general_monthAug": {
			"sv": "Aug",
			"en": "Aug"
		},
		"general_monthSep": {
			"sv": "Sep",
			"en": "Sep"
		},
		"general_monthOct": {
			"sv": "Okt",
			"en": "Oct"
		},
		"general_monthNov": {
			"sv": "Nov",
			"en": "Nov"
		},
		"general_monthDec": {
			"sv": "Dec",
			"en": "Dec"
		},
		"general_count_0": {
			"sv": "Noll",
			"en": "Zero"
		},
		"general_count_1": {
			"sv": "Ett",
			"en": "One"
		},
		"general_count_1_alt": {
			"sv": "En",
			"en": "One"
		},
		"general_count_2": {
			"sv": "Två",
			"en": "Two"
		},
		"general_count_3": {
			"sv": "Tre",
			"en": "Three"
		},
		"general_count_4": {
			"sv": "Fyra",
			"en": "Four"
		},
		"general_count_5": {
			"sv": "Fem",
			"en": "Five"
		},
		"general_count_6": {
			"sv": "Sex",
			"en": "Six"
		},
		"general_count_7": {
			"sv": "Sju",
			"en": "Seven"
		},
		"general_count_8": {
			"sv": "Åtta",
			"en": "Eight"
		},
		"general_count_9": {
			"sv": "Nio",
			"en": "Nine"
		},
		"general_offlineText": {
			"sv": "Saknar internetanslutning, dina osparade ändringar kan gå förlorade. Vänta tills du har anslutning igen och spara då dina osparade ändringar.",
			"en": "Connection lost, unsaved changes may be lost. Wait for connection to be re-established and then save your unsaved changes."
		},
		"auth_sessionTimedOutHeader": {
			"sv": "Ange lösenord igen",
			"en": "Enter password again"
		},
		"auth_sessionTimedOutText": {
			"sv": "Du har varit inaktiv en lång stund och behöver ange ditt lösenord för att bekräfta att du fortfarande använder systemet. Var vänlig ange ditt lösenord nedan för att inte bli utloggad.",
			"en": "You have been inactive for a while and need to enter your password to confirm that you are still active. Please enter your password to stay logged in."
		},
		"auth_confirmActiveHeader": {
			"sv": "Bekräfta att du är aktiv",
			"en": "Confirm that you are active"
		},
		"auth_confirmActiveText": {
			"sv": "Du har varit inaktiv en lång stund och behöver bekräfta att du fortfarande använder systemet. Var vänlig klicka på knappen nedan för att inte bli utloggad.",
			"en": "You have been inactive for a while and need to confirm that you are still active. Please click the button below to stay logged in."
		},
		"auth_confirmActive": {
			"sv": "Bekräfta",
			"en": "Confirm"
		},
		"auth_logOutCountdown": {
			"sv": "Tid till utloggning: {} min {} sek",
			"en": "Logged out in: {} min {} sec"
		},
		"auth_enterPassword": {
			"sv": "Ange lösenord",
			"en": "Enter password"
		},
		"auth_logIn": {
			"sv": "Logga in",
			"en": "Log in"
		},
		"auth_logOut": {
			"sv": "Logga ut",
			"en": "Log out"
		},
		"auth_logInFailed": {
			"sv": "Inloggning misslyckades",
			"en": "Login failed"
		},
		"auth_logInFailedWrongPassword": {
			"sv": "Fel lösenord",
			"en": "Wrong password"
		},
		"auth_logInFailedTooManyTries": {
			"sv": "För många inloggningsförsök, vänta {} sekunder",
			"en": "Too many login attempts, try again in {} seconds"
		},
		"auth_confirmActiveFailed": {
			"sv": "Misslyckades att bekräfta",
			"en": "Failed to confirm"
		},
		"mainMenu_mainMenu": {
			"sv": "Huvudmeny",
			"en": "Main"
		},
		"mainMenu_tools": {
			"sv": "Verktyg",
			"en": "Tools"
		},
		"mainMenu_myPage": {
			"sv": "Min sida",
			"en": "My page"
		},
		"messages_messages": {
			"sv": "Meddelanden",
			"en": "Messages"
		},
		"messages_newMessage": {
			"sv": "Nytt meddelande",
			"en": "New message"
		},
		"messages_newMessages": {
			"sv": "nya meddelanden",
			"en": "New messages"
		},
		"messages_authorMe": {
			"sv": "Mig",
			"en": "Me"
		},
		"messages_noMessages": {
			"sv": "Inga meddelanden",
			"en": "No messages"
		},
		"messages_send": {
			"sv": "Skicka",
			"en": "Send"
		},
		"messages_sent": {
			"sv": "Skickat",
			"en": "Sent"
		},
		"messages_by": {
			"sv": "Av",
			"en": "By"
		},
		"exercies_instructionsText": {
			"sv": "För att bläddra fram och tillbaka, dra korten till vänster eller höger!",
			"en": "To navigate, swipe the cards left or right!"
		},
		"exercies_navigateNext": {
			"sv": "Nästa",
			"en": "Next"
		},
		"exercies_navigatePrevious": {
			"sv": "Tillbaka",
			"en": "Previous"
		},
		"keyExercies_addNewInstance": {
			"sv": "Lägg till ny",
			"en": "Add new"
		},
		"keyExercies_lockedContent": {
			"sv": "Låst innehåll",
			"en": "Locked content"
		},
		"keyExercies_lockedContentText": {
			"sv": "När du har arbetat klart med avsnitten i din Huvudmeny kan du arbeta med verktyget här.",
			"en": "You can work with tools here when you have completed work in the main menu."
		},
		"keyExercies_edit": {
			"sv": "Redigera verktyg",
			"en": "Edit tool"
		},
		"keyExercies_editWithAddText": {
			"sv": "Här kan du ta bort eller lägga till verktyg, tänk på att när du raderat dem kan du inte få tillbaka dem.",
			"en": "Remove or add tool instances, remember that a removed instance is lost and cannot be retrived."
		},
		"keyExercies_editOnlyRemoveText": {
			"sv": "Här kan du ta bort verktyg, tänk på att när du raderat dem kan du inte få tillbaka dem.",
			"en": "Remove tool instances, remember that a removed instance is lost and cannot be retrived."
		},
		"keyExercies_removeInstance": {
			"sv": "Radera",
			"en": "Remove"
		},
		"keyExercies_removeInstanceConfirmationTitle": {
			"sv": "Radera nyckelövning",
			"en": "Remove tool instance"
		},
		"keyExercies_removeInstanceConfirmationText": {
			"sv": "Vill du verkligen radera nyckelövningen",
			"en": "Are you sure you want to delete the tool instance"
		},
		"keyExercies_editSection": {
			"sv": "Ändra",
			"en": "Edit"
		},
		"keyExercies_editSectionAbort": {
			"sv": "Avbryt",
			"en": "Abort"
		},
		"problemSolving_instructionsOverlayText": {
			"sv": "Nu är det dags att lista och välja lösningar. Du kan med menyn enkelt gå mellan de två!",
			"en": "Time to list and pick solutions. You can easily navigate between listing and picking in the menu!"
		},
		"problemSolving_instructionsOverlayListSolutions": {
			"sv": "Lista lösning",
			"en": "List solution"
		},
		"problemSolving_instructionsOverlayPickSolutions": {
			"sv": "Välj lösning",
			"en": "Pick solution"
		},
		"problemSolving_noSolutionsListed": {
			"sv": "Du har inte listat några förslag ännu",
			"en": "You have no listed solutions yet"
		},
		"sleepWindow_sleepWindow": {
			"sv": "Sömnfönster",
			"en": "Sleep window"
		},
		"sleepWindow_timeInBed": {
			"sv": "Tid i sängen",
			"en": "Time in bed"
		},
		"sleepWindow_timeAsleep": {
			"sv": "Sömn",
			"en": "Asleep"
		},
		"sleepWindow_sleepEfficiency": {
			"sv": "Sömneffektivitet",
			"en": "Sleep efficiency"
		},
		"rangeComponent_pickValue": {
			"sv": "Välj ett värde:",
			"en": "Pick a value:"
		}
	}
}
```

## Mappning mot Instrument i BASS
Resultat från "assessments" och "instruments" kan hämtas från BASS. För att peka ut en assessment och dess innehåll så
behöver en mappning göras i ett arbetsblad med taggen ```eliza-assessment-mapping``` och läggas till i modulen med taggen ```eliza-special-content```.
Flera arbetsblad med taggen kan läggas till för att skapa mappningar mot flera olika assessments och instrument.

Exempel på modulen `eliza-special-content` när ett arbetsblad med mappning har lagts till:
![Eliza Special Content](/docs/img/eliza-special-content.png)

Exempel på arbetsblad med mappning:
![Instrument mapping](/docs/img/assessment-mapping.png)

Innehållet i arbetsbladet är en JSON-struktur som innehåller information som pekar ut en viss assessment och instrument i BASS,
samt dymamisk information om varje fråga i instrumentet. Den dynamiska informationen är typisk texten för själva frågan då den
informationen inte går att hämta från BASS. Man ger också mappningen ett namn som kommer användas i arbetsbladen för att hämta
rangordnade resultat från instrumenten.

Det är inte helt enkelt att jobba med en stor JSON-struktur direkt i BASS så det rekommenderas att använda lämpligt verktyg som
t.ex. VS Code eller liknande editor (det finns också ett par online-verktyg, t.ex: https://jsoneditoronline.org/)

`assessmentLabel` och `instrumentId` är de två fält som knyter mot BASS och används för att hämta rätt assessment och instrument.
Värdena för dessa fält kan hittas i BASS:
- `instrumentId` hittas under "Instruments", `Id`-kolumnen i tabellen.
- `assessmentLabel` hittas under "Assessments" (efter att projekt är valt), editera en assessment och titta på fältet `Custom label` i formuläret.

Kolla med Brjann om du behöver hjälp med att hitta rätt värden.

Exempel på mappning:
```json
{
    "name": "my-assessment",
    "assessmentLabel": "ST",
    "instrumentId": "586623",
    "questions": [
	{
	    "id": "1a",
	    "text": "Folk kommer att tvivla på min förmåga eftersom jag stammar.",
	    "example1": "Vaje nyckel i objektet här är dynamiskt och kommer att kunna hämtas från arbetsbladen",
	    "example2": "Exempel 2 hämtat från mappningen för 1a om att folk kommer att tvivla på min förmåga eftersom jag stammar."
	}
    ]
}
```

En större .json-fil med exempel på mappning från ett riktigt instrument kan hittas [här](/docs/assessment-mapping-example.json).

# Rapporeringsverktyg
Det finns möjlighet att skapa en rapport utifrån en databas-dump-fil (*Brjann vet hur man når verktyget och han ordnar även dump-filen*).

I Eliza-leveransen så finns det en reportIndex.html där rapporteringsverktyget finns tillgängligt.

I dagsläget så finns det endast stöd för att plocka ut data ur nyckelövningarna Exponering och Problemlösning.

Datan som plockas ut kommer att grupperas på varje användare som finns tillgänglig i dump-filen.

När dump-filen är inläst så kommer, för varje övning, en sammanfattning presenteras i UI:t och det kommer gå att ladda ner en .CSV-fil med samtlig data per användare.

Den statistik som kommer finnas tillgänglig i .CSV-filen är följande för respektive övning:

**Exponering**

| Benämning | Beskrivning |
| --------- | ----------- |
| Deltagar-ID | Det interna ID ("Internal Id") som används i BASS för att identifiera användaren. |
| Valda situationer | Total antal valda situationer (kort) som användaren har svarat "Stämmer" på. |
| Planerade exponeringar | Total antal exponeringar som användaren har planerat (skrivit en plan för). |
| Utförda exponeringar | Total antal exponeringar som användaren har utfört (exponeringar med antal gånger > 0) |
| Antal gånger utförda exponeringar | Totalt antal gånger som användaren har utfört exponeringar (summa av antal gånger för samtliga användarens exponeringar) |
| Utvärderade exponeringar | Total antal exponeringar som användaren har utvärderat (fyllt i text och/eller skattat) |

**Problemlösning**

| Benämning | Beskrivning |
| --------- | ----------- |
| Deltagar-ID | Det interna ID ("Internal Id") som används i BASS för att identifiera användaren. |
| Antal problem | Totalt antal problem som användaren har skapat (antal instanser av verktyget Problemlösning) |
| Listade lösningar | Totalt antal lösningar som användaren har listat/skapat |
| Valda lösningar | Totalt antal lösningar som användaren har valt (skrivit för- och nackdelar för och valt att arbeta med) |
| Planerade lösningar | Totalt antal lösningar som användaren har planerat (skrivit en plan för och satt ett datum) |
| Utvärderade lösningar | Total antal lösningar som användaren har utvärderat (skrivit en utvärdering för) |
| Borttagna lösningar | Totalt antal lösningar som användaren har tagit bort |
| input-[namn] | Totalt antal input-fält med namnet [namn] som användaren har fyllt i |

Om det t.ex. finns en textruta med attributet ```name="problem_beskrivning"``` och användaren har fyllt i rutan så kan datan se ut på följande sätt:

| Deltagar-ID | Antal problem | input-problem_beskrivning |
| ----------- | ------------- | ------------------------- |
| xxx         | 1             | 1                         |

Om användaren däremot inte har fyllt i rutan så skulle det se ut på följande sätt:

| Deltagar-ID | Antal problem | input-problem_beskrivning |
| ----------- | ------------- | ------------------------- |
| xxx         | 1             | 0                         |

Man kan på så vis använda dessa input-kolumner i datan till att lista ut hur många problem som t.ex. har en beskrivning, ett mål, en utvärdering etc.

# Jobba med resultat från Instrument från BASS
Det finns möjlighet att hämta resultat från "instrument" och "assessments" ifrån BASS och presentera dessa i Eliza.
För att mappa mot ett visst instrument/assessment och skapa information knutet till varje fråga så måste en mappning
skapas, se avsnittet [Mappning mot Instrument i BASS](#mappning-mot-instrument-i-bass) ovan.

Efter att en mappning har skapas så kan rangordnade resultat från instrumenten hämnas i ett arbetsblad genom att använda elementet `<dataview>`.

Exempel:

```html
**Den fråga du gav högst poäng i undersökningen:**
<dataview 
	data-from-assessment="my-assessment"
	data-key="text"
	data-index="0"
></dataview>

**Ett exempel från den fråga du gav högst poäng i undersökningen:**
<dataview 
	data-from-assessment="my-assessment"
	data-key="example1"
	data-index="0"
></dataview>

**Den fråga du gav näst högst poäng i undersökningen:**
<dataview 
	data-from-assessment="my-assessment"
	data-key="text"
	data-index="1"
></dataview>
```

För att välja en eller flera alternativ från ett rangordnat resultat så kan `<multi-select>` användas.

Exempel:
```html
<multi-select
    class="single-column"
    name="tanke1"
    options-from-assessment="my-assessment"
    assessment-data-key="text"
    assessment-data-index-range="0,4"
></multi-select>
```

Det valda alternativet/alternativen kan sedan visas som tidigare med `data-from-namespace` i `<input>` eller `<dataview>`:

```html
<input data-from-namespace="valavtankar22" name="tanke1"></input>
<dataview data-from-namespace="valavtankar22" data-key="tanke1"></dataview>
```

