const http = require('http');
const WebSocket = require('ws');
const crypto = require('crypto');

// Render assegna automaticamente la porta tramite process.env.PORT
const PORTA = process.env.PORT || 8080;

const CHIAVE_SEGRETA = "Grandegiocorstm";
let MAX_GIOCATORI = 0;
const MAX_OGGETTI_PER_PARTITA = 1000;
const VISTA_MASSIMA=800;
let codicepartita; // Contiene il numero della partita, da 0 a 9, per il momento solamente la partita 0
let numerogiocatori = []; // Numero di giocatori delle partite da 0 a 9
let numerooggetti = []; // Numero di oggetti delle partite da 0 a 9
let giocatore = []; // Nicknames dei giocatori, per la partita 0 da 0 a 11, per la partita 1 da 12 a 23, ecc.
let statogiocatore = []; // g = in gioco, e = eliminato
let numeropartite=0; // Numero di partite in corso
let lapartita=[];
let ilgiocatore=[];
let glioggettiposseduti;
let cgs="";
let numerooggettivisti=0;
let numgioc;
let controllo;
let cx;
let cy;
let cz;
let pianeta;
let spiderman;
let urca;
let numogg=0;
let stringa ="";
let qenergon;
let geppo;
let diffx;
let diffy;
let diffz;
let ultimaastronave= []; // nome dell'ultima astronave
let ultimocaccia= []; // nome dell'ultimo caccia
let ultimosoldato= []; // nome dell'ultimo soldato
let numcaccia;
let limite;
let movimentoxoggetto = [];
let movimentoyoggetto = [];
let movimentozoggetto = [];
let debug="nessuno";
let debugdue="nessuno";
let debugtre="nessuno";
let debugquattro="nessuno";
let debugcinque="nessuno";
let debugsei="nessuno";
let debugsette="nessuno";
let debugotto="nessuno";
let debugarray = [];

let tipooggetto = [];
let nomeoggetto = [];
let energiaoggetto = [];
let energonoggetto = [];
let costruzionespoggetto = [];
let scudispoggetto =  [];
let numerooggettidentrosp = [];
let oggettidentrosp = []
let costruzionesezioneunooggetto = [];
let scudisezioneunooggetto = [];
let numerooggettidentrosezioneuno = [];
let oggettidentrosezioneuno = [];
let costruzionesezionedueoggetto = [];
let scudisezionedueoggetto = [];
let numerooggettidentrosezionedue = [];
let oggettidentrosezionedue = [];
let costruzionesezionetreoggetto = [];
let scudisezionetreoggetto = [];
let numerooggettidentrosezionetre = [];
let oggettidentrosezionetre = [];
let posizionexoggetto = [];
let posizioneyoggetto = [];
let posizionezoggetto = [];
let velocitaoggetto = [];
let azioneincorsooggetto = [];
let orainizioazioneoggetto = [];
let oggettochelocontiene = [];
let proprietariooggetto = [];
let rotazioneoggettoxy = [];
let rotazioneoggettoxz = [];
let stringapartita = [];
let stringapersonale = [];

// Crea un server HTTP base (serve a Render per verificare che il server sia vivo)
const serverHttp = http.createServer((req, res) => {
                                                    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
                                                    res.end('Il server di Ritorno sulla Terra versione mirabolante è attivo! Giocatori online: ' + Object.keys(giocatori).length + '/' + MAX_GIOCATORI + " DEBUG: "+debug+"DEBUGDUE: "+debugdue+"DEBUGTRE: "+debugtre+"DEBUGQUATTRO: "+debugquattro+"DEBUGCINQUE: "+debugcinque+"DEBUGSEI: "+debugsei+"DEBUGSETTE: "+debugsette+"DEBUGOTTO: "+debugotto+"array0: "+proprietariooggetto[0]+"array1: "+proprietariooggetto[1]+"ARRAY COMPLETO: " + JSON.stringify(proprietariooggetto, null, 2)+"ARRAY DEBUG COMPLETO: " + JSON.stringify(debugarray, null, 2)+"ARRAY COMPLETO nomi oggetti: " + JSON.stringify(nomeoggetto, null, 2));
                                                    });

// Aggancia il server WebSocket al server HTTP
const wss = new WebSocket.Server({ server: serverHttp });

const giocatori = {};
let laserAttivi = [];
let prossimoIdLaser = 1;


// Verifica la firma del token generato da PHP
function verificaTokenPHP(token) {
                                 if (!token || typeof token !== 'string') return null;
                                 const parti = token.split('.');
                                 if (parti.length !== 2) return null;

                                 const [payload, firmaRicevuta] = parti;
                                 const firmaAttesa = crypto
                                 .createHmac('sha256', CHIAVE_SEGRETA)
                                 .update(payload)
                                 .digest('hex');

                                 if (firmaRicevuta !== firmaAttesa) return null;

                                 try {
                                     const dati = JSON.parse(Buffer.from(payload, 'base64').toString('utf8'));
                                     if (dati.scadenza < Math.floor(Date.now() / 1000)) return null;
                                     return dati;
                                    }
                          catch (e) {
                                    return null;
                                    }
                                  }

function distanza3D(obj1, obj2) {
                                const dx = obj1.x - obj2.x;
                                const dy = obj1.y - obj2.y;
                                const dz = obj1.z - obj2.z;
                                return Math.sqrt(dx * dx + dy * dy + dz * dz);
                                }

function distanza(ogg1, ogg2) {
                              const dx = posizioneoggettox[ogg1] - posizioneoggettox[ogg2];
                              const dy = posizioneoggettoy[ogg1] - posizioneoggettoy[ogg2];
                              const dz = posizioneoggettoz[ogg1] - posizioneoggettoz[ogg2];
                              return Math.sqrt(dx * dx + dy * dy + dz * dz);
                              }

function rigeneraNave(nave) {
                            nave.x = (Math.random() - 0.5) * 40;
                            nave.y = 2 + Math.random() * 10;
                            nave.z = (Math.random() - 0.5) * 40;
                            nave.rotY = Math.random() * Math.PI * 2;
                            nave.rotX = 0;
                            nave.hp = 100;
                            }

