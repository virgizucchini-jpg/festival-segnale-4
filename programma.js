// Indirizzi CSV pubblicati da Google Fogli.
const URL_EVENTI = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQRzs3lqsOC2pSPgzrinWePvMw90WDQXna2PUH67mzahc1BO3RfFBydoMcJrbO7j7GBx-0sGZYWufmT/pub?gid=1244013083&single=true&output=csv';
const URL_SEDI = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQRzs3lqsOC2pSPgzrinWePvMw90WDQXna2PUH67mzahc1BO3RfFBydoMcJrbO7j7GBx-0sGZYWufmT/pub?gid=1260544946&single=true&output=csv';

// Elementi della pagina e dati caricati.
const elenco = document.getElementById('elenco-eventi');
const messaggio = document.getElementById('messaggio');
let eventi = [];
let sedi = [];

function creaElemento(tag, classe, testo) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (testo !== undefined) elemento.textContent = testo;
  return elemento;
}

function dataLeggibile(data) {
  // L'ora locale evita che il giorno cambi per effetto del fuso orario.
  const giorno = new Date(data + 'T12:00:00');
  return giorno.toLocaleDateString('it-IT', {
    weekday: 'long', day: 'numeric', month: 'long'
  });
}

// Scarica e interpreta un CSV con Papa Parse.
function leggiCSV(url) {
  return new Promise((resolve, reject) => {
    Papa.parse(url, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: risultati => {
        if (risultati.errors.length > 0) {
          reject(new Error('Errore nella lettura del CSV: ' + risultati.errors[0].message));
          return;
        }
        resolve(risultati.data);
      },
      error: errore => reject(errore)
    });
  });
}

// Ogni evento trova la propria sede attraverso sede_id.
function creaScheda(evento) {
  const sede = sedi.find(
    sede => String(sede.id) === String(evento.sede_id)
  );

  if (!sede) {
    console.warn('Sede inesistente per evento', evento.id, evento.sede_id);
  }

  const scheda = creaElemento('article', 'event-card');
  const immagine = creaElemento('img');
  immagine.src = evento.immagine;
  immagine.alt = evento.immagine_alt;
  immagine.width = 900;
  immagine.height = 600;

  const corpo = creaElemento('div', 'event-body');
  const meta = creaElemento(
    'p',
    'event-meta',
    dataLeggibile(evento.data) + ' · ' + evento.orario + ' · ' + evento.categoria
  );
  const titolo = creaElemento('h3', '', evento.titolo);
  const descrizione = creaElemento('p', '', evento.descrizione);
  const luogo = creaElemento('p', 'event-place');
  const etichetta = creaElemento('strong', '', 'Sede: ');

  luogo.appendChild(etichetta);
  luogo.appendChild(
    document.createTextNode(sede ? sede.nome : 'Sede da definire')
  );

  corpo.append(meta, titolo, descrizione, luogo);
  scheda.append(immagine, corpo);
  return scheda;
}

// Mostra un messaggio oppure una scheda per ogni evento.
function mostraProgramma() {
  elenco.replaceChildren();

  if (eventi.length === 0) {
    messaggio.textContent = 'Nessun evento in programma.';
    return;
  }

  messaggio.textContent = eventi.length === 1
    ? '1 evento in programma.'
    : eventi.length + ' eventi in programma.';

  for (const evento of eventi) {
    elenco.appendChild(creaScheda(evento));
  }
}

// Carica i due CSV e avvia il rendering.
async function caricaProgramma() {
  elenco.replaceChildren();
  messaggio.textContent = 'Caricamento del programma…';

  try {
    const [datiEventi, datiSedi] = await Promise.all([
      leggiCSV(URL_EVENTI),
      leggiCSV(URL_SEDI)
    ]);

    if (!Array.isArray(datiEventi) || !Array.isArray(datiSedi)) {
      throw new Error('I CSV non contengono elenchi validi');
    }

    eventi = datiEventi;
    sedi = datiSedi;
    mostraProgramma();
  } catch (errore) {
    elenco.replaceChildren();
    messaggio.textContent = 'Il programma non è disponibile. Riprova più tardi.';
    console.error(errore);
  }
}

caricaProgramma();