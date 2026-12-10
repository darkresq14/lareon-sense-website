import type { Dictionary } from './types';

export const ro: Dictionary = {
	meta: {
		title: 'Lareon Sense · Simte o cădere. Nu vede nimic.',
		description:
			'Radar în cameră, fără cameră video, nimic de purtat. Lareon Sense detectează căderile și învață rutina zilnică pentru unul sau doi seniori, acasă sau în cămine private. În pilot cu un partener de îngrijire, 2026.',
		langSwitchLabel: 'Schimbă limba'
	},
	skipLink: 'Sari la conținut',
	nav: {
		home: 'Pentru acasă',
		care: 'Pentru cămin',
		how: 'Cum funcționează',
		who: 'Cine suntem',
		talk: 'Vorbiți cu noi',
		mainLabel: 'Meniu principal',
		menuOpen: 'Deschide meniul',
		menuClose: 'Închide meniul'
	},
	hero: {
		title: 'Simte o cădere. Nu vede nimic.',
		sub: 'Radar în cameră pentru unul sau doi părinți, fără cameră video, nimic de purtat. Alerta ajunge pe telefonul tău.',
		status: 'PILOT · 5 LOCUINȚE · 2026',
		primary: 'Pentru părinți acasă',
		secondary: 'Pentru un cămin',
		anchorNoCameras: 'Fără camere',
		anchorLocalData: 'Date locale',
		videoLabel:
			'Animație: un senzor de pe perete observă doi părinți în sufragerie și trimite o notificare liniștită pe telefonul familiei',
		sceneAlt: 'Sufragerie luminoasă cu doi părinți seniori, un Yorkie treaz și senzor pe perete',
		pillNoImages: '0 IMAGINI',
		pillDad: 'TATA · ACTIV',
		pillMum: 'MAMA · ÎN REPAUS',
		pillDadShort: 'TATA',
		pillMumShort: 'MAMA',
		phoneTime: '09:40',
		phoneAgo: 'acum',
		phoneHeadline: 'Mama și Tata sunt în regulă',
		phoneDad: 'Tata · Activ',
		phoneMum: 'Mama · În repaus',
		pause: 'Oprește animația',
		play: 'Pornește animația'
	},
	tiles: {
		homeTitle: 'Acasă',
		homeText:
			'Unul sau doi părinți, în casa pe care o cunosc. Un senzor pe raft îți spune când ceva nu e în regulă și tace în zilele liniștite.',
		homeLink: 'Vezi ce primești acasă',
		homePhoto: 'FOTO · SUFRAGERIE, SENZOR PE RAFT',
		careTitle: 'Într-un cămin',
		careText:
			'Ture de noapte și camere duble, cu un senzor în fiecare cameră și o singură listă pentru personalul de serviciu.',
		careLink: 'Vezi ce primește un cămin',
		carePhoto: 'FOTO · CAMERĂ DE CĂMIN, DOI REZIDENTI, SENZOR PE PERETE'
	},
	fall: {
		title: 'Ce se întâmplă la o cădere',
		steps: [
			{
				title: 'O cădere este detectată în cameră',
				text: 'Senzorul îi simte forma cu radar. Nimeni nu trebuie să apese nimic.'
			},
			{
				title: 'Hubul o verifică, în casă',
				text: 'Decizia se ia într-o cutie mică din locuință, nu în cloud.'
			},
			{
				title: 'Telefonul familiei primește alerta',
				text: 'Un mesaj spune cine a căzut și în ce cameră.'
			},
			{
				title: 'Sunați. Apoi cineva merge.',
				text: 'Dacă nimeni nu răspunde, urmează pe listă un vecin numit sau personalul căminului.'
			}
		],
		state: 'Detecția căderilor: validată în laborator, măsurată în pilot.',
		note: 'Sistem non-medical: nu sună la 112. Vă spune.',
		target: 'ȚINTĂ: SUB 10 SECUNDE ÎN CASĂ · SE MĂSOARĂ ACUM ÎN PILOT'
	},
	why: {
		title: 'De ce fără cameră video',
		cards: [
			{
				title: 'Radar, nu obiectiv',
				text: 'Simte mișcarea și postura cu unde radio. Nu există nicio imagine pe care să o vezi, să o iei sau să scape.',
				proof: '60 GHz mmWave'
			},
			{
				title: 'Distinge două persoane',
				text: 'Doi părinți în aceeași cameră au rutine separate, iar alerta spune cine.',
				proof: 'SEPARARE A/B · VALIDATĂ ÎN LABORATOR'
			},
			{
				title: 'Totul rămâne în casă',
				text: 'Toată procesarea se face pe hubul din locuință. Nu există imagini și niciuna nu pleacă nicăieri.',
				proof: 'PROCESARE LOCALĂ · 0 IMAGINI TRIMISE'
			},
			{
				title: 'Nimic de purtat sau încărcat',
				text: 'Nicio brățară uitată pe noptieră, nicio baterie de uitat. Camera face treaba.',
				proof: '0 DISPOZITIVE PE CORP'
			}
		]
	},
	abroad: {
		title: 'Departe de România?',
		text: 'Alerta ajunge pe telefonul tău oriunde locuiești, în fusul tău orar. Instalarea se face la casa părintelui, cu acordul lui, de către noi.',
		points: [
			{
				label: 'FUSUL TĂU ORAR',
				text: 'Mesajul ajunge când se întâmplă, oriunde ești.'
			},
			{
				label: 'RO PENTRU PĂRINTE · EN PENTRU TINE',
				text: 'O linie telefonică în română pentru ei, în engleză pentru tine.'
			}
		],
		internet:
			'Are nevoie de internet în casă ca alerta să plece. În interiorul casei, senzorii nu depind de el.'
	},
	routes: {
		homeTitle: 'Pentru un părinte acasă',
		homeItems: [
			{
				label: 'Ce primești',
				text: 'Alerte la cădere pe telefonul tău, pentru una sau două persoane în aceeași cameră. Detecția căderilor: validată în laborator, măsurată în pilot. Rutina zilnică: în dezvoltare, parte din pilot.'
			},
			{
				label: 'Cum se instalează',
				text: 'Plasăm un senzor mic pe un raft sau într-un colț al camerei și un hub lângă router. O singură vizită, cu acordul părintelui.'
			},
			{
				label: 'Cât costă în pilot',
				text: 'Se stabilește cu tine înainte de a instala orice. Lareon Sense nu se vinde încă.'
			},
			{
				label: 'Cui suni',
				text: 'O linie telefonică în română pentru părintele tău, în engleză pentru tine.'
			}
		],
		homePhotos: ['RENDER · SENZOR V1', 'RENDER · HOME HUB'],
		careTitle: 'Pentru un cămin',
		careItems: [
			{
				label: 'Ture de noapte',
				text: 'O cădere în orice cameră ajunge la personalul de serviciu.'
			},
			{
				label: 'Camere duble',
				text: 'Doi rezidenți în aceeași cameră, fiecare cu statusul lui.'
			},
			{
				label: 'Un singur dashboard',
				text: 'Toate camerele, o singură listă, pentru tura de noapte.'
			},
			{
				label: 'Preț',
				text: 'La cerere.'
			}
		],
		carePhoto: 'ECRAN · DASHBOARD, TOATE CAMERELE',
		cta: 'Vorbiți cu noi'
	},
	who: {
		title: 'Cine suntem',
		intro: 'Lareon Sense este construit de BLZ LABS SRL în Sibiu, România.',
		foundersLabel: 'Fondatori',
		founderPhoto: 'FOTO FONDATOR',
		founderName: 'Nume Prenume',
		founderRole: 'rol',
		madeIn: 'BLZ LABS SRL · Făcut în Sibiu',
		dasText:
			'Pilotul rulează cu un partener de îngrijire (numele va fi anunțat aici), în primele 5 locuințe, în 2026.',
		contactTitle: 'Vorbiți cu noi',
		contactIntro:
			'Pentru un părinte acasă, pentru un cămin sau pentru o întrebare. Vă răspundem într-o zi lucrătoare.',
		draftNote: 'SIT ÎN LUCRU: ACEST FORMULAR NU TRIMITE ÎNCĂ NIMIC.',
		form: {
			name: 'Nume',
			contact: 'Email sau telefon',
			audience: 'Pentru acasă sau pentru cămin',
			audienceOptions: ['Pentru un părinte acasă', 'Pentru un cămin', 'Încă nu știu'],
			message: 'Mesaj (opțional)',
			submit: 'Trimite mesajul',
			errorSummary: 'Mesajul nu a fost trimis. Verificați câmpurile marcate.',
			errors: {
				name: 'Introduceți numele.',
				contact: 'Introduceți o adresă de email sau un număr de telefon.',
				audience: 'Alegeți o opțiune.'
			},
			confirmationTitle: 'Mulțumim. Mesajul tău este notat.',
			confirmationText:
				'Acest formular nu trimite încă nimic: este o primă versiune a site-ului. Sunați sau scrieți-ne la numărul și adresa de lângă formular.',
			again: 'Scrieți alt mesaj'
		},
		promise: 'Răspundem într-o zi lucrătoare.',
		phoneLabel: 'Telefon',
		emailLabel: 'Email'
	},
	faq: {
		title: 'Întrebări frecvente',
		items: [
			{
				q: 'Ce știe despre părintele meu?',
				a: 'Simte prezența, mișcarea și postura cu radar. Nu înregistrează imagini sau sunet. Totul se procesează în casă; nicio imagine nu pleacă niciodată, pentru că nici nu există. Vizitatorii sunt filtrați (în dezvoltare, verificat în pilot).'
			},
			{
				q: 'Dacă cade internetul?',
				a: 'Senzorii rulează pe hubul din casă, astfel că o cădere este în continuare observată. Dar alerta are nevoie de internet ca să ajungă pe telefonul tău și poate pleca doar când conexiunea revine. Păstrați un vecin sau un telefon fix ca rezervă.'
			},
			{
				q: 'Ce e cu animalele de companie?',
				a: 'Nu avem încă un rezultat validat pentru animalele de companie. Sunt mici și se mișcă aproape de podea; locuințele din pilot ne vor spune, iar noi scriem aici.'
			},
			{
				q: 'Cum se instalează?',
				a: 'Venim în casă, cu acordul părintelui. Un senzor mic merge pe un raft sau într-un colț al camerei, hubul lângă router. Nimic de purtat. O singură vizită.'
			},
			{
				q: 'Ce înseamnă non-medical?',
				a: 'Lareon Sense nu este dispozitiv medical. Nu diagnostichează, nu dă sfaturi medicale, nu înlocuiește un serviciu de alertare medicală și nu sună la 112. Observă o cădere și îi spune unei persoane, care decide ce face mai departe.'
			}
		]
	},
	footer: {
		companyLine: 'BLZ LABS SRL · Sibiu, România',
		statusLine: 'Lareon Sense este în pilot și nu se vinde încă.',
		contactTitle: 'Contact',
		legalTitle: 'Legal',
		legalItems: [
			{ label: 'Politica de confidențialitate', planned: 'PLANIFICAT' },
			{ label: 'Termeni și condiții', planned: 'PLANIFICAT' }
		],
		langTitle: 'Limbă',
		disclaimer:
			'Lareon Sense nu este dispozitiv medical și nu înlocuiește serviciile de alertare medicală sau apelurile de urgență.'
	}
};
