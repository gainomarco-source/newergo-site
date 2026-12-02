/* Estratto senza modifiche da public/costo-assenze-dms/index.html (motore verificato l'11/11/2026). */
/*CALC-START*/
var DMS={
  /* Fonti: DPR 1124/1965 artt. 68 e 73; INAIL inabilità temporanea; INPS scheda malattia;
     CCNL letti sul testo (vedi _BUSINESS/03_gtm_outreach/VERIFICA_CALCOLATORE_INFORTUNI_2026-11-10.md). */
  LORDO:{metalind:2211.43,logistica:1761.64,alimentare:1853.19,terziario:1781.68,artigiani:1595.91,altro:1800},
  LORDO_H:{metalind:"Minimo dal 1/6/2026: livello C3 2.211,43 €; D1 1.784,94 €",logistica:"Minimo dal 1/1/2026: 5° livello 1.761,64 €",alimentare:"Minimo dal 1/1/2026: 5° livello 1.853,19 €",terziario:"Minimo dal 1/11/2025: 4° livello 1.781,68 € (1.816,68 € dal 1/11/2026)",artigiani:"Minimo dal 1/3/2026: 5° livello 1.595,91 €",altro:"Inserisci la retribuzione del lavoratore"},
  ente:function(caso,qual,d){
    if(caso==="comune"){if(qual==="impind")return 0;if(d<=3)return 0;if(d<=20)return 0.5;if(d<=180)return 0.6666;return 0}
    if(d<=4)return 0;if(d<=90)return 0.6;return 0.75},
  /* Quota minima di legge a carico dell'azienda (solo INAIL): giorno 1 100 %, giorni 2-4 60 %. */
  legale:function(caso,d){if(caso==="comune")return 0;if(d===1)return 1;if(d<=4)return 0.6;return 0},
  /* Copertura totale garantita dal CCNL (ente compreso) nel giorno d; null = nessuna regola del contratto. */
  target:function(x,d){
    var c=x.caso,y=x.anz;
    switch(x.ccnl){
      case "metalind":{
        var p100=y<3?122:(y<=6?153:214),comp=y<3?183:(y<=6?274:365);
        if(c==="comune"&&d<=3&&x.gg<=5&&x.nev>=4)return x.nev===4?0.66:0.5;
        if(d<=p100)return 1;if(d<=comp)return 0.8;return 0}
      case "logistica":{
        var m100=y<=5?90:150,m50=y<=5?150:210;
        if(d<=m100)return 1;if(c==="comune"&&d<=m100+m50)return 0.5;return 0}
      case "alimentare":{
        if(c==="inf")return 1;
        if(d<=186)return 1;if(y>5&&d<=186+179)return 0.5;return 0}
      case "terziario":{
        if(c==="inf"){if(d===1)return 1;if(d<=4)return 0.6;if(d<=20)return 0.9;if(d<=180)return 1;return 0}
        if(c==="mp")return null;
        if(d<=3){if(x.ric)return 1;return x.nev<=2?1:(x.nev===3?0.66:(x.nev===4?0.5:0))}
        if(d<=20)return 0.75;if(d<=180)return 1;return 0}
      case "artigiani":{
        /* art. 61 CCNL 2021, invariato dal rinnovo 2024: malattia dal 4° giorno, dal 1° se dura più di 7 giorni; tetto 150 giorni */
        if(c==="comune"){if(d<=3)return x.gg>7?1:0;if(d<=150)return 1;return 0}
        if(d===1)return 1;if(d<=4)return (c==="inf"&&x.luogo)?1:0.6;if(d<=150)return 1;return 0}
      case "altro":{
        if(c==="comune"&&d<=3)return x.aCar/100;
        if(c!=="comune"&&d>=2&&d<=4)return Math.max(0.6,x.aCar/100);
        if(d<=x.aGg)return x.aInt/100;return 0}
    }
    return null},
  giorno:function(x,d){
    var e=this.ente(x.caso,x.qual,d),t=this.target(x,d),l=this.legale(x.caso,d);
    var az=Math.max(l,(t===null?0:t)-e);if(az<0)az=0;
    if(e+az>1)az=Math.max(0,1-e);
    return{ente:e,az:az}},
  calc:function(x){
    var r=x.lordo/30,o={r:r,days:[],az:0,ente:0,g1:0,car:0,integ:0,warn:[]};
    for(var d=1;d<=x.gg;d++){
      var q=this.giorno(x,d);o.days.push(q);
      var euro=q.az*r;o.az+=euro;o.ente+=q.ente*r;
      var carDay=x.caso==="comune"?d<=3:(d>=2&&d<=4);
      if(x.caso!=="comune"&&d===1)o.g1+=euro;else if(carDay)o.car+=euro;else o.integ+=euro}
    o.extra=(x.sost||0)+(x.ore||0)*(x.costOra||0);
    o.tot=o.az+o.extra;
    /* avvisi */
    var w=o.warn,y=x.anz;
    if(x.caso==="comune"&&x.qual==="impind")w.push("Impiegato dell'industria: l'INPS non paga l'indennità di malattia, la retribuzione resta a carico dell'azienda secondo il contratto.");
    if(x.caso==="comune"&&x.gg>180)w.push("Oltre 180 giorni di malattia nell'anno l'INPS smette di pagare.");
    if(x.ccnl==="metalind"){var comp=y<3?183:(y<=6?274:365);if(x.gg>comp)w.push("Superato il periodo di comporto del contratto ("+comp+" giorni): dopo questo limite il rapporto di lavoro può essere risolto.");
      if(x.caso==="comune"&&x.gg<=5&&x.nev>=4)w.push("Assenza breve ripetuta (dalla 4ª nell'anno): il contratto paga i primi 3 giorni al "+(x.nev===4?"66":"50")+" %.")}
    if(x.ccnl==="logistica"){var compL=y<=5?245:365;if(x.gg>compL)w.push("Superato il periodo di comporto del contratto ("+compL+" giorni).")}
    if(x.ccnl==="terziario"&&x.caso==="comune"&&!x.ric&&x.nev>=3)w.push("Terziario, "+x.nev+"ª assenza dell'anno: i primi 3 giorni sono pagati al "+(x.nev===3?"66":(x.nev===4?"50":"0"))+" %.");
    if(x.ccnl==="terziario"&&x.caso==="mp")w.push("Il contratto del terziario non prevede un'integrazione specifica per la malattia professionale: il calcolo applica solo i minimi di legge.");
    if(x.ccnl==="terziario"&&x.gg>180)w.push("Oltre il 180° giorno il contratto del terziario non prevede retribuzione (comporto).");
    if(x.ccnl==="artigiani"&&x.caso!=="comune"&&x.gg>150)w.push("Il calcolo ferma l'integrazione del contratto a 150 giorni. Per l'infortunio il testo dice anche «fino alla guarigione clinica»: se vale questa lettura, il costo per l'azienda è più alto.");
    if(x.ccnl==="artigiani"&&x.caso==="comune"){if(x.gg>150)w.push("Oltre 150 giorni il contratto degli artigiani non prevede più l'integrazione.");if(x.gg>270)w.push("Superato il periodo di comporto del contratto (9 mesi).");if(x.gg<=7)w.push("Malattia fino a 7 giorni: il contratto degli artigiani integra dal 4° giorno, i primi 3 non sono pagati.")}
    return o},
  /* Fasce di giorni con le stesse quote, per il grafico */
  runs:function(days){var out=[];days.forEach(function(q,i){var k=q.ente.toFixed(4)+"|"+q.az.toFixed(4),l=out[out.length-1];if(l&&l.k===k)l.n++;else out.push({k:k,from:i+1,n:1,ente:q.ente,az:q.az})});return out}
};

