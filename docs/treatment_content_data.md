# Generellt

Varje "treatment_content" blir en ikon i listan i huvudspåret. Varje modul blir ett eget "kort" (alltså en sektion med vit baksida). "Inför behandlingen" är t ex Välkommen-modulen.

## Tags

### group

Används endast för att gruppera ikoner i vyn huvudspåret, grupper med samma namn hamnar på samma **rad**. Används t ex så här:

    group=1

### icon

Används för att bestämma vilken ikon som övningen skall ha i listan. Följande ikoner finns att välja på (kombinera vänsterkolumen med färg-raden, t.ex. "intro-orange":

|           | -yellow | -orange | -green |
|---------- | ----- | ------ | ------ |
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

## Content

Content i treatment containers skrivs om till HTML i Eliza och fungerar lite annorlunda beroende på vilken "type" som specificerats ovan.

### Generellt - alla typer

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

#### Knappar

Knappar skapas med taggen `<button>` och kan ha olika "actions": save, next, previous, complete, popup. Det kan även finnas specifika actions för vissa special-element, t.ex. problemsolving.

**save** Sparar innehållet i samtliga inputs eller textareas i hela worksheetet  
**next** Flyttar användaren till nästa <section>  
**previous** Flyttar användaren till föregående <section>  
**complete** Markerar worksheetet som "complete", vilket låser upp nästa worksheet i listan, samt redirectar användaren till huvudspåret  
**popup** Visar en popup (se popup-sektionen för mer detaljer)  
**hidepopups** Döljer alla popupups  

Flera actions kan kombineras. Exempel:

    <button data-action="save">Spara</button>
    <button data-action="save,next">Färdig, visa nästa</button>

##### Validering av inputs

För att validera input-fält vid knapptryckning så kan ett attribut sättas. För att t.ex. validera att flera fält har text i sig:

```html
    <input type="text" name="namn">
    <input type="text" name="efternamn">
    <button data-action="save" data-validate="namn,efternamn">Spara</button>
```

#### Användar-genererad data, inputs

Det finns några olika inputs, dessa är:

```html
    <input type="text" name="ettNamn">
    <textarea rows="3" name="ettAnnatNamn">Kan ha fler eller färre rows också</textarea>
    <select name="ettTredjeNamn">
      <option value="something">Något</option>
      <option value="else">Något annat</option>
    </select>
    <input type="range" name="ettFjaerdeNamn" min="0" max="10">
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

#### Bild i en section

För att visa en bild vart som helst i en section gör man på samma sätt som för att visa en bild högst upp i en section, t.ex:

```html
<section>
	Text innan bilden
	
	![En bild](bildlänk)

	Text efter bilden
</section>
```

I ovanstående exempel så får dock bilden alltid maxbredd satt (skalar upp för att fylla upp hela sidan). Vill man justera
storleken på en bild så måste HTML-elementet ```<img>``` användas istället med tillhörande width/height attribut. T.ex:

```html
<section>
    Här kommer det en bild som har en procentuell bredd av sektionens bredd:
    
    <img src="icons/person01.svg" width="20%"/>
    
    Här kommer det en bild som är centrerad:
    
    <img src="icons/person01.svg" width="10%" class="center"/>
</section>
```

#### Ladda upp bilder

Det går att ladda upp bilder i adminet där treatment containers (alltså content i det här dokumentet) editeras. URL:en till bilderna kan listas ut genom att titta på URL:en till bildlänken i uppladdningsgränssnittet.

#### Tillgängliga bilder och ikoner

##### Exempelpersoner

För att lägga in en bild på en exempelperson så kan man göra följande:

```html
<section>
    Exempelperson:
    
    ![En person](icons/person03.svg)
</section>
```

Sökvägen till bilden skall alltså vara ```icons/personXX.svg``` där ```XX``` är siffror (t.ex. 01, 02 03, 15). För att se vilka siffror som mappar mot vilka personer, se följande karta:

![Karta över alla exempelpersoner](docs/all_persons.jpg)

#### Extra vertikalt utrymme

För att lägga till extra vertikalt utrymme, lägg till en `&nbsp;` mellan de två prylarna du vill ha utrymmet mellan. T ex så här:

    <section>
    	Lite text

    	&nbsp;

    	Text som nu är rätt långt ifårn "Lite text" ovanför
    </section>

#### Pratbubblor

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


#### Visa innehåll från en input

För att vissa innehållet i t ex ett input-fält eller textarea på en annan plats, gör så här:

    <div class="input-data" data-formname="namnetPåInputen"></div>

Hela div:en i sin helhet kommer bli ersatt av värdet på namnetPåInputen, i kursiv stil.

#### Popup

Popups är dolda tills de aktiveras med en action från t.ex. knapp eller input. De beskrivs i content som så här:

    <section>...</section>
    <popup id="uniktPopupId1">Innehåll i popupen</popup>
    <section>...</section>

För att göra en knapp som visar just den här popupen:

    <button data-action="popup" data-popupid="uniktPopupId1">Visa popup</button>
    
För att göra en input som visar just den här popupen vid ENTER:

    <input type="text" name="input-namn" data-enter-action="popup" data-popupid="uniktPopupId1">

##### Popup med medalj eller klarmarkering

En popup kan också ha en något annorlunda design, med en förstaprismedalj eller klarmarkering som bild. Denna används t ex i designskisserna som "slutruta" för carousel-typen.

```html
    <popup firstPlace id="uniktPopupId2">Innehåll i popupen</popup>
    <popup done id="uniktPopupId2">Innehåll i popupen</popup>
```

### carousel

Det finns inga specialare för content i carousel som inte också finns i key-exercise.

### Specifik funktionalitet för type=key-exercise och type=progress-key-exercise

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

#### Instanser

Nyckelövningar kan startas i flera olika instanser. För att sätta namn på en
instans (vilket kommer synas i menyerna) så kan attributet ```data-instance-name```
användas på en input.

För att t.ex. gör en input som styr namnet på en instans:

```html
    <input type="text" name="aName" data-enter-action="save" data-instance-name>
```

# Problemlösning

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

## Konfiguration

### Parametrar

Följade parametrar går att ändra på genom att sätta attribut i respektive problemlösnings-element:

| element | attribut-namn | beskrivning |
| ------- | ------------- | ----------- |
| ```<problem-solving>``` | solution-when-max-days | Anger max antal dagar som kan matas in vid plannering av en lösning. |

Exempel:  
```html
<problem-solving solution-when-max-days="14"></problem-solving>
```

### Knappar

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

### Texter / Labels

Samtliga texter som visas kan ändras genom att skicka med dom som attribut i
```<problem-solving-list>``` och ```<problem-solving>```, exempel för samtliga attribut:

```html
<problem-solving-list
    label-list-intro="Skriv ned så många förslag du bara kan på lösningar till ditt problem."
    label-pick-intro="Lista fördelar och nackdelar med de lösningar du har föreslagit, välj sen vilka du vill jobba vidare med!"
    label-solution-input="Skriv en lösning här"
    label-solution-pros="Fördelar"
    label-solution-cons="Nackdelar"
    label-solution-pros-input="Skriv fördelar här"
    label-solution-cons-input="Skriv nackdelar här"
    label-menu-list="Lista"
    label-menu-pick="Välj"
    label-solution-save-button="Spara"
    label-solution-pick-button="Välj"
    label-solution-picked="Lösning tillagd"
    label-continue-button="Gå vidare till testa & utvärdera!">
</problem-solving-list>
```

```html
<problem-solving 
    label-solution-plan="Planera när, var och hur det ska göras:"
    label-solution-plan-input="Skriv din plan här"
    label-solution-plan-when="Välj om hur många dagar du ska utvärdera:"
    label-solution-plan-when-input="Skriv antal dagar här"
    label-solution-planned-when="Utvärdera senast:"
    label-solution-review-emotions="Hur kände du dig när du gjorde det?"
    label-solution-review-text="Utveckla gärna:"
    label-solution-review-text-input="Skriv din text här">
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

### Popups

Popups i problemlösning kan konfigureras genom att sätta korrekt id på en popup-tag.  
Följande id finns tillgängliga:  
- ```problemsolving_first``` (när första lösningen är vald)
- ```problemsolving_reviewed``` (när en lösning har utvärderats)
- ```problemsolving_review_problem``` (när användaren klickar på knappen för att gå vidare till utvärdering av hela problemet )

Nedan följer exempel där samtliga popups för problemlösning är konfigurerade:

```html
<popup firstPlace id="problemsolving_first">
  **Toppen**
  
  Toppen! Du har nu planerat din första lösning. Nu kan du testa den på en gång - eller göra den en annan gång.
  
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

### Actions

Följande actions är specifika för problemlösning och kan sättas som action på t.ex. en knapp:

- ```problemsolving_enter_new_solution``` - Scrollar upp till början av sektionen och ställer markören i input-fältet för att mata in en ny lösning.

Exempel:  
```html
<button data-action="problemsolving_enter_new_solution">Lägg till fler lösningar</button>
```