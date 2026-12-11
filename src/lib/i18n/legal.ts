import type { Language, LegalDocId } from './types';

export type { LegalDocId };

export const legalDocIds: readonly LegalDocId[] = ['privacy', 'terms', 'cookies'];

export function isLegalDocId(value: string | undefined): value is LegalDocId {
	return value === 'privacy' || value === 'terms' || value === 'cookies';
}

export type LegalBlock =
	| { kind: 'paragraph'; text: string }
	| { kind: 'list'; items: { lead?: string; text: string }[] }
	| { kind: 'table'; headers: string[]; rows: string[][] };

export interface LegalSection {
	id: string;
	heading: string;
	blocks: LegalBlock[];
}

export interface LegalDocument {
	id: LegalDocId;
	title: string;
	metaTitle: string;
	metaDescription: string;
	updatedLabel: string;
	updatedValue: string;
	draftBadge: string;
	draftTitle: string;
	draftIntro: string;
	pendingItems: string[];
	sections: LegalSection[];
}

export interface LegalCopy {
	backToHome: string;
	navLabel: string;
	todoHint: string;
	translationNote?: string;
	docs: Record<LegalDocId, LegalDocument>;
}

export type LegalInlineToken =
	| { kind: 'text'; value: string }
	| { kind: 'todo'; value: string }
	| { kind: 'email'; value: string }
	| { kind: 'url'; value: string; href: string };

const INLINE_PATTERN =
	/(\[[^\]]+\]|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|www\.[a-z0-9-]+(?:\.[a-z0-9-]+)+)/g;

export function tokenizeLegalText(text: string): LegalInlineToken[] {
	const tokens: LegalInlineToken[] = [];
	let lastIndex = 0;

	for (const match of text.matchAll(INLINE_PATTERN)) {
		const index = match.index ?? 0;
		const value = match[0];

		if (index > lastIndex) {
			tokens.push({ kind: 'text', value: text.slice(lastIndex, index) });
		}

		if (value.startsWith('[')) {
			tokens.push({ kind: 'todo', value });
		} else if (value.includes('@')) {
			tokens.push({ kind: 'email', value });
		} else {
			tokens.push({ kind: 'url', value, href: `https://${value}` });
		}

		lastIndex = index + value.length;
	}

	if (lastIndex < text.length) {
		tokens.push({ kind: 'text', value: text.slice(lastIndex) });
	}

	return tokens;
}

