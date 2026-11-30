# Mangiami Shop

Demo locale di un laboratorio di pasticceria e cake design a Nettuno, realizzata in una cartella indipendente.

## Avvio

`npm install` e `npm run dev` → http://127.0.0.1:4179/

`npm run build` compila TypeScript e produce `dist/`. `npm run preview` espone la build sulla porta 4180. `npm test` verifica date, scelte, limiti immagini e messaggio WhatsApp.

## Funzioni

Hero fotografica, racconto della torta in quattro fasi di scroll con strati 3D originali separati, pausa e movimento ridotto. Galleria con tre ispirazioni applicabili. Configuratore in cinque passi: occasione e porzioni, gusti, colori e decorazioni, scritta/data/note/riferimenti, riepilogo. Anteprima 3D aggiornata dalle scelte. Caricamento locale di massimo tre immagini JPG/PNG/WebP da 8 MB, con decodifica, anteprima e rimozione. Messaggio copiabile e link WhatsApp con riepilogo precompilato.

## Limiti intenzionali

Fotografie generate per il concept e modello 3D illustrativo originale, non riproduzioni certificate dei prodotti del laboratorio. Tutti i gusti, colori, porzioni e decorazioni sono possibilità dimostrative. Nessun prezzo inventato, inventario, pagamento, backend, analytics o salvataggio persistente. Il configuratore non certifica allergeni, ingredienti o disponibilità.

Il pulsante finale apre WhatsApp con il riepilogo; non invia messaggi automaticamente. I riferimenti fotografici restano nel browser e vanno allegati manualmente. Nessun ordine è confermato. L’apertura di WhatsApp condivide il testo con il servizio esterno; la copia negli appunti è esplicita. Non inserire dati sensibili nelle note.

Indirizzo e telefono provengono dal brief dell’utente, riscontrati su schede pubbliche. Orari, catalogo, contenuti commerciali e marchio richiedono l’approvazione del titolare prima di un eventuale lancio. Repository pubblico: https://github.com/NicoloScivittaro/mangiami-shop . La pubblicazione del codice non attiva hosting web.

## Prestazioni

Font locali, immagini WebP, fotografie secondarie lazy. Three.js caricato soltanto in prossimità delle scene; pixel ratio limitato, rendering su variazioni senza ciclo continuo. Fallback fotografico in assenza di WebGL2 e torta statica con movimento ridotto. Scene rilasciate alla chiusura della pagina.