function oraattuale(data = new Date()) {
                                       const ore = String(data.getHours()).padStart(2, '0');
                                       const minuti = String(data.getMinutes()).padStart(2, '0');
                                       const secondi = String(data.getSeconds()).padStart(2, '0');

                                       return `${ore}${minuti}${secondi}`;
                                       }

wss.on('connection', (ws) => { // Connessione
                             let usernameGiocatore = null;
                             dubgsei="Connessione avvenuta";

                             const timeoutAuth = setTimeout(() => {
                                                                  if (!usernameGiocatore) ws.close(4001, 'Autenticazione scaduta');
                                                                  }, 5000);

                              ws.on('message', (messaggio) => { // messaggio ricevuto
                                                              try { // try
                                                                  const dati = JSON.parse(messaggio);

                                                                   // LOGIN CON TOKEN PHP
                                                                   if (dati.tipo === 'login' && !usernameGiocatore) { // login
                                                                                                                    const messaggioweb = verificaTokenPHP(dati.token);
                                                                                                                    if (!messaggioweb || !messaggioweb.username) { // errore
                                                                                                                                                                 ws.send(JSON.stringify({ tipo: 'errore', testo: 'Sessione non valida. Rifai il login sul sito.' }));
                                                                                                                                                                 ws.close();
                                                                                                                                                                 return;
                                                                                                                                                                 } // fine errore
                                                                                                                    // Se arriva qui il login è avvenuto con successo
                                                                                                                    const usernameVerificato = messaggioweb.username;
                                                                                                                    let action = messaggioweb.azione || 'nessuna azione';
                                                                                                                    if (action.slice(0, 9)==="startnyck") { // Richiesta di inizio nuova partita
                                                                                                                                                          numeropartite++;
                                                                                                                                                          codicepartita=Number(action.slice(9,10));
                                                                                                                                                          if (action.slice(10,11)==="0") {
                                                                                                                                                                                         numerogiocatori[codicepartita]=Number(action.slice(11,12));
                                                                                                                                                                                         }
                                                                                                                                                                                   else {
                                                                                                                                                                                        numerogiocatori[codicepartita]=Number(action.slice(10,12));
                                                                                                                                                                                        }
                                                                                                                                                          MAX_GIOCATORI=MAX_GIOCATORI+numerogiocatori[codicepartita];
                                                                                                                                                          ws.send(JSON.stringify({ tipo: 'risposta', fatto: "Ok" }));
                                                                                                                                                          // Nuova partita
                                                                                                                                                          ultimaastronave[codicepartita]=0;
                                                                                                                                                          ultimocaccia[codicepartita]=0;
                                                                                                                                                          ultimosoldato[codicepartita]=0;
                                                                                                                                                          giocatore[0+12*codicepartita]=usernameVerificato; // memorizza il nickname del primo giocatore (che ha avviato la partita)
                                                                                                                                                          statogiocatore[0+12*codicepartita]="g"; // imposta lo stato del giocatore in gioco
                                                                                                                                                          for (geppo=1;geppo<numerogiocatori[codicepartita];geppo++) { // memorizza i nicknames dei giocatori dal secondo all'ultimo
                                                                                                                                                                                                                     giocatore[geppo+12*codicepartita]=action.slice(12+20*(geppo-1),12+20*(geppo-1)+20+20*(geppo-1));
                                                                                                                                                                                                                     giocatore[geppo+12*codicepartita]=giocatore[geppo+12*codicepartita].trim();
                                                                                                                                                                                                                     statogiocatore[geppo+12*codicepartita]="g"; // imposta lo stato del giocatore in gioco
                                                                                                                                                                                                                     } // fine memorizza i nomi dei giocatori dal secondo all'ultimo
                                                                                                                                                          // pianeti, serre, soldati, caccia, astronavi
                                                                                                                                                          for (pianeta=0; pianeta<(numerogiocatori[codicepartita]+1); pianeta++) { // pianeti
                                                                                                                                                                                                                                 cx = Math.floor(Math.random() * 2600)+800;
                                                                                                                                                                                                                                 cy = Math.floor(Math.random() * 2600)+800;
                                                                                                                                                                                                                                 cz = Math.floor(Math.random() * 2600)+800;
                                                                                                                                                                                                                                 qenergon = Math.floor(Math.random() * 251);
                                                                                                                                                                                                                                 controllo=-1;
                                                                                                                                                                                                                                 for (controllo=0;controllo<pianeta;controllo++) {
                                                                                                                                                                                                                                                                                 diffx=cx-posizionexoggetto[controllo+12*codicepartita];
                                                                                                                                                                                                                                                                                 if (diffx<0) diffx=diffx*(-1);
                                                                                                                                                                                                                                                                                 diffy=cy-posizioneyoggetto[controllo+12*codicepartita];
                                                                                                                                                                                                                                                                                 if (diffy<0) diffy=diffy*(-1);
                                                                                                                                                                                                                                                                                 diffz=cz-posizionezoggetto[controllo+12*codicepartita];
                                                                                                                                                                                                                                                                                 if (diffz<0) diffz=diffz*(-1);
                                                                                                                                                                                                                                                                                 if (diffx<800 && diffy<800 && diffz<800) {
                                                                                                                                                                                                                                                                                                                          cx = Math.floor(Math.random() * 2600)+800;
                                                                                                                                                                                                                                                                                                                          cy = Math.floor(Math.random() * 2600)+800;
                                                                                                                                                                                                                                                                                                                          cz = Math.floor(Math.random() * 2600)+800;
                                                                                                                                                                                                                                                                                                                          controllo=-1;
                                                                                                                                                                                                                                                                                                                          }
                                                                                                                                                                                                                                                                                 }
                                                                                                                                                                                                                                     tipooggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="Pianeta";
                                                                                                                                                                                                                                     if (pianeta===numerogiocatori[codicepartita]) { // Terra
                                                                                                                                                                                                                                                                                   nomeoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="Terra";
                                                                                                                                                                                                                                                                                   energiaoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                                                                   costruzionespoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="n";
                                                                                                                                                                                                                                                                                   numerooggettidentrosp[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                                                                   oggettidentrosp[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                                                                                   costruzionesezioneunooggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="n";
                                                                                                                                                                                                                                                                                   costruzionesezionedueoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="n";
                                                                                                                                                                                                                                                                                   costruzionesezionetreoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="n";
                                                                                                                                                                                                                                                                                   proprietariooggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="nessuno";
                                                                                                                                                                                                                                                                                   } // fine Terra
                                                                                                                                                                                                                                                                              else { // pianeti dei giocatori
                                                                                                                                                                                                                                                                                   numgioc=String(pianeta+1);
                                                                                                                                                                                                                                                                                   if (numgioc.length===1) numgioc="0"+numgioc;
                                                                                                                                                                                                                                                                                   nomeoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="p00"+numgioc;
                                                                                                                                                                                                                                                                                   energiaoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=100;
                                                                                                                                                                                                                                                                                   costruzionespoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="s";
                                                                                                                                                                                                                                                                                   numerooggettidentrosp[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=1;
                                                                                                                                                                                                                                                                                   oggettidentrosp[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="s00"+numgioc;
                                                                                                                                                                                                                                                                                   costruzionesezioneunooggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="s";
                                                                                                                                                                                                                                                                                   costruzionesezionedueoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="s";
                                                                                                                                                                                                                                                                                   costruzionesezionetreoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="s";
                                                                                                                                                                                                                                                                                   proprietariooggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=giocatore[pianeta+12*codicepartita];
                                                                                                                                                                                                                                                                                   } // fine pianeti dei giocatori
                                                                                                                                                                                                                                     energonoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=qenergon;
                                                                                                                                                                                                                                     scudispoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                     scudisezioneunooggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                     numerooggettidentrosezioneuno[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                     oggettidentrosezioneuno[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                                     scudisezionedueoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                     numerooggettidentrosezionedue[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                     oggettidentrosezionedue[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                                     scudisezionetreoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                     numerooggettidentrosezionetre[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                     oggettidentrosezionetre[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                                     posizionexoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=cx;
                                                                                                                                                                                                                                     posizioneyoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=cy;
                                                                                                                                                                                                                                     posizionezoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=cz;
                                                                                                                                                                                                                                     velocitaoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                     azioneincorsooggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="nessuna";
                                                                                                                                                                                                                                     orainizioazioneoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="000000";
                                                                                                                                                                                                                                     oggettochelocontiene[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]="nessuno";
                                                                                                                                                                                                                                     movimentoxoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                     movimentoyoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                     movimentozoggetto[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                     rotazioneoggettoxy[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                     rotazioneoggettoxz[pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                     } // fine pianeti
                                                                                                                      
                                                                                                                                                          numcaccia=0;
                                                                                                                       console.log("INIZIO astronavi");
                                                                                                                                                          for (spiderman=pianeta; spiderman<(numerogiocatori[codicepartita]+pianeta); spiderman++) { // astronavi
                                                                                                                                                                                                                                                   // Spiderman-pianeta sarà il numero del giocatore per poter assegnare il proprietario
                                                                                                                                                                                                                                                   // numcaccia conterrà il primo indice libero per ognuno dei caccia da posizionare sull'astronave
                                                                                                                                                                                                                                                   tipooggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="Astronave";
                                                                                                                                                                                                                                                   ultimaastronave[codicepartita]++;
                                                                                                                                                                                                                                                   stringa=String(ultimaastronave[codicepartita]);
                                                                                                                                                                                                                                                   for (geppo=stringa.length;geppo<4;geppo++) stringa="0"+stringa;
                                                                                                                                                                                                                                                   nomeoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="a"+stringa;                                                                                                                                                                                                                                                     
                                                                                                                                                                                                                                                   energiaoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=50;
                                                                                                                                                                                                                                                   costruzionespoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="s";
                                                                                                                                                                                                                                                   numerooggettidentrosp[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                                   oggettidentrosp[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                                                   costruzionesezioneunooggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="s";
                                                                                                                                                                                                                                                   costruzionesezionedueoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="s";
                                                                                                                                                                                                                                                   costruzionesezionetreoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="n";                                                                                                                                                                                                                                                   
                                                                                                                                                                                                                                                   energonoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                                   scudispoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                                   scudisezioneunooggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                                   numerooggettidentrosezioneuno[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=1;
                                                                                                                                                                                                                                                   numcaccia++;
                                                                                                                                                                                                                                                   stringa=String(numcaccia);
                                                                                                                                                                                                                                                   for (geppo=stringa.length;geppo<4;geppo++) stringa="0"+stringa;
                                                                                                                                                                                                                                                   oggettidentrosezioneuno[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="c"+stringa;
                                                                                                                                                                                                                                                   scudisezionedueoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                                   numerooggettidentrosezionedue[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=1;
                                                                                                                                                                                                                                                   numcaccia++;
                                                                                                                                                                                                                                                   stringa=String(numcaccia);
                                                                                                                                                                                                                                                   for (geppo=stringa.length;geppo<4;geppo++) stringa="0"+stringa;
                                                                                                                                                                                                                                                   oggettidentrosezionedue[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="c"+stringa;
                                                                                                                                                                                                                                                   scudisezionetreoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                                   numerooggettidentrosezionetre[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                                   oggettidentrosezionetre[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                                                   posizionexoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=posizionexoggetto[spiderman-pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]-200;
                                                                                                                                                                                                                                                   posizioneyoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=posizioneyoggetto[spiderman-pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]+200;
                                                                                                                                                                                                                                                   posizionezoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=posizionezoggetto[spiderman-pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]+400;
                                                                                                                                                                                                                                                   velocitaoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                                   azioneincorsooggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="nessuna";
                                                                                                                                                                                                                                                   orainizioazioneoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="000000";
                                                                                                                                                                                                                                                   oggettochelocontiene[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="nessuno";                                                                                                                                                                                                                                                                              
                                                                                                                                                                                                                                                   proprietariooggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=giocatore[spiderman-pianeta+12*codicepartita];;
                                                                                                                                                                                                                                                   movimentoxoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                                   movimentoyoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                                   movimentozoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                                   rotazioneoggettoxy[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                                   rotazioneoggettoxz[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                                   } // fine astronavi
                                                                                                                       console.log("FINE astronavi");
                                                                                                                      console.log("INIZIO caccia");
                                                                                                                                                          numogg=spiderman;
                                                                                                                                                          pianeta=numogg;
                                                                                                                                                          limite=numerogiocatori[codicepartita]+numogg;
                                                                                                                                                          for (spiderman=numogg; spiderman<limite; spiderman++) { // caccia
                                                                                                                                                                                                                // Spiderman-pianeta sarà il numero del giocatore per poter assegnare il proprietario
                                                                                                                                                                                                                // numogg conterrà il primo indice libero per ogni nuovo caccia
                                                                                                                                                                                                                for (urca=0;urca<2;urca++) { // due caccia
                                                                                                                                                                                                                                           tipooggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]="Caccia";
                                                                                                                                                                                                                                           ultimocaccia[codicepartita]++;
                                                                                                                                                                                                                                           stringa=String(ultimocaccia[codicepartita]);
                                                                                                                                                                                                                                           for (geppo=stringa.length;geppo<4;geppo++) stringa="0"+stringa;
                                                                                                                                                                                                                                           stringa="c"+stringa;
                                                                                                                                                                                                                                           nomeoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=stringa;                                                                                                                                                                                                                                                  
                                                                                                                                                                                                                                           energiaoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=20;
                                                                                                                                                                                                                                           costruzionespoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]="s";
                                                                                                                                                                                                                                           numerooggettidentrosp[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                           oggettidentrosp[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                                           costruzionesezioneunooggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]="n";
                                                                                                                                                                                                                                           costruzionesezionedueoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]="n";
                                                                                                                                                                                                                                           costruzionesezionetreoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]="n";                                                                                                                                                                                                                                                   
                                                                                                                                                                                                                                           energonoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                           scudispoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                           scudisezioneunooggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                           numerooggettidentrosezioneuno[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                           oggettidentrosezioneuno[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                                           scudisezionedueoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                           numerooggettidentrosezionedue[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                           oggettidentrosezionedue[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                                           scudisezionetreoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                           numerooggettidentrosezionetre[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                           oggettidentrosezionetre[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                                           if (urca===0) { // primo caccia
                                                                                                                                                                                                                                                         posizionexoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=posizionexoggetto[spiderman-pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]-200-20;
                                                                                                                                                                                                                                                         posizioneyoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=posizioneyoggetto[spiderman-pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]+200;
                                                                                                                                                                                                                                                         posizionezoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=posizionezoggetto[spiderman-pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]+400;
                                                                                                                                                                                                                                                         } // fine primo caccia
                                                                                                                                                                                                                                                    else { // secondo caccia
                                                                                                                                                                                                                                                         posizionexoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=posizionexoggetto[spiderman-pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]-200+20;
                                                                                                                                                                                                                                                         posizioneyoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=posizioneyoggetto[spiderman-pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]+200;
                                                                                                                                                                                                                                                         posizionezoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=posizionezoggetto[spiderman-pianeta+MAX_OGGETTI_PER_PARTITA*codicepartita]+400;
                                                                                                                                                                                                                                                         } // fine secondo caccia
                                                                                                                                                                                                                                            velocitaoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                            azioneincorsooggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]="nessuna";
                                                                                                                                                                                                                                            orainizioazioneoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]="000000";                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                            oggettochelocontiene[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=nomeoggetto[spiderman-pianeta+numerogiocatori[codicepartita]+1+MAX_OGGETTI_PER_PARTITA*codicepartita];
                                                                                                                                                                                                                                            proprietariooggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=giocatore[spiderman-pianeta+12*codicepartita];;
                                                                                                                                                                                                                                            movimentoxoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                            movimentoyoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                            movimentozoggetto[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                            rotazioneoggettoxy[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                                            rotazioneoggettoxz[numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;;
                                                                                                                                                                                                                                            numogg++;
                                                                                                                                                                                                                                            } // fine due caccia
                                                                                                                                                                                                                } // fine caccia
                                                                                                                       console.log("FINE caccia");
                                                                                                                                                          limite=numerogiocatori[codicepartita]+numogg;
                                                                                                                                                          for (spiderman=numogg; spiderman<limite; spiderman++) { // soldati
                                                                                                                                                                                                                tipooggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="Soldato";
                                                                                                                                                                                                                ultimosoldato[codicepartita]++;
                                                                                                                                                                                                                stringa=String(ultimosoldato[codicepartita]);
                                                                                                                                                                                                                for (geppo=stringa.length;geppo<4;geppo++) stringa="0"+stringa;
                                                                                                                                                                                                                stringa="s"+stringa;
                                                                                                                                                                                                                nomeoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=stringa;                                                                                                                                                                                                                                                     
                                                                                                                                                                                                                energiaoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=50;
                                                                                                                                                                                                                costruzionespoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="s";
                                                                                                                                                                                                                numerooggettidentrosp[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                oggettidentrosp[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                costruzionesezioneunooggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="n";
                                                                                                                                                                                                                costruzionesezionedueoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="n";
                                                                                                                                                                                                                costruzionesezionetreoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="n";
                                                                                                                                                                                                                energonoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                scudispoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                scudisezioneunooggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                numerooggettidentrosezioneuno[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                oggettidentrosezioneuno[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                scudisezionedueoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                numerooggettidentrosezionedue[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                oggettidentrosezionedue[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                scudisezionetreoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                numerooggettidentrosezionetre[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                oggettidentrosezionetre[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                posizionexoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=posizionexoggetto[spiderman-numogg+MAX_OGGETTI_PER_PARTITA*codicepartita];
                                                                                                                                                                                                                posizioneyoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=posizioneyoggetto[spiderman-numogg+MAX_OGGETTI_PER_PARTITA*codicepartita]+100;
                                                                                                                                                                                                                posizionezoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=posizionezoggetto[spiderman-numogg+MAX_OGGETTI_PER_PARTITA*codicepartita];
                                                                                                                                                                                                                velocitaoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                azioneincorsooggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="nessuna";
                                                                                                                                                                                                                orainizioazioneoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="000000";
                                                                                                                                                                                                                oggettochelocontiene[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=nomeoggetto[spiderman-numogg+MAX_OGGETTI_PER_PARTITA*codicepartita];                                                                                                                                                                                                                                                                              
                                                                                                                                                                                                                proprietariooggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=giocatore[spiderman-numogg+12*codicepartita];;
                                                                                                                                                                                                                movimentoxoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                movimentoyoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                movimentozoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                rotazioneoggettoxy[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                rotazioneoggettoxz[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                } // fine soldati
                                                                                                                                                          // fine pianeti, serre, soldati, caccia, astronavi
                                                                                                                                                          limite=numerogiocatori[codicepartita]+spiderman;
                                                                                                                                                          pianeta=spiderman;
                                                                                                                                                          numogg=0;
                                                                                                                                                          for (spiderman=pianeta; spiderman<limite; spiderman++) { // asteroidi
                                                                                                                                                                                                                 tipooggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="Asteroide";
                                                                                                                                                                                                                 numogg++;
                                                                                                                                                                                                                 stringa=String(numogg);
                                                                                                                                                                                                                 for (geppo=stringa.length;geppo<4;geppo++) stringa="0"+stringa;
                                                                                                                                                                                                                 stringa="x"+stringa;
                                                                                                                                                                                                                 nomeoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=stringa;                                                                                                                                                                                                                                                     
                                                                                                                                                                                                                 energiaoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                 costruzionespoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="n";
                                                                                                                                                                                                                 numerooggettidentrosp[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                 oggettidentrosp[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                 costruzionesezioneunooggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="n";
                                                                                                                                                                                                                 costruzionesezionedueoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="n";
                                                                                                                                                                                                                 costruzionesezionetreoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="n";
                                                                                                                                                                                                                 energonoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=Math.floor(Math.random() * 501);
                                                                                                                                                                                                                 scudispoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                 scudisezioneunooggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                 numerooggettidentrosezioneuno[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                 oggettidentrosezioneuno[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                 scudisezionedueoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                 numerooggettidentrosezionedue[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                 oggettidentrosezionedue[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                 scudisezionetreoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                 numerooggettidentrosezionetre[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                 oggettidentrosezionetre[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="";
                                                                                                                                                                                                                 posizionexoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=Math.floor(Math.random() * 4200);
                                                                                                                                                                                                                 posizioneyoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=Math.floor(Math.random() * 4200);
                                                                                                                                                                                                                 posizionezoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=Math.floor(Math.random() * 4200);
                                                                                                                                                                                                                 velocitaoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                 azioneincorsooggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="nessuna";
                                                                                                                                                                                                                 orainizioazioneoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="000000";
                                                                                                                                                                                                                 oggettochelocontiene[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="nessuno";                                                                                                                                                                                                                                                                              
                                                                                                                                                                                                                 proprietariooggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]="nessuno";
                                                                                                                                                                                                                 movimentoxoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=Math.floor(Math.random() * 100);
                                                                                                                                                                                                                 movimentoyoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=Math.floor(Math.random() * 100);
                                                                                                                                                                                                                 movimentozoggetto[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=Math.floor(Math.random() * 100);
                                                                                                                                                                                                                 rotazioneoggettoxy[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                 rotazioneoggettoxz[spiderman+MAX_OGGETTI_PER_PARTITA*codicepartita]=0;
                                                                                                                                                                                                                 } // fine asteroidi
                                                                                                                                                          numerooggetti[codicepartita]=spiderman;
                                                                                                                                                          // fine nuova partita
                                                                                                                                                          ws.close(); // Chiusura connessione
                                                                                                                                                          return;
                                                                                                                                                          } // fine richiesta di inizio nuova partita

                                                                                                                    // Siamo ancora dentro login avvenuto con successo
                                                                                                                    if (Object.keys(giocatori).length >= MAX_GIOCATORI) { // tutti i clients già connessi
                                                                                                                                                                        ws.send(JSON.stringify({ tipo: 'errore', testo: 'La stanza è piena. Riprova tra poco!' }));
                                                                                                                                                                        ws.close();
                                                                                                                                                                        return;
                                                                                                                                                                        } // fine tutti i clients già connessi

                                                                                                                     // Evita doppi accessi con lo stesso account
                                                                                                                     if (giocatori[usernameVerificato]) { // esiste già la nave di esempio
                                                                                                                                                        ws.send(JSON.stringify({ tipo: 'errore', testo: 'Questo utente è già in partita!' }));
                                                                                                                                                        ws.close();
                                                                                                                                                        return;
                                                                                                                                                        } // fine esiste già la nave di esempio

                                                                                                                      clearTimeout(timeoutAuth);
                                                                                                                      usernameGiocatore = usernameVerificato;                                                                     
                                                                                                                      ws.username = usernameVerificato;
                                                                                                                      ws.partita = codicepartita;

                                                                                                                      // sostituito Math.random() * 0xffffff, con 0x99FF33
                                                                                                                      const nuovaNave = { // Crea una nuova astronave di esempio
                                                                                                                                        id: usernameGiocatore,
                                                                                                                                        x: 0, y: 2, z: 0, rotY: 0, rotX: 0, hp: 100,
                                                                                                                                        ultimoSparo: 0,
                                                                                                                                        colore: 0x99FF33,
                                                                                                                                        input: { avanti: false, indietro: false, sinistra: false, destra: false, su: false, giu: false, spara: false }
                                                                                                                                        }; // fine crea una nuova astronave di esempio
                                                                                                                      rigeneraNave(nuovaNave);
                                                                                                                      giocatori[usernameGiocatore] = nuovaNave; // salva la nave di esempio

                                                                                                                      console.log(`Entrato: ${usernameGiocatore}`);
                                                                                                                      ws.send(JSON.stringify({ tipo: 'benvenuto', id: usernameGiocatore, fatto: action.slice(0, 9)+" ricevuto: "+MAX_GIOCATORI+" Tutto ok" }));
                                                                                                                      return;
                                                                                                                      } // fine login

                                                                   // Siamo ancora dentro try

                                                                   // COMANDI DI VOLO
                                                                   if (dati.tipo === 'input' && usernameGiocatore && giocatori[usernameGiocatore]) { // C'è un comando inviato dal giocatore
                                                                                                                                                   giocatori[usernameGiocatore].input = dati.tasti;
                                                                                                                                                   } // fine c'è un comando del giocatore
                                                                   } catch (errore) { // try finito, adesso se c'è un errore
                                                                                    debugotto = "ERRORE: " + errore.message; // Così lo leggi subito nella pagina HTTP!
                                                                                    console.error(errore);
                                                                                    } // fine se c'è un errore
              }); // fine messaggio ricevuto

  ws.on('close', () => { // Richiesta disconnessione
                       clearTimeout(timeoutAuth);
                       if (usernameGiocatore && giocatori[usernameGiocatore]) {
                                                                              console.log(`Uscito: ${usernameGiocatore}`);
                                                                              delete giocatori[usernameGiocatore];
                                                                              }
                        }); // fine richiesta disconnessione
}); // fine connessione

// CICLO DI GIOCO A 20 Hz
const TICK_RATE = 20; // frequenza di aggiornamento della situazione
const VELOCITA_AVANTI = 0.45;
const VELOCITA_ROTAZIONE = 0.06;
const VELOCITA_LASER = 1.8;
const RAGGIO_NAVE = 1.4;
const RAGGIO_LASER = 0.4;2


setInterval(() => { // 20 volte al secondo
                  const ora = Date.now();
                  const listaId = Object.keys(giocatori);
                  if (listaId.length === 0) return;

                   // 1. Movimento e Laser
                   for (const id of listaId) { // movimento e laser di esempio
                                             const nave = giocatori[id];
                                             const t = nave.input;

                                             if (t.sinistra) nave.rotY += VELOCITA_ROTAZIONE;
                                             if (t.destra)   nave.rotY -= VELOCITA_ROTAZIONE;
                                             if (t.su)       nave.rotX += VELOCITA_ROTAZIONE;
                                             if (t.giu)      nave.rotX -= VELOCITA_ROTAZIONE;
                                             nave.rotX = Math.max(-1.2, Math.min(1.2, nave.rotX));

                                             const dirX = -Math.sin(nave.rotY) * Math.cos(nave.rotX);
                                             const dirY = Math.sin(nave.rotX);
                                             const dirZ = -Math.cos(nave.rotY) * Math.cos(nave.rotX);

                                             let spinta = 0;
                                             if (t.avanti)   spinta = VELOCITA_AVANTI;
                                             if (t.indietro) spinta = -VELOCITA_AVANTI * 0.5;

                                             if (spinta !== 0) {
                                                               nave.x += dirX * spinta;
                                                               nave.y += dirY * spinta;
                                                               nave.z += dirZ * spinta;
                                                               }

                                             if (t.spara && ora - nave.ultimoSparo > 300) {
                                                                                          nave.ultimoSparo = ora;
                                                                                          laserAttivi.push({
                                                                                                           id: 'laser_' + prossimoIdLaser++,
                                                                                                           proprietario: id,
                                                                                                           x: nave.x + dirX * 2,
                                                                                                           y: nave.y + dirY * 2,
                                                                                                           z: nave.z + dirZ * 2,
                                                                                                           vx: dirX * VELOCITA_LASER,
                                                                                                           vy: dirY * VELOCITA_LASER,
                                                                                                           vz: dirZ * VELOCITA_LASER,
                                                                                                           vita: 50
                                                                                                           });
                                                                                           }
                                             } // fine movimento e laser di esempio

                  // 2. Collisioni Nave-Nave
                  for (let i = 0; i < listaId.length; i++) { // per ogni nave di esempio
                                                           for (let j = i + 1; j < listaId.length; j++) {
                                                                                                        const naveA = giocatori[listaId[i]];
                                                                                                        const naveB = giocatori[listaId[j]];
                                                                                                        const dist = distanza3D(naveA, naveB);
                                                                                                        const minDist = RAGGIO_NAVE * 2;

                                                                                                        if (dist < minDist && dist > 0) {
                                                                                                                                        const sovr = (minDist - dist) / 2;
                                                                                                                                        const nx = (naveA.x - naveB.x) / dist;
                                                                                                                                        const ny = (naveA.y - naveB.y) / dist;
                                                                                                                                        const nz = (naveA.z - naveB.z) / dist;

                                                                                                                                        naveA.x += nx * sovr * 1.5; naveA.y += ny * sovr * 1.5; naveA.z += nz * sovr * 1.5;
                                                                                                                                        naveB.x -= nx * sovr * 1.5; naveB.y -= ny * sovr * 1.5; naveB.z -= nz * sovr * 1.5;

                                                                                                                                        naveA.hp -= 10; naveB.hp -= 10;
                                                                                                                                        if (naveA.hp <= 0) rigeneraNave(naveA);
                                                                                                                                        if (naveB.hp <= 0) rigeneraNave(naveB);
                                                                                                                                        }
                                                                                                         }
                                                           } // fine per ogni nave di esempio

                   // 3. Collisioni Laser-Nave
                   for (let i = laserAttivi.length - 1; i >= 0; i--) { // collisioni laser-navi di esempio
                                                                     const laser = laserAttivi[i];
                                                                     laser.x += laser.vx; laser.y += laser.vy; laser.z += laser.vz;
                                                                     laser.vita--;

                                                                     let colpito = false;
                                                                     for (const id of listaId) {
                                                                                               if (id === laser.proprietario) continue;
                                                                                               const bersaglio = giocatori[id];
                                                                                               if (distanza3D(laser, bersaglio) < (RAGGIO_NAVE + RAGGIO_LASER)) {
                                                                                                                                                                bersaglio.hp -= 25;
                                                                                                                                                                colpito = true;
                                                                                                                                                                if (bersaglio.hp <= 0) rigeneraNave(bersaglio);
                                                                                                                                                                break;
                                                                                                                                                                }
                                                                                               }
                                                                     if (colpito || laser.vita <= 0) laserAttivi.splice(i, 1);
                                                                     } // fine collisioni laser-navi di esempio

                   // 4. Invio stato a tutti} i giocatori
                   const statoMondo = JSON.stringify({
                                                     tipo: 'aggiornamento',
                                                     giocatori: giocatori,
                                                     laser: laserAttivi
                                                     });

                   for (spiderman=0;spiderman<numeropartite;spiderman++) { // per ogni partita, da 0 a 9, anche se per ora si gioca solamente la 0
                                                                         stringa=String(numerogiocatori[spiderman]);
                                                                         if (stringa.length===1) stringa="0"+stringa;
                                                                         stringapartita[spiderman]=stringa;
                                                                         for (geppo=0;geppo<numerogiocatori[spiderman];geppo++) { // per ogni giocatore della partita
                                                                                                                                // lista giocatori
                                                                                                                                if (statogiocatore[geppo+12*spiderman]==="g") { // il giocatore non è eliminato
                                                                                                                                                                              stringa=giocatore[geppo+12*spiderman];
                                                                                                                                                                              for (pianeta=stringa.length;pianeta<20;pianeta++) {
                                                                                                                                                                                                                                stringa=stringa+ " ";
                                                                                                                                                                                                                                }
                                                                                                                                                                              stringapartita[spiderman]=stringapartita[spiderman]+stringa;
                                                                                                                                                                             }// fine il giocatore non è eliminato
                                                                                                                                 // fine lista giocatori
                                                                                                                                } // fine per ogni giocatore della partita
                                                                         } // fine per ogni partita, da 0 a 9, anche se per ora si gioca solamente la 0
    
                    wss.clients.forEach((client) => { // Manda la situazione ai giocatori
                                                    if (client.readyState === WebSocket.OPEN) { // solo se connesso
                                                                                              client.send(statoStanza = statoMondo); // sarà da cancellare
                                                                                              for (spiderman=0;spiderman<numeropartite;spiderman++) { // cerca il giocatore
                                                                                                                                                    for (geppo=0;geppo<12;geppo++) {
                                                                                                                                                                                   if (giocatore[spiderman*12+geppo]===client.username) { // trovato
                                                                                                                                                                                                                                        lapartita=spiderman;
                                                                                                                                                                                                                                        ilgiocatore=geppo;
                                                                                                                                                                                                                                        geppo=12;
                                                                                                                                                                                                                                        spiderman=numeropartite;
                                                                                                                                                                                                                                        } // fine trovato
                                                                                                                                                                                   }
                                                                                                                                                    } // fine cerca il giocatore
                                                                                              stringapersonale="";
                                                                                              glioggettiposseduti="";
                                                                                              numerooggettivisti=0;
                                                                                              cgs=String(ilgiocatore);
                                                                                              if (cgs.length===1) cgs="0"+cgs;
                                                                                              for (spiderman=lapartita*MAX_OGGETTI_PER_PARTITA;spiderman<(lapartita*MAX_OGGETTI_PER_PARTITA+numerooggetti[lapartita]);spiderman++) { // per ogni oggetto                                                                                                                                                                                                                              
                                                                                                                                                                                                                                   if (proprietariooggetto[spiderman]===giocatore[ilgiocatore+12*lapartita]) { // oggetto posseduto
                                                                                                                                                                                                                                                                                                             numerooggettivisti++;
                                                                                                                                                                                                                                                                                                             glioggettiposseduti=glioggettiposseduti+nomeoggetto[spiderman];
                                                                                                                                                                                                                                                                                                             let stringax=String(posizionexoggetto[spiderman]);
                                                                                                                                                                                                                                                                                                             let stringay=String(posizioneyoggetto[spiderman]);
                                                                                                                                                                                                                                                                                                             let stringaz=String(posizionezoggetto[spiderman]);
                                                                                                                                                                                                                                                                                                             let stringarxy=String(rotazioneoggettoxy[spiderman]);
                                                                                                                                                                                                                                                                                                             let stringarxz=String(rotazioneoggettoxz[spiderman]);
                                                                                                                                                                                                                                                                                                             let h=0;
                                                                                                                                                                                                                                                                                                             for (h=stringax.length;h<4;h++) stringax=" "+stringax;
                                                                                                                                                                                                                                                                                                             for (h=stringay.length;h<4;h++) stringay=" "+stringay;
                                                                                                                                                                                                                                                                                                             for (h=stringaz.length;h<4;h++) stringaz=" "+stringaz;
                                                                                                                                                                                                                                                                                                             for (h=stringarxy.length;h<5;h++) stringarxy=" "+stringarxy;
                                                                                                                                                                                                                                                                                                             for (h=stringarxz.length;h<5;h++) stringarxz=" "+stringarxz; 
                                                                                                                                                                                                                                                                                                             let stringaenergia=String(energiaoggetto[spiderman]);
                                                                                                                                                                                                                                                                                                             for (h=stringaenergia.length;h<5;h++) stringaenergia=" "+stringaenergia;
                                                                                                                                                                                                                                                                                                             let stringascudisp=String(scudispoggetto[spiderman]);                                                                                                                                                                                                                                                                                                             
                                                                                                                                                                                                                                                                                                             if (stringascudisp.length===1) stringascudisp="0"+stringascudisp;
                                                                                                                                                                                                                                                                                                             let stringaoggettidentrosp=String(numerooggettidentrosp[spiderman]);                                                                                                                                                                                                                                                                                                             
                                                                                                                                                                                                                                                                                                             if (stringaoggettidentrosp.length===1) stringaoggettidentrosp="0"+stringaoggettidentrosp;  
                                                                                                                                                                                                                                                                                                             let stringascudisezioneuno=String(scudisezioneunooggetto[spiderman]);                                                                                                                                                                                                                                                                                                                 
                                                                                                                                                                                                                                                                                                             if (stringascudisezioneuno.length===1) stringascudisezioneuno="0"+stringascudisezioneuno;
                                                                                                                                                                                                                                                                                                             let stringaoggettidentrosezioneuno=String(numerooggettidentrosezioneuno[spiderman]);                                                                                                                                                                                                                                                                                                             
                                                                                                                                                                                                                                                                                                             if (stringaoggettidentrosezioneuno.length===1) stringaoggettidentrosezioneuno="0"+stringaoggettidentrosezioneuno;  
                                                                                                                                                                                                                                                                                                             let stringascudisezionedue=String(scudisezionedueoggetto[spiderman]);                                                                                                                                                                                                                                                                                                                 
                                                                                                                                                                                                                                                                                                             if (stringascudisezionedue.length===1) stringascudisezionedue="0"+stringascudisezionedue;
                                                                                                                                                                                                                                                                                                             let stringaoggettidentrosezionedue=String(numerooggettidentrosezionedue[spiderman]);                                                                                                                                                                                                                                                                                                             
                                                                                                                                                                                                                                                                                                             if (stringaoggettidentrosezionedue.length===1) stringaoggettidentrosezionedue="0"+stringaoggettidentrosezionedue; 
                                                                                                                                                                                                                                                                                                             let stringascudisezionetre=String(scudisezionetreoggetto[spiderman]);                                                                                                                                                                                                                                                                                                                 
                                                                                                                                                                                                                                                                                                             if (stringascudisezionetre.length===1) stringascudisezionetre="0"+stringascudisezionetre;
                                                                                                                                                                                                                                                                                                             let stringaoggettidentrosezionetre=String(numerooggettidentrosezionetre[spiderman]);                                                                                                                                                                                                                                                                                                             
                                                                                                                                                                                                                                                                                                             if (stringaoggettidentrosezionetre.length===1) stringaoggettidentrosezionetre="0"+stringaoggettidentrosezionetre;
                                                                                                                                                                                                                                                                                                             let stringaenergon=String(energonoggetto[spiderman]);
                                                                                                                                                                                                                                                                                                             for (h=stringaenergon.length;h<3;h++) stringaenergon=" "+stringaenergon;
                                                                                                                                                                                                                                                                                                             let stringavelocita=String(velocitaoggetto[spiderman]);
                                                                                                                                                                                                                                                                                                             for (h=stringavelocita.length;h<3;h++) stringavelocita=" "+stringavelocita;
                                                                                                                                                                                                                                                                                                             let stringamovimentox=String(movimentoxoggetto[spiderman]);
                                                                                                                                                                                                                                                                                                             for (h=stringamovimentox.length;h<3;h++) stringamovimentox=" "+stringamovimentox; 
                                                                                                                                                                                                                                                                                                             let stringamovimentoy=String(movimentoyoggetto[spiderman]);
                                                                                                                                                                                                                                                                                                             for (h=stringamovimentoy.length;h<3;h++) stringamovimentoy=" "+stringamovimentoy;
                                                                                                                                                                                                                                                                                                             let stringamovimentoz=String(movimentozoggetto[spiderman]);
                                                                                                                                                                                                                                                                                                             for (h=stringamovimentoz.length;h<3;h++) stringamovimentoz=" "+stringamovimentoz;
                                                                                                                                                                                                                                                                                                             let stringacontenitore=oggettochelocontiene[spiderman];
                                                                                                                                                                                                                                                                                                             if (stringacontenitore.length>5) stringacontenitore="00000";
                                                                                                                                                                                                                                                                                                             let stringaazione=azioneincorsooggetto[spiderman];
                                                                                                                                                                                                                                                                                                             if (stringaazione.length>1) stringaazione="n";
                                                                                                                                                                                                                                                                                                             stringapersonale=stringapersonale+nomeoggetto[spiderman]+stringax+stringay+stringaz+stringarxy+stringarxz+cgs+stringaenergia+costruzionespoggetto[spiderman]+stringascudisp+stringaoggettidentrosp+oggettidentrosp[spiderman]+costruzionesezioneunooggetto[spiderman]+stringascudisezioneuno+stringaoggettidentrosezioneuno+oggettidentrosezioneuno[spiderman]+costruzionesezionedueoggetto[spiderman]+stringascudisezionedue+stringaoggettidentrosezionedue+oggettidentrosezionedue[spiderman]+costruzionesezionetreoggetto[spiderman]+stringascudisezionetre+stringaoggettidentrosezionetre+oggettidentrosezionetre[spiderman]+stringaenergon+stringavelocita+stringamovimentox+stringamovimentoy+stringamovimentoz+stringaazione+orainizioazioneoggetto[spiderman]+stringacontenitore;
                                                                                                                                                                                                                                                                                                             } // fine oggetto posseduto
                                                                                                                                                                                                                                   } // fine per ogni oggetto
                                                                                              for (spiderman=0;spiderman<numerooggettivisti;spiderman++) { // per ogni oggetto posseduto
                                                                                                                                                         for (geppo=0;geppo<(lapartita*MAX_OGGETTI_PER_PARTITA+numerooggetti[lapartita]);geppo++) { // per tutti gli oggetti della partita
                                                                                                                                                                                                                                                  if (proprietariooggetto[geppo]!==giocatore[ilgiocatore+12*lapartita]) { // oggetto non posseduto
                                                                                                                                                                                                                                                                                                                        if (distanza(iposseduti[spiderman],nomeoggetto[geppo])<MAX_VISTA) { // oggetto visibile
                                                                                                                                                                                                                                                                                                                                                                                          } // fine oggetto visibile
                                                                                                                                                                                                                                                                                                                        } // fine oggetto non posseduto
                                                                                                                                                                                                                                                  } // fine per tutti gli oggetti della partita
                                                                                                                                                         } // fine per ogni oggetto posseduto
                                                                                              let stringavista=String(numerooggettivisti);
                                                                                              for (let hh=stringavista.length;hh<4;hh++) stringavista=" "+stringavista;
                                                                                              stringapersonale=stringavista+stringapersonale;
                                                                                              let stringacomunicato="   0"; // per ora nessun comunicato
                                                                                              let comunicato=""; // per ora nessun comunicato
                                                                                              stringapersonale=stringapersonale+stringacomunicato+comunicato;
                                                                                              // oggetti visibili da client.username
                                                                                              client.send(JSON.stringify({ tipo: "agg", testo: stringapartita[client.partita]+stringapersonale})); // esempio, poi dovrà mandare la stringa partita personale
                                                                                              } // fine solo se connesso
                                                    });  // fine manda la situazione ai giocatori
                  }, 1000 / TICK_RATE); // fine 20 volte al secondo


serverHttp.listen(PORTA, () => {
                               console.log(`Server avviato sulla porta ${PORTA}`);
                               });