export const legalCopy: Record<Language, LegalCopy> = {
	ro: {
		backToHome: 'Înapoi la pagina principală',
		navLabel: 'Documente legale',
		todoHint: 'Câmp de completat înainte de publicare',
		docs: {
			privacy: {
				id: 'privacy',
				title: 'Politica de confidențialitate',
				metaTitle: 'Politica de confidențialitate · Lareon Sense',
				metaDescription:
					'Modul în care Lareon Sense prelucrează datele cu caracter personal ale vizitatorilor site-ului și ale persoanelor care ne contactează.',
				updatedLabel: 'Ultima actualizare',
				updatedValue: '[Data]',
				draftBadge: 'DE COMPLETAT',
				draftTitle: 'Datele societății urmează să fie completate înainte de lansare',
				draftIntro:
					'Câmpurile marcate cu fond ocru în text sunt provizorii și trebuie completate cu datele oficiale ale firmei:',
				pendingItems: [
					'Data ultimei actualizări: [Data]',
					'Denumirea societății: [Denumirea societății, ex: Lareon Sense S.R.L.]',
					'Sediul social: [Adresa completă]',
					'Număr Registrul Comerțului: [J__/____/____]',
					'Cod Unic de Înregistrare (CUI): [Cod Unic de Înregistrare]',
					'Domeniul site-ului: [lareonsense.com]'
				],
				sections: [
					{
						id: 'cine-suntem',
						heading: '1. Cine suntem',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Prezentul document descrie modul în care [Denumirea societății, ex: Lareon Sense S.R.L.], cu sediul social în [Adresa completă], înregistrată la Registrul Comerțului sub nr. [J__/____/____], CUI [Cod Unic de Înregistrare] (denumită în continuare „Lareon Sense” sau „Operatorul”), prelucrează datele cu caracter personal ale vizitatorilor site-ului [lareonsense.com] și ale persoanelor care ne contactează.'
							},
							{
								kind: 'paragraph',
								text: 'Pentru orice întrebare legată de protecția datelor, ne poți scrie la contact@lareonsense.com.'
							}
						]
					},
					{
						id: 'ce-date-colectam',
						heading: '2. Ce date colectăm prin intermediul site-ului și canalelor de contact',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Colectăm doar datele necesare pentru a comunica cu tine și pentru a asigura funcționarea în siguranță a site-ului:'
							},
							{
								kind: 'list',
								items: [
									{
										lead: 'Date furnizate direct prin formularul de contact, email, telefon sau WhatsApp:',
										text: 'nume, adresă de email, număr de telefon, profilul/numele afișat pe WhatsApp (dacă ne scrii pe acest canal), tipul solicitării (pentru acasă / pentru un cămin / program pilot / altă întrebare) și conținutul mesajului tău.'
									},
									{
										lead: 'Date tehnice și de accesare a site-ului:',
										text: 'adresa IP, tipul dispozitivului, tipul de browser, sistemul de operare, paginile accesate (URL-uri), pagina de proveniență (referrer), data și ora accesării, precum și preferința de limbă (RO/EN), colectate automat de server pentru securitate și funcționare tehnică.'
									},
									{
										lead: 'Caracterul voluntar al furnizării datelor:',
										text: 'Furnizarea datelor prin formularul de contact, email, telefon sau WhatsApp este voluntară. Totuși, comunicarea numelui și a unei metode de contact (email sau telefon) este necesară pentru a-ți putea răspunde; în lipsa acestora, nu vom putea prelua solicitarea ta.'
									},
									{
										lead: 'Date privind sănătatea și date ale unor terțe persoane:',
										text: 'Nu solicităm prin intermediul site-ului sau al WhatsApp date privind starea de sănătate și te rugăm să nu incluzi informații medicale sensibile în mesaje. Dacă ne transmiți totuși astfel de informații din proprie inițiativă (de exemplu, detalii despre situația unui părinte sau a unui rezident), le vom trata cu strictă confidențialitate exclusiv pentru a gestiona solicitarea ta și le vom minimiza sau șterge de îndată ce nu mai sunt necesare. Dacă ne furnizezi datele de contact ale altei persoane, confirmi că ai acordul acesteia.'
									},
									{
										lead: 'Comunicarea prin WhatsApp și alte canale terțe:',
										text: 'Dacă alegi să ne contactezi prin WhatsApp (folosind numărul de telefon publicat pe site) sau prin alte platforme terțe (de exemplu, LinkedIn sau link-uri de programare a apelurilor), comunicarea este supusă și politicii de confidențialitate a platformei respective (în cazul WhatsApp, WhatsApp Ireland Limited / Meta). Dacă preferi să nu folosești WhatsApp, ne poți contacta oricând prin email la contact@lareonsense.com sau telefonic.'
									}
								]
							}
						]
					},
					{
						id: 'confidentialitatea-in-produs',
						heading: '3. Confidențialitatea în produsul Lareon Sense',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Sistemul Lareon Sense este construit pe principiul minimizării datelor și al respectului față de demnitatea seniorilor:'
							},
							{
								kind: 'list',
								items: [
									{
										lead: 'Fără camere video și fără microfoane:',
										text: 'senzorii utilizează exclusiv unde radar discrete (mmWave) și nu înregistrează imagini sau sunet.'
									},
									{
										lead: 'Procesare locală pe Home Hub:',
										text: 'datele brute ale senzorilor sunt înregistrate și procesate local, pe dispozitivul Home Hub din locuință, și nu părăsesc locuința.'
									},
									{
										lead: 'Date agregate:',
										text: 'către aplicația familiei sau consola căminului sunt transmise doar informații în formă agregată (alerte de cădere, stări de activitate și tendințe de rutină).'
									}
								]
							},
							{
								kind: 'paragraph',
								text: 'Utilizarea efectivă a sistemului Lareon Sense de către familii sau cămine de seniori este reglementată separat prin contractul de servicii, nota de informare dedicată utilizatorilor și, în cazul căminelor, prin Acordul de Prelucrare a Datelor (DPA).'
							}
						]
					},
					{
						id: 'scopuri-si-temeiuri',
						heading: '4. Scopurile și temeiurile legale ale prelucrării',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Prelucrăm datele conform Regulamentului (UE) 2016/679 (GDPR), în următoarele scopuri:'
							},
							{
								kind: 'list',
								items: [
									{
										text: 'Răspunsul la solicitările tale (programarea unei discuții, demonstrații sau înscrierea într-un program pilot, prin formular, email, telefon sau WhatsApp) — temei: demersuri la cererea persoanei vizate înainte de încheierea unui contract (Art. 6 alin. 1 lit. b GDPR) și interesul nostru legitim de a răspunde solicitărilor (Art. 6 alin. 1 lit. f GDPR).'
									},
									{
										text: 'Comunicări privind disponibilitatea sau lansarea produsului (numai dacă îți exprimi acordul explicit în acest sens) — temei: consimțământul (Art. 6 alin. 1 lit. a GDPR).'
									},
									{
										text: 'Securitatea, prevenirea abuzurilor (anti-spam) și funcționarea tehnică a site-ului — temei: interesul legitim (Art. 6 alin. 1 lit. f GDPR).'
									},
									{
										text: 'Îndeplinirea obligațiilor legale (fiscale, arhivistice sau la solicitarea autorităților) — temei: obligație legală (Art. 6 alin. 1 lit. c GDPR).'
									},
									{
										text: 'Analiză trafic / cookie-uri opționale (doar dacă sunt activate și acceptate de tine) — temei: consimțământul (Art. 6 alin. 1 lit. a GDPR).'
									}
								]
							}
						]
					},
					{
						id: 'cat-timp-pastram',
						heading: '5. Cât timp păstrăm datele',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Păstrăm datele tale doar atât timp cât este necesar pentru scopul în care ni le-ai transmis:'
							},
							{
								kind: 'list',
								items: [
									{
										lead: 'Solicitări de discuție și întrebări generale (formular de contact, email, telefon, WhatsApp):',
										text: 'pe durata comunicării și maximum 12 luni de la ultima interacțiune, după care sunt șterse sau anonimizate, dacă nu se inițiază o colaborare.'
									},
									{
										lead: 'Înscrieri pentru programe pilot sau solicitări de disponibilitate (familii și cămine):',
										text: 'pe durata pregătirii și desfășurării programului pilot sau până la lansarea serviciului solicitat, dar nu mai mult de 24 de luni de la ultima interacțiune. Poți solicita oricând ștergerea datelor înainte de acest termen.'
									},
									{
										lead: 'Abonări la noutăți / lansare (dacă ai bifat această opțiune):',
										text: 'până la retragerea consimțământului (dezabonare).'
									},
									{
										lead: 'Datele aferente relațiilor contractuale și facturării:',
										text: 'pe durata contractului și conform termenelor legale aplicabile (de regulă, între 5 și 10 ani, conform legislației fiscale și contabile).'
									},
									{
										lead: 'Logurile tehnice de securitate ale serverului:',
										text: 'pe o durată limitată, de regulă între 30 și 90 de zile.'
									}
								]
							}
						]
					},
					{
						id: 'cui-divulgam',
						heading: '6. Cui divulgăm datele și transferuri internaționale',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Nu vindem și nu închiriem datele tale către terți. Datele pot fi accesate doar de:'
							},
							{
								kind: 'list',
								items: [
									{
										text: 'furnizori de servicii tehnice strict necesare (găzduire web, servicii de email, procesare formulare, mentenanță IT), care acționează ca persoane împuternicite și sunt obligați contractual să respecte confidențialitatea;'
									},
									{
										text: 'furnizori de comunicații aleși direct de tine (precum WhatsApp Ireland Limited, dacă ne contactezi pe WhatsApp);'
									},
									{
										text: 'autorități publice, numai atunci când există o obligație legală în acest sens.'
									}
								]
							},
							{
								kind: 'paragraph',
								text: 'Datele sunt stocate cu prioritate în Spațiul Economic European (SEE). Dacă un furnizor tehnic sau de comunicații implică un transfer în afara SEE, acesta se realizează exclusiv în baza garanțiilor prevăzute de GDPR (de exemplu, Cadrul UE-SUA privind confidențialitatea datelor sau Clauze Contractuale Standard).'
							}
						]
					},
					{
						id: 'decizii-automate-minori',
						heading: '7. Decizii automate și minori',
						blocks: [
							{
								kind: 'list',
								items: [
									{
										lead: 'Fără decizii automate:',
										text: 'Prin intermediul acestui site nu luăm decizii bazate exclusiv pe prelucrarea automată și nu realizăm profilări care să producă efecte juridice sau să te afecteze semnificativ.'
									},
									{
										lead: 'Minori:',
										text: 'Site-ul și serviciile noastre nu sunt destinate persoanelor cu vârsta sub 16 ani și nu colectăm cu bună știință date personale ale minorilor.'
									}
								]
							}
						]
					},
					{
						id: 'securitatea-datelor',
						heading: '8. Securitatea datelor',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Aplicăm măsuri tehnice și organizatorice adecvate pentru protejarea datelor împotriva accesului neautorizat, pierderii sau distrugerii (conexiune criptată HTTPS, control al accesului, actualizări periodice de securitate).'
							}
						]
					},
					{
						id: 'drepturile-tale',
						heading: '9. Drepturile tale conform GDPR',
						blocks: [
							{
								kind: 'paragraph',
								text: 'În legătură cu datele tale personale, ai următoarele drepturi:'
							},
							{
								kind: 'list',
								items: [
									{ text: 'Dreptul de acces la datele pe care le deținem despre tine;' },
									{ text: 'Dreptul la rectificare a datelor inexacte sau incomplete;' },
									{ text: 'Dreptul la ștergere („dreptul de a fi uitat”), în condițiile legii;' },
									{ text: 'Dreptul la restricționarea prelucrării;' },
									{ text: 'Dreptul la portabilitatea datelor;' },
									{ text: 'Dreptul la opoziție față de prelucrările bazate pe interes legitim;' },
									{
										text: 'Dreptul de a retrage consimțământul în orice moment (pentru prelucrările bazate pe consimțământ);'
									},
									{
										text: 'Dreptul de a depune o plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal (ANSPDCP) — B-dul G-ral. Gheorghe Magheru nr. 28–30, Sector 1, București, www.dataprotection.ro.'
									}
								]
							},
							{
								kind: 'paragraph',
								text: 'Pentru exercitarea acestor drepturi, scrie-ne la contact@lareonsense.com. Vom răspunde în termen de cel mult 30 de zile.'
							}
						]
					},
					{
						id: 'modificari',
						heading: '10. Modificări ale politicii',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Putem actualiza periodic această politică pentru a reflecta schimbări legislative sau evoluția produsului. Versiunea actualizată va fi publicată întotdeauna pe această pagină, cu data ultimei modificări.'
							}
						]
					}
				]
			},
			terms: {
				id: 'terms',
				title: 'Termeni și condiții',
				metaTitle: 'Termeni și condiții · Lareon Sense',
				metaDescription:
					'Condițiile de utilizare a site-ului Lareon Sense, limitele sistemului non-medical și datele de identificare ale operatorului.',
				updatedLabel: 'Ultima actualizare',
				updatedValue: '[Data]',
				draftBadge: 'DE COMPLETAT',
				draftTitle: 'Datele societății și de contact urmează să fie completate',
				draftIntro:
					'Câmpurile marcate cu fond ocru în text sunt provizorii și trebuie completate cu informațiile oficiale ale firmei:',
				pendingItems: [
					'Data ultimei actualizări: [Data]',
					'Domeniul site-ului: [lareonsense.com]',
					'Denumirea societății: [Denumirea societății, ex: Lareon Sense S.R.L.]',
					'Sediul social: [Adresa completă]',
					'Număr Registrul Comerțului: [J__/____/____]',
					'Cod Unic de Înregistrare (CUI): [Cod Unic de Înregistrare]',
					'Număr telefon / WhatsApp: [Număr telefon]'
				],
				sections: [
					{
						id: 'informatii-generale',
						heading: '1. Informații generale',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Acest site ([lareonsense.com]) este administrat de [Denumirea societății, ex: Lareon Sense S.R.L.], cu sediul social în [Adresa completă], înregistrată la Registrul Comerțului sub nr. [J__/____/____], CUI [Cod Unic de Înregistrare], email: contact@lareonsense.com, telefon / WhatsApp: [Număr telefon].'
							},
							{
								kind: 'paragraph',
								text: 'Prin accesarea și utilizarea acestui site, confirmi că ai citit și că accepți acești Termeni și condiții.'
							}
						]
					},
					{
						id: 'scopul-site-ului',
						heading: '2. Scopul site-ului',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Site-ul are rol de informare și prezentare a soluției de monitorizare ambientală Lareon Sense (destinată familiilor și căminelor de seniori), precum și de facilitare a contactului pentru discuții, demonstrații sau programe pilot.'
							},
							{
								kind: 'paragraph',
								text: 'Informațiile de pe site nu reprezintă o ofertă contractuală fermă. Achiziția echipamentelor, activarea abonamentelor de familie sau implementarea în cadrul unui cămin de seniori se realizează exclusiv în baza unui contract separat, semnat între părți.'
							}
						]
					},
					{
						id: 'caracter-non-medical',
						heading: '3. Caracter non-medical și limitele sistemului Lareon Sense',
						blocks: [
							{
								kind: 'list',
								items: [
									{
										lead: 'Nu este un dispozitiv medical:',
										text: 'Lareon Sense este un sistem inteligent de monitorizare ambientală și asistență. Nu este un dispozitiv medical certificat, nu oferă diagnostic medical, nu monitorizează parametri clinici și nu înlocuiește consultul medical de specialitate.'
									},
									{
										lead: 'Indicatori informativi:',
										text: 'Indicele de fragilitate și tendințele de rutină au caracter strict orientativ și preventiv, neputând fi interpretate ca evaluări medicale.'
									},
									{
										lead: 'Nu înlocuiește serviciile de urgență sau îngrijirea umană:',
										text: 'Lareon Sense este un instrument de sprijin pentru familii și echipele de îngrijire. În caz de urgență medicală, utilizatorii trebuie să apeleze imediat 112.'
									},
									{
										lead: 'Dependențe tehnice:',
										text: 'Funcționarea sistemului depinde de alimentarea continuă cu energie electrică, conexiunea stabilă la internet, montajul corect și condițiile din încăpere. Deși sistemul este proiectat pentru acuratețe ridicată, nicio tehnologie nu poate garanta detecția în 100% din situații sau lipsa absolută a întreruperilor de rețea.'
									}
								]
							}
						]
					},
					{
						id: 'programe-pilot',
						heading: '4. Programe pilot și funcționalități în dezvoltare',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Unele funcționalități prezentate pe site (inclusiv interfețele marcate ca versiune pilot sau previzualizare) sunt în curs de dezvoltare și pot suferi modificări estetice sau funcționale fără notificare prealabilă. Participarea într-un program pilot se face în baza unui acord separat, care stabilește durata, condițiile tehnice și responsabilitățile părților.'
							}
						]
					},
					{
						id: 'proprietate-intelectuala',
						heading: '5. Proprietate intelectuală',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Întregul conținut al site-ului — incluzând, fără limitare, denumirea și marca Lareon Sense, texte, ilustrații, elemente grafice, structură, interfețe și concepte tehnice — aparține Operatorului sau partenerilor săi și este protejat de legislația privind drepturile de autor și proprietatea industrială. Copierea, reproducerea sau utilizarea comercială fără acordul nostru scris prealabil este interzisă.'
							}
						]
					},
					{
						id: 'utilizarea-site-ului',
						heading: '6. Utilizarea site-ului',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Te angajezi să folosești site-ul cu bună-credință și să nu:'
							},
							{
								kind: 'list',
								items: [
									{
										text: 'transmiți date false sau mesaje nesolicitate (spam) prin formularul de contact sau canalele noastre de comunicare;'
									},
									{
										text: 'încerci să compromiți securitatea site-ului sau să accesezi neautorizat sistemele noastre;'
									},
									{
										text: 'extragi automat conținutul site-ului (scraping) în scopuri comerciale.'
									}
								]
							}
						]
					},
					{
						id: 'limitarea-raspunderii',
						heading: '7. Limitarea răspunderii',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Depunem toate eforturile pentru ca informațiile publicate pe site să fie corecte și actualizate, însă site-ul este furnizat „așa cum este”. Operatorul nu răspunde pentru eventuale erori de redactare, întreruperi temporare ale site-ului sau conținutul site-urilor și platformelor terțe către care pot exista linkuri (inclusiv WhatsApp).'
							}
						]
					},
					{
						id: 'legea-aplicabila',
						heading: '8. Legea aplicabilă și soluționarea litigiilor',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Acești Termeni și condiții sunt guvernați de legea română. Eventualele neînțelegeri vor fi soluționate cu prioritate pe cale amiabilă, scriindu-ne la contact@lareonsense.com.'
							},
							{
								kind: 'paragraph',
								text: 'În cazul consumatorilor persoane fizice, aceștia se pot adresa și Autorității Naționale pentru Protecția Consumatorilor (ANPC) (www.anpc.ro), inclusiv prin mecanismul de Soluționare Alternativă a Litigiilor (SAL). Dacă rezolvarea amiabilă nu este posibilă, litigiile vor fi deduse instanțelor judecătorești competente din România.'
							}
						]
					},
					{
						id: 'modificari',
						heading: '9. Modificări',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Ne rezervăm dreptul de a actualiza acești Termeni și condiții ori de câte ori este necesar. Versiunea aplicabilă este cea publicată pe site la momentul accesării.'
							}
						]
					}
				]
			},
			cookies: {
				id: 'cookies',
				title: 'Politica de cookies',
				metaTitle: 'Politica de cookies · Lareon Sense',
				metaDescription:
					'Informații despre cookie-urile și tehnologiile de stocare locală utilizate pe site-ul Lareon Sense.',
				updatedLabel: 'Ultima actualizare',
				updatedValue: '[Data]',
				draftBadge: 'DE COMPLETAT',
				draftTitle: 'Date de confirmat și completat înainte de lansare',
				draftIntro:
					'Câmpurile marcate cu fond ocru trebuie confirmate sau ajustate în funcție de instrumentele active pe site:',
				pendingItems: [
					'Data ultimei actualizări: [Data]',
					'Domeniul site-ului: [lareonsense.com]',
					'Denumirile exacte ale cheilor / cookie-urilor: [ex: lang_pref / localStorage], [ex: cookie_consent]',
					'Confirmarea sau eliminarea rândurilor pentru protecție anti-spam și analiză trafic (Turnstile / Plausible / Google Analytics)'
				],
				sections: [
					{
						id: 'ce-sunt-cookie-urile',
						heading: '1. Ce sunt cookie-urile și tehnologiile similare?',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Cookie-urile sunt fișiere text de mici dimensiuni stocate pe dispozitivul tău (computer, telefon sau tabletă) atunci când vizitezi un site web. Împreună cu tehnologii similare (precum localStorage din browser), ele ajută site-ul să funcționeze corect, să rețină preferințele tale (de exemplu, limba selectată) și, dacă îți dai acordul, să înțelegem cum este utilizat site-ul.'
							},
							{
								kind: 'paragraph',
								text: 'Această politică respectă prevederile Legii nr. 506/2004 și ale Regulamentului (UE) 2016/679 (GDPR).'
							}
						]
					},
					{
						id: 'ce-cookie-uri-folosim',
						heading: '2. Ce cookie-uri / stocări locale folosim',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Pe site-ul [lareonsense.com] utilizăm un număr minim de tehnologii de stocare:'
							},
							{
								kind: 'table',
								headers: [
									'Categorie',
									'Denumire / Furnizor',
									'Scop',
									'Consimțământ necesar',
									'Durată'
								],
								rows: [
									[
										'Strict necesare',
										'[ex: lang_pref / localStorage]',
										'Memorează limba selectată pe site (RO/EN).',
										'Nu',
										'Persistent / până la ștergere'
									],
									[
										'Strict necesare',
										'[ex: cookie_consent]',
										'Salvează opțiunea ta privind bannerul de cookie-uri.',
										'Nu',
										'12 luni'
									],
									[
										'Securitate / Anti-spam',
										'[ex: Cloudflare Turnstile — sau eliminați dacă folosiți doar honeypot]',
										'Protejează formularul de contact împotriva mesajelor automate (spam).',
										'Nu',
										'Sesiune'
									],
									[
										'Analiză și performanță (opțional)',
										'[ex: Plausible / Google Analytics — eliminați rândul dacă nu folosiți]',
										'Ne ajută să înțelegem agregat cum este utilizat site-ul pentru a-l îmbunătăți.',
										'Da (dacă folosește cookie-uri)',
										'[ex: 1 – 14 luni]'
									],
									[
										'Marketing / Publicitate',
										'Niciunul',
										'Nu folosim cookie-uri de publicitate sau urmărire în scop de marketing.',
										'N/A',
										'N/A'
									]
								]
							}
						]
					},
					{
						id: 'control-cookie-uri',
						heading: '3. Cum poți controla sau șterge cookie-urile',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Dacă site-ul folosește cookie-uri opționale, poți modifica sau retrage oricând consimțământul din setările bannerului de cookie-uri.'
							},
							{
								kind: 'paragraph',
								text: 'De asemenea, poți bloca sau șterge cookie-urile și datele din localStorage direct din setările browserului tău:'
							},
							{
								kind: 'list',
								items: [
									{
										lead: 'Google Chrome:',
										text: 'Setări → Confidențialitate și securitate → Cookie-uri și alte date ale site-urilor'
									},
									{
										lead: 'Mozilla Firefox:',
										text: 'Setări → Confidențialitate și securitate → Cookie-uri și date ale site-urilor'
									},
									{
										lead: 'Safari:',
										text: 'Preferințe / Setări → Confidențialitate'
									},
									{
										lead: 'Microsoft Edge:',
										text: 'Setări → Cookie-uri și permisiuni site'
									}
								]
							},
							{
								kind: 'paragraph',
								text: 'Reține că dezactivarea elementelor strict necesare poate afecta funcționarea corectă a unor opțiuni (cum ar fi salvarea limbii alese).'
							}
						]
					},
					{
						id: 'actualizari-si-contact',
						heading: '4. Actualizări și contact',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Dacă vom introduce noi instrumente care utilizează cookie-uri, vom actualiza această pagină înainte de activarea lor. Pentru întrebări, ne poți scrie la contact@lareonsense.com.'
							}
						]
					}
				]
			}
		}
	},
	en: {
		backToHome: 'Back to home page',
		navLabel: 'Legal documents',
		todoHint: 'Field to complete before launch',
		translationNote:
			'This English version is provided for convenience. In the event of any discrepancy, the Romanian version prevails under Romanian law.',
		docs: {
			privacy: {
				id: 'privacy',
				title: 'Privacy Policy',
				metaTitle: 'Privacy Policy · Lareon Sense',
				metaDescription:
					'How Lareon Sense processes the personal data of website visitors and people who contact us.',
				updatedLabel: 'Last updated',
				updatedValue: '[Date]',
				draftBadge: 'TO COMPLETE',
				draftTitle: 'Company details still need to be filled in before launch',
				draftIntro:
					'The highlighted fields in the text below are placeholders and must be replaced with the official company details:',
				pendingItems: [
					'Last updated date: [Date]',
					'Company name: [Company Name, e.g. Lareon Sense S.R.L.]',
					'Registered office: [Full Address]',
					'Trade Register number: [J__/____/____]',
					'Tax ID (CUI): [Tax ID / CUI]',
					'Website domain: [lareonsense.com]'
				],
				sections: [
					{
						id: 'who-we-are',
						heading: '1. Who we are',
						blocks: [
							{
								kind: 'paragraph',
								text: 'This document describes how [Company Name, e.g. Lareon Sense S.R.L.], with its registered office at [Full Address], registered with the Trade Register under no. [J__/____/____], Tax ID (CUI) [Tax ID / CUI] (hereinafter referred to as “Lareon Sense” or the “Controller”), processes the personal data of visitors to [lareonsense.com] and of people who contact us.'
							},
							{
								kind: 'paragraph',
								text: 'For any data protection enquiry, you can write to us at contact@lareonsense.com.'
							}
						]
					},
					{
						id: 'data-we-collect',
						heading: '2. What data we collect through the website and contact channels',
						blocks: [
							{
								kind: 'paragraph',
								text: 'We collect only the data necessary to communicate with you and to keep the website operating securely:'
							},
							{
								kind: 'list',
								items: [
									{
										lead: 'Data provided directly through the contact form, email, phone, or WhatsApp:',
										text: 'name, email address, phone number, WhatsApp profile/display name (if you message us there), type of request (for home / for a care home / pilot program / another question), and the content of your message.'
									},
									{
										lead: 'Technical and website access data:',
										text: 'IP address, device type, browser type, operating system, pages visited (URLs), referring page (referrer), date and time of access, and language preference (RO/EN), automatically collected by the server for security and technical operation.'
									},
									{
										lead: 'Voluntary nature of providing data:',
										text: 'Providing data via the contact form, email, phone, or WhatsApp is voluntary. However, sharing your name and a contact method (email or phone) is necessary so we can reply; without them, we will not be able to handle your request.'
									},
									{
										lead: 'Health data and third-party data:',
										text: 'We do not request health data through the website or WhatsApp and ask that you do not include sensitive medical information in your messages. If you nevertheless share such information on your own initiative (for example, details about a parent’s or resident’s situation), we will treat it with strict confidentiality solely to manage your request and minimise or delete it as soon as it is no longer needed. If you provide another person’s contact details, you confirm that you have their consent.'
									},
									{
										lead: 'Communication via WhatsApp and other third-party channels:',
										text: 'If you choose to contact us via WhatsApp (using the phone number published on the website) or other third-party platforms (for example, LinkedIn or call-scheduling links), communication is also subject to the privacy policy of that platform (in the case of WhatsApp, WhatsApp Ireland Limited / Meta). If you prefer not to use WhatsApp, you can always reach us by email at contact@lareonsense.com or by phone.'
									}
								]
							}
						]
					},
					{
						id: 'product-privacy',
						heading: '3. Privacy in the Lareon Sense product',
						blocks: [
							{
								kind: 'paragraph',
								text: 'The Lareon Sense system is built on the principle of data minimisation and respect for seniors’ dignity:'
							},
							{
								kind: 'list',
								items: [
									{
										lead: 'No cameras and no microphones:',
										text: 'the sensors use only discreet radar waves (mmWave) and never record images or audio.'
									},
									{
										lead: 'Local processing on the Home Hub:',
										text: 'raw sensor data is recorded and processed locally on the Home Hub device inside the residence and never leaves the home.'
									},
									{
										lead: 'Aggregated data:',
										text: 'only aggregated information (fall alerts, activity states, and routine trends) is transmitted to the family app or care-home dashboard.'
									}
								]
							},
							{
								kind: 'paragraph',
								text: 'Actual use of the Lareon Sense system by families or senior care homes is governed separately by the service contract, the dedicated user privacy notice, and, for care homes, the Data Processing Agreement (DPA).'
							}
						]
					},
					{
						id: 'purposes-legal-bases',
						heading: '4. Purposes and legal bases of processing',
						blocks: [
							{
								kind: 'paragraph',
								text: 'We process data in accordance with Regulation (EU) 2016/679 (GDPR) for the following purposes:'
							},
							{
								kind: 'list',
								items: [
									{
										text: 'Responding to your requests (scheduling a call, demonstration, or joining a pilot program via the form, email, phone, or WhatsApp) — legal basis: steps at the request of the data subject prior to entering into a contract (Art. 6(1)(b) GDPR) and our legitimate interest in answering enquiries (Art. 6(1)(f) GDPR).'
									},
									{
										text: 'Updates regarding product availability or launch (only if you give your explicit consent) — legal basis: consent (Art. 6(1)(a) GDPR).'
									},
									{
										text: 'Website security, abuse prevention (anti-spam), and technical operation — legal basis: legitimate interest (Art. 6(1)(f) GDPR).'
									},
									{
										text: 'Compliance with legal obligations (tax, archiving, or requests from public authorities) — legal basis: legal obligation (Art. 6(1)(c) GDPR).'
									},
									{
										text: 'Traffic analytics / optional cookies (only if enabled and accepted by you) — legal basis: consent (Art. 6(1)(a) GDPR).'
									}
								]
							}
						]
					},
					{
						id: 'retention',
						heading: '5. How long we keep data',
						blocks: [
							{
								kind: 'paragraph',
								text: 'We retain your data only for as long as needed for the purpose for which you sent it to us:'
							},
							{
								kind: 'list',
								items: [
									{
										lead: 'Discussion requests and general enquiries (contact form, email, phone, WhatsApp):',
										text: 'for the duration of communication and up to 12 months from the last interaction, after which they are deleted or anonymised if no collaboration starts.'
									},
									{
										lead: 'Pilot program registrations or availability requests (families and care homes):',
										text: 'for the preparation and duration of the pilot program or until the requested service launches, but no longer than 24 months from the last interaction. You may request deletion at any time before then.'
									},
									{
										lead: 'News / launch subscriptions (if you opted in):',
										text: 'until you withdraw your consent (unsubscribe).'
									},
									{
										lead: 'Contractual and invoicing records:',
										text: 'for the duration of the contract and in accordance with applicable statutory periods (typically 5 to 10 years under tax and accounting law).'
									},
									{
										lead: 'Technical server security logs:',
										text: 'for a limited period, typically between 30 and 90 days.'
									}
								]
							}
						]
					},
					{
						id: 'disclosures-transfers',
						heading: '6. Who we share data with and international transfers',
						blocks: [
							{
								kind: 'paragraph',
								text: 'We do not sell or rent your data to third parties. Data may only be accessed by:'
							},
							{
								kind: 'list',
								items: [
									{
										text: 'strictly necessary technical service providers (web hosting, email services, form handling, IT maintenance) acting as processors under contractual confidentiality obligations;'
									},
									{
										text: 'communication providers chosen directly by you (such as WhatsApp Ireland Limited, if you contact us on WhatsApp);'
									},
									{
										text: 'public authorities, only where required by law.'
									}
								]
							},
							{
								kind: 'paragraph',
								text: 'Data is stored primarily within the European Economic Area (EEA). If a technical or communication provider involves a transfer outside the EEA, it takes place strictly under GDPR safeguards (such as the EU–US Data Privacy Framework or Standard Contractual Clauses).'
							}
						]
					},
					{
						id: 'automated-decisions-minors',
						heading: '7. Automated decisions and minors',
						blocks: [
							{
								kind: 'list',
								items: [
									{
										lead: 'No automated decisions:',
										text: 'Through this website we do not make decisions based solely on automated processing and do not carry out profiling that produces legal effects or significantly affects you.'
									},
									{
										lead: 'Minors:',
										text: 'Our website and services are not intended for individuals under the age of 16, and we do not knowingly collect personal data from minors.'
									}
								]
							}
						]
					},
					{
						id: 'data-security',
						heading: '8. Data security',
						blocks: [
							{
								kind: 'paragraph',
								text: 'We apply appropriate technical and organisational measures to protect data against unauthorised access, loss, or destruction (encrypted HTTPS connection, access controls, regular security updates).'
							}
						]
					},
					{
						id: 'your-rights',
						heading: '9. Your rights under GDPR',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Regarding your personal data, you have the following rights:'
							},
							{
								kind: 'list',
								items: [
									{ text: 'Right of access to the data we hold about you;' },
									{ text: 'Right to rectification of inaccurate or incomplete data;' },
									{
										text: 'Right to erasure (“right to be forgotten”), under the conditions of the law;'
									},
									{ text: 'Right to restriction of processing;' },
									{ text: 'Right to data portability;' },
									{ text: 'Right to object to processing based on legitimate interest;' },
									{
										text: 'Right to withdraw consent at any time (for processing based on consent);'
									},
									{
										text: 'Right to lodge a complaint with the Romanian National Supervisory Authority for Personal Data Processing (ANSPDCP) — B-dul G-ral. Gheorghe Magheru nr. 28–30, Sector 1, Bucharest, www.dataprotection.ro.'
									}
								]
							},
							{
								kind: 'paragraph',
								text: 'To exercise these rights, write to us at contact@lareonsense.com. We will respond within 30 days at the latest.'
							}
						]
					},
					{
						id: 'changes',
						heading: '10. Changes to this policy',
						blocks: [
							{
								kind: 'paragraph',
								text: 'We may update this policy from time to time to reflect legal changes or product evolution. The updated version will always be published on this page with the date of the last revision.'
							}
						]
					}
				]
			},
			terms: {
				id: 'terms',
				title: 'Terms and Conditions',
				metaTitle: 'Terms and Conditions · Lareon Sense',
				metaDescription:
					'Terms of use for the Lareon Sense website, non-medical system limitations, and operator details.',
				updatedLabel: 'Last updated',
				updatedValue: '[Date]',
				draftBadge: 'TO COMPLETE',
				draftTitle: 'Company and contact details still need to be filled in',
				draftIntro:
					'The highlighted fields in the text below are placeholders and must be replaced with the official company details:',
				pendingItems: [
					'Last updated date: [Date]',
					'Website domain: [lareonsense.com]',
					'Company name: [Company Name, e.g. Lareon Sense S.R.L.]',
					'Registered office: [Full Address]',
					'Trade Register number: [J__/____/____]',
					'Tax ID (CUI): [Tax ID / CUI]',
					'Phone / WhatsApp number: [Phone Number]'
				],
				sections: [
					{
						id: 'general-information',
						heading: '1. General information',
						blocks: [
							{
								kind: 'paragraph',
								text: 'This website ([lareonsense.com]) is operated by [Company Name, e.g. Lareon Sense S.R.L.], with its registered office at [Full Address], registered with the Trade Register under no. [J__/____/____], Tax ID (CUI) [Tax ID / CUI], email: contact@lareonsense.com, phone / WhatsApp: [Phone Number].'
							},
							{
								kind: 'paragraph',
								text: 'By accessing and using this website, you confirm that you have read and accept these Terms and Conditions.'
							}
						]
					},
					{
						id: 'website-purpose',
						heading: '2. Purpose of the website',
						blocks: [
							{
								kind: 'paragraph',
								text: 'This website serves to present and provide information about the Lareon Sense ambient sensing solution (for families and senior care homes), as well as to facilitate contact for discussions, demonstrations, or pilot programs.'
							},
							{
								kind: 'paragraph',
								text: 'Information on the website does not constitute a binding contractual offer. Equipment purchases, family subscription activations, or deployments within a senior care home take place strictly under a separate contract signed between the parties.'
							}
						]
					},
					{
						id: 'non-medical-nature',
						heading: '3. Non-medical nature and system limitations',
						blocks: [
							{
								kind: 'list',
								items: [
									{
										lead: 'Not a medical device:',
										text: 'Lareon Sense is an intelligent ambient sensing and assistance system. It is not a certified medical device, does not provide medical diagnosis, does not measure clinical parameters, and does not replace specialist medical consultation.'
									},
									{
										lead: 'Informational indicators:',
										text: 'The frailty index and routine trends are strictly indicative and preventive and cannot be interpreted as medical assessments.'
									},
									{
										lead: 'Does not replace emergency services or human care:',
										text: 'Lareon Sense is a support tool for families and care teams. In a medical emergency, users must call 112 immediately.'
									},
									{
										lead: 'Technical dependencies:',
										text: 'System operation depends on continuous electrical power, a stable internet connection, proper mounting, and room conditions. Although the system is engineered for high accuracy, no technology can guarantee 100% detection in all situations or total absence of network outages.'
									}
								]
							}
						]
					},
					{
						id: 'pilot-programs',
						heading: '4. Pilot programs and features in development',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Some features shown on the website (including interfaces marked as pilot or preview) are under active development and may undergo visual or functional changes without prior notice. Participation in a pilot program takes place under a separate agreement setting out duration, technical conditions, and each party’s responsibilities.'
							}
						]
					},
					{
						id: 'intellectual-property',
						heading: '5. Intellectual property',
						blocks: [
							{
								kind: 'paragraph',
								text: 'All website content — including, without limitation, the Lareon Sense name and brand, texts, illustrations, graphics, layout, interfaces, and technical concepts — belongs to the Operator or its partners and is protected by copyright and industrial property laws. Copying, reproduction, or commercial use without our prior written consent is prohibited.'
							}
						]
					},
					{
						id: 'acceptable-use',
						heading: '6. Use of the website',
						blocks: [
							{
								kind: 'paragraph',
								text: 'You undertake to use the website in good faith and not to:'
							},
							{
								kind: 'list',
								items: [
									{
										text: 'submit false information or unsolicited messages (spam) through our contact form or communication channels;'
									},
									{
										text: 'attempt to compromise the security of the website or gain unauthorised access to our systems;'
									},
									{
										text: 'automatically extract website content (scraping) for commercial purposes.'
									}
								]
							}
						]
					},
					{
						id: 'limitation-of-liability',
						heading: '7. Limitation of liability',
						blocks: [
							{
								kind: 'paragraph',
								text: 'We make every effort to keep the information published on the website accurate and up to date, yet the website is provided “as is”. The Operator is not liable for typographical errors, temporary website unavailability, or the content of third-party websites and platforms linked from here (including WhatsApp).'
							}
						]
					},
					{
						id: 'governing-law',
						heading: '8. Governing law and dispute resolution',
						blocks: [
							{
								kind: 'paragraph',
								text: 'These Terms and Conditions are governed by Romanian law. Any disagreements will first be addressed amicably by writing to contact@lareonsense.com.'
							},
							{
								kind: 'paragraph',
								text: 'Individual consumers may also contact the Romanian National Authority for Consumer Protection (ANPC) (www.anpc.ro), including via Alternative Dispute Resolution (SAL). If an amicable resolution is not possible, disputes will be submitted to the competent courts in Romania.'
							}
						]
					},
					{
						id: 'changes',
						heading: '9. Changes',
						blocks: [
							{
								kind: 'paragraph',
								text: 'We reserve the right to update these Terms and Conditions whenever necessary. The applicable version is the one published on the website at the time of access.'
							}
						]
					}
				]
			},
			cookies: {
				id: 'cookies',
				title: 'Cookie Policy',
				metaTitle: 'Cookie Policy · Lareon Sense',
				metaDescription:
					'Information about cookies and local storage technologies used on the Lareon Sense website.',
				updatedLabel: 'Last updated',
				updatedValue: '[Date]',
				draftBadge: 'TO COMPLETE',
				draftTitle: 'Entries to confirm and complete before launch',
				draftIntro:
					'The highlighted fields below must be confirmed or adjusted depending on the tools active on the site:',
				pendingItems: [
					'Last updated date: [Date]',
					'Website domain: [lareonsense.com]',
					'Exact storage / cookie key names: [e.g. lang_pref / localStorage], [e.g. cookie_consent]',
					'Confirm or remove rows for anti-spam protection and traffic analytics (Turnstile / Plausible / Google Analytics)'
				],
				sections: [
					{
						id: 'what-are-cookies',
						heading: '1. What are cookies and similar technologies?',
						blocks: [
							{
								kind: 'paragraph',
								text: 'Cookies are small text files stored on your device (computer, phone, or tablet) when you visit a website. Together with similar technologies (such as browser localStorage), they help the website function properly, remember your preferences (such as selected language), and, if you consent, help us understand how the site is used.'
							},
							{
								kind: 'paragraph',
								text: 'This policy complies with Romanian Law no. 506/2004 and Regulation (EU) 2016/679 (GDPR).'
							}
						]
					},
					{
						id: 'cookies-we-use',
						heading: '2. What cookies / local storage we use',
						blocks: [
							{
								kind: 'paragraph',
								text: 'On [lareonsense.com] we use a minimal set of storage technologies:'
							},
							{
								kind: 'table',
								headers: ['Category', 'Name / Provider', 'Purpose', 'Consent required', 'Duration'],
								rows: [
									[
										'Strictly necessary',
										'[e.g. lang_pref / localStorage]',
										'Remembers the selected site language (RO/EN).',
										'No',
										'Persistent / until cleared'
									],
									[
										'Strictly necessary',
										'[e.g. cookie_consent]',
										'Stores your choice regarding the cookie banner.',
										'No',
										'12 months'
									],
									[
										'Security / Anti-spam',
										'[e.g. Cloudflare Turnstile — or remove if using only a honeypot]',
										'Protects the contact form against automated messages (spam).',
										'No',
										'Session'
									],
									[
										'Analytics and performance (optional)',
										'[e.g. Plausible / Google Analytics — remove row if unused]',
										'Helps us understand in aggregate how the website is used so we can improve it.',
										'Yes (if it uses cookies)',
										'[e.g. 1 – 14 months]'
									],
									[
										'Marketing / Advertising',
										'None',
										'We do not use advertising or marketing tracking cookies.',
										'N/A',
										'N/A'
									]
								]
							}
						]
					},
					{
						id: 'control-cookies',
						heading: '3. How you can control or delete cookies',
						blocks: [
							{
								kind: 'paragraph',
								text: 'If the website uses optional cookies, you can change or withdraw your consent at any time from the cookie banner settings.'
							},
							{
								kind: 'paragraph',
								text: 'You can also block or delete cookies and localStorage data directly from your browser settings:'
							},
							{
								kind: 'list',
								items: [
									{
										lead: 'Google Chrome:',
										text: 'Settings → Privacy and security → Cookies and other site data'
									},
									{
										lead: 'Mozilla Firefox:',
										text: 'Settings → Privacy & Security → Cookies and Site Data'
									},
									{
										lead: 'Safari:',
										text: 'Preferences / Settings → Privacy'
									},
									{
										lead: 'Microsoft Edge:',
										text: 'Settings → Cookies and site permissions'
									}
								]
							},
							{
								kind: 'paragraph',
								text: 'Please note that disabling strictly necessary items may affect how certain options work (such as saving your chosen language).'
							}
						]
					},
					{
						id: 'updates-contact',
						heading: '4. Updates and contact',
						blocks: [
							{
								kind: 'paragraph',
								text: 'If we introduce new tools that use cookies, we will update this page before activating them. For questions, write to us at contact@lareonsense.com.'
							}
						]
					}
				]
			}
		}
	}
};
