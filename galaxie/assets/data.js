// Universal Solutions – Galaxien-Daten (Deutsch). Brandt immer mit DT.
const S=(title,text,link)=>({title,text,link:link||null});
const P=(name,color,desc,stations)=>({name,color,desc,stations});
window.GALAXIES=[
{id:"brandt",name:"Brandt Solutions",short:"Blau · Tools",color:"#38bdf8",center:[0,0,0],
 desc:"Blaue Galaxie: Du hast eine Schwierigkeit in deinem Geschäft? Unser Tool kann sie lösen.",
 planets:[
  P("Tool Planet","#38bdf8","Problem-first: Schwierigkeit benennen, passendes Tool bekommen.",[
    S("Finder","Kreuze unten an, wo es in deinem Geschäft klemmt – du bekommst eine unverbindliche Ersteinschätzung."),
    S("Stufen","Klein 300 € · Mittel 600 € · Heavy 2.400 € – unverbindliche Ersteinschätzung, finales Angebot nach Prüfung."),
    S("Ablauf","Kurze Analyse → Tool-Konzept → Gespräch → Umsetzung. Du behältst bei jedem Schritt die Entscheidung.")]),
  P("Services Planet","#60a5fa","Drei Bausteine, ein Ziel: weniger Handarbeit, mehr Überblick.",[
    S("Bot-gestützte Ansprache","Voice- und Text-Bots sprechen Interessenten an, qualifizieren sie und buchen Gesprächstermine – nur mit Freigabe."),
    S("Maßgeschneiderte Tools","Kleine, passende Tools statt Software von der Stange: Formulare, Analysen, Dashboards."),
    S("Marketing-Unterstützung","Auftritt und Inhalte für dein Angebot, passend zum Tool.")]),
  P("Hosting Planet","#93c5fd","Wir hosten dein Tool, du nutzt es einfach.",[
    S("Hosting","50 € pro Monat – App, Hosting und laufende Bot-Unterstützung, nur wenn du es willst."),
    S("Gemeinnützige Vereine","50 % auf alle Brandt-Solutions-Angebote, Webseiten und Apps für Vereine 25 € pro Monat Hosting.")]),
  P("Questionnaire Planet","#7dd3fc","Ein paar Fragen beantworten, Tool-Konzept bekommen.",[
    S("Fragebogen","Alles bleibt in deinem Browser – nichts wird gesendet oder gespeichert."),
    S("Ergebnis","Du siehst, welche Stufe zu dir passt: Klein 300 €, Mittel 600 € oder Heavy 2.400 € Ersteinschätzung.")]),
  P("Buchhaltung","#2563eb","Belege sammeln sich unsortiert? Das Tool sortiert, du prüfst nur noch.",[
    S("Problem","Belege, Rechnungen und Zahlungsstände liegen verstreut."),
    S("Lösung","Ein Buchhaltungs-Tool mit klarer Kette: erfassen, zuordnen, offene Posten sehen.")]),
  P("CRM & Kundenakte","#0ea5e9","Kunden- und Projektakten verstreut? Eine Akte pro Kunde, alles an einem Ort.",[
    S("Problem","Notizen, Angebote und Termine sind über Chats und Zettel verteilt."),
    S("Lösung","CRM mit Kundenakte, Pipeline und nächstem Schritt pro Kunde.")]),
  P("Dashboard","#0284c7","Du siehst nicht, wo es klemmt? Das Dashboard zeigt es auf einen Blick.",[
    S("Problem","Zahlen stehen in Tabellen, aber niemand sieht den Stand."),
    S("Lösung","Dashboard aus deinen vorhandenen Daten: Umsatz, offene Angebote, Termine.")]),
  P("Wartung & Termine","#0369a1","Termine und Wartungen werden vergessen? Das Tool erinnert rechtzeitig.",[
    S("Problem","Wartungen und Fristen fallen erst auf, wenn es zu spät ist."),
    S("Lösung","Termin- und Wartungsplanung mit Erinnerung und Cluster nach Ort.")]),
  P("Webseite","#1d4ed8","Keine Webseite oder Anfragen kommen unstrukturiert? Eine Seite, die Anfragen sortiert.",[
    S("Problem","Interessenten finden dich nicht oder schreiben ohne die wichtigen Angaben."),
    S("Lösung","Webseite mit Angebots-Finder und strukturierter Anfrage.")])]},
{id:"coachings",name:"Brandt Coachings",short:"Gold · Coachings",color:"#f5c451",center:[1500,220,-500],
 desc:"Goldene Galaxie: Persönlich wachsen, Geschäft aufbauen, mit anderen verbinden.",
 planets:[
  P("Coaching Planet","#f5c451","Ein zentraler Planet mit allen Coaching-Stationen.",[
    S("Jim Rohn (Mitte)","Persönliche Entwicklung und einfache Disziplinen, jeden Tag wiederholt."),
    S("Bob Proctor","Mindset und Ziele klar ausrichten."),
    S("Tony Robbins","Energie, Zustand und Entscheidungen."),
    S("Chase Hughes","Verhalten und Kommunikation verstehen."),
    S("Sokrates","Fragen stellen, bis die Wahrheit sichtbar wird."),
    S("Hermetik","Prinzipien wie Ursache und Wirkung im Alltag anwenden."),
    S("Leon Hendrix","Musik, Ausdruck und kreative Kraft."),
    S("Dr. Tara Swart","Gehirn, Fokus und Veränderung."),
    S("Edward Huber","Station auf dem Coaching-Planeten – Inhalte folgen.")]),
  P("Zoom Intro Planet","#fbbf24","Wöchentlicher kostenloser Zoom-Call für neue Leute.",[
    S("Zoom Intro","Jede Woche kostenlos: Community kennenlernen, Fragen stellen, Coachings erleben. Zoom-Link folgt."),
    S("Kontakt","Nachricht kopieren und direkt an uns schicken – wir melden uns persönlich zurück.")]),
  P("Programme Planet","#f59e0b","Monatliche Programme mit Begleitung.",[
    S("Coaching-Programm","200 € pro Monat – persönliche Entwicklung und Geschäftsaufbau mit laufender Begleitung."),
    S("Intensiv-Programm","400 € pro Monat – die intensivere Begleitung, enger dran.")]),
  P("Composer Planet","#eab308","Beat-Studio zum Ausprobieren: Rhythmus bauen, Melodie spielen.",[
    S("Beat-Studio","16-Schritt-Sequenzer und Melodie-Pads – lokal im Browser, kein Upload."),
    S("Leon Hendrix","Musik-Station auf dem Composer-Planeten.")]),
  P("Abundance Planet","#fde68a","Dankbarkeit, Wachstum und Großzügigkeit – ohne Versprechen.",[
    S("Abundance Talk","Gespräche und Übungen zu Fülle-Denken, ohne Manifestations- oder Finanzversprechen.")])]},
{id:"weltvision",name:"welTVision",short:"Grün · welTVision",color:"#34d399",center:[-1400,320,-700],
 desc:"Grün verwobene Galaxie: Formate, Geschichten und Live-Momente von welTVision.",
 planets:[
  P("welTVision Planet","#34d399","Die Formate von welTVision als Stationen.",[
    S("AUF!tauen","Format-Station von welTVision."),
    S("AUF!leuchten","Format-Station von welTVision."),
    S("RealTalk","Format-Station von welTVision."),
    S("Show!UP","Format-Station von welTVision."),
    S("Blitz!Licht","Format-Station von welTVision."),
    S("Up!Date","Format-Station von welTVision."),
    S("Xchange","Format-Station von welTVision."),
    S("welTVision besuchen","Nur per Tap: weltvision.org öffnen.","https://weltvision.org")]),
  P("Simon Cordier","#10b981","Eigener Planet direkt neben welTVision.",[
    S("Simon Cordier","Ansprechbar auf seinem Planeten neben der welTVision-Galaxie.")]),
  P("Lichtfee & Doris Meyer","#6ee7b7","Stationen in der grünen Galaxie.",[
    S("Die Lichtfee","Begleiterin in der welTVision-Galaxie."),
    S("Doris Meyer","Ansprechbare Station in der grünen Galaxie.")])]},
{id:"doris",name:"Doris Galaxie",short:"Vision & Flow",color:"#f0abfc",center:[-900,-420,900],
 desc:"Vision & Flow Coaching: Räume, in denen Menschen in ihren Flow kommen.",
 planets:[
  P("Vision Planet","#f0abfc","Vision klären und sichtbar machen.",[S("Vision & Flow","Coaching, Moderation und kreative Begleitung.")]),
  P("Flow Planet","#e879f9","Ankommen, Warm-ups und Flow-Momente für Gruppen und Events.",[S("Flowjobs","Entrance und Warm-ups, die Menschen in einen spürbaren Flow bringen.")]),
  P("Buchung Planet","#d946ef","Coaching pur oder mit Medien-Integration buchen.",[S("Anfrage","Preise und Formate werden persönlich abgestimmt. Nachricht kopieren und direkt an uns schicken – wir melden uns persönlich zurück.")])]},
{id:"truestory",name:"True Story Galaxy",short:"Geschichten · Serie",color:"#fb923c",center:[1100,-520,1000],
 desc:"Echte Geschichten aufbereiten, filmen und als Serie erzählen.",
 planets:[
  P("Story Planet","#fb923c","Geschichten finden und strukturieren.",[S("True Story","Aus Erlebnissen wird eine erzählbare Geschichte.")]),
  P("Serie Planet","#f97316","Episoden, Storyboards und Social-Ableger.",[S("Serie","Storyboard, Dreh und Schnitt als zusammenhängende Serie.")]),
  P("Film Planet","#fdba74","Prozess filmen statt nur Ergebnis zeigen.",[S("Produktion","Video, Foto und Storyboard – Rechte und Einwilligungen vorher klären.")])]},
{id:"dip",name:"DIP Galaxy",short:"Weiß · DIP",color:"#f8fafc",center:[300,760,1500],
 desc:"Weiß verwobene Galaxie: alle DIP-Sachen an einem Ort.",
 planets:[
  P("DIP Planet","#f8fafc","Mission DIP und die nächsten Schritte.",[S("Mission DIP","Stand, Fristen und nächster Schritt – Details intern.")]),
  P("Schloss Bellevue","#e2e8f0","Das Ziel im Blick behalten.",[S("Schloss Bellevue","Mission DIP / Schloss Bellevue als stehendes Thema.")]),
  P("Mitglieder Planet","#cbd5e1","Mitgliedschaft und Versammlung.",[S("Mitglieder","Aufnahmeanträge und Mitgliederversammlung – Termine intern abstimmen.")])]},
{id:"spiel",name:"Spielgalaxie",short:"Universal Spiel",color:"#a78bfa",center:[-1700,-260,-1400],
 desc:"Universal: ein persistentes Spieluniversum über Epochen – Steinzeit bis Weltraum.",
 planets:[
  P("Universal","#a78bfa","Das Spiel starten – nur per Tap.",[
    S("Universal spielen","Aktuelle Version im Browser öffnen.","https://rob088.github.io/universal/")]),
  P("Steinzeit","#8b5cf6","Siedlung aufbauen, Ressourcen sammeln, Epoche aufsteigen.",[S("Steinzeit","Strategie und Stadtbau von der Vorzeit an.")]),
  P("Athen","#7c3aed","Antike Stadt mit Akropolis und Missionen.",[S("Athen","Antikes Abenteuer mit echten Charakteren.")]),
  P("Heidelberg","#6d28d9","Moderne Erde: Altstadt, Neckar und Weihnachtsmarkt.",[S("Heidelberg","Die moderne Welt des Universums.")]),
  P("Weltraum","#5b21b6","Raumschiff fliegen, Planeten ansteuern, an Bord gehen.",[S("Weltraum","Fliegen, landen und die Galaxien von innen erleben.")])]},
{id:"hotel",name:"Hotel-Events · Neue Welt",short:"Events · Neue Welt",color:"#fda4af",center:[1900,520,700],
 desc:"Hotel-Events mit der Neuen Welt – Begegnung, Bühne und Gemeinschaft.",
 planets:[
  P("Neue Welt Planet","#fda4af","Das Event-Konzept der Neuen Welt.",[S("Neue Welt","Termine folgen – noch keine Daten oder Preise veröffentlicht.")]),
  P("Hotel Planet","#fb7185","Events im Hotel: Ankommen und Zusammenkommen.",[S("Hotel-Events","Termine folgen.")]),
  P("Bühne Planet","#f43f5e","Talks, Hot Seats und offene Bühne.",[S("Bühne","Formate werden mit den Terminen bekannt gegeben.")])]},
{id:"deine",name:"Deine Galaxie?",short:"Reserviert · Partner",color:"#67e8f9",center:[-300,-820,-1700],
 desc:"Reservierte Galaxie für Partner, die ins Konzept passen – wie Vanya: eigene Galaxie, eigene Planeten.",
 planets:[
  P("Deine Galaxie","#67e8f9","Hier könnte deine Galaxie entstehen.",[
    S("Eigene Galaxie","Du füllst sie mit deinen Planeten: Angebote, Inhalte, Community."),
    S("Beispiel Vanya","Vanya the Holist könnte hier ihre eigene Galaxie mit eigenen Planeten bekommen."),
    S("Interesse?","Nachricht kopieren und direkt an uns schicken – wir melden uns persönlich zurück.")]),
  P("Partner Planet","#22d3ee","So wächst das Universum: Galaxie für Galaxie.",[S("Partner werden","Wenn du ins Konzept passt, bauen wir deine Galaxie mit dir.")])]}
];
