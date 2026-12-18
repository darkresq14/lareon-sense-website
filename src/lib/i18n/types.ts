export type Language = 'ro' | 'en';

export type LegalDocId = 'privacy' | 'terms' | 'cookies';

export const languages: readonly Language[] = ['ro', 'en'];

export const languageNames: Record<Language, string> = {
	ro: 'Română',
	en: 'English'
};

/** Ids shared by both language versions, so the language switch keeps the scroll position. */
export const sectionIds = {
	home: 'for-home',
	care: 'for-care-home',
	how: 'how-it-works',
	wellness: 'wellness-flow',
	who: 'who-we-are',
	contact: 'contact',
	faq: 'faq'
} as const;

export function isLanguage(value: string | undefined): value is Language {
	return value === 'ro' || value === 'en';
}

export interface WellnessProfile {
	id: 'a' | 'b';
	tabLabel: string;
	title: string;
	tone: 'moss' | 'ochre';
	score: number;
	scoreLabel: string;
	statusLabel: string;
	deltaLabel: string;
	summary: string;
	gait: {
		title: string;
		value: string;
		unit: string;
		delta: string;
		deltaTone: 'moss' | 'terracotta';
		baselineLabel: string;
		caption: string;
		points: number[];
		baselineValue: number;
		xLabels: [string, string, string];
	};
	night: {
		title: string;
		value: string;
		unit: string;
		sleepDuration: string;
		delta: string;
		deltaTone: 'moss' | 'ochre';
		baselineLabel: string;
		caption: string;
		bars: { day: string; count: number; elevated?: boolean }[];
		baselineCount: number;
	};
	activityTitle: string;
	activityDelta: string;
	activitySummaryLabel: string;
	activitySummaryValue: string;
	activitySummaryDelta: string;
	activityStates: {
		label: string;
		pct: number;
		hours: string;
		kind: 'active' | 'sedentary' | 'away';
	}[];
	recommendationLabel: string;
	recommendationText: string;
}

export interface Dictionary {
	meta: {
		title: string;
		description: string;
		ogImageAlt: string;
		langSwitchLabel: string;
	};
	skipLink: string;
	nav: {
		home: string;
		care: string;
		how: string;
		who: string;
		talk: string;
		mainLabel: string;
		menuOpen: string;
		menuClose: string;
	};
	hero: {
		title: string;
		sub: string;
		primary: string;
		secondary: string;
		tags: string[];
		tagsLabel: string;
		mediaBadge: string;
		videoLabel: string;
		sceneAlt: string;
		pillNoImages: string;
		pillDad: string;
		pillMum: string;
		pillDadShort: string;
		pillMumShort: string;
		phoneTime: string;
		phoneAgo: string;
		phoneHeadline: string;
		phoneDad: string;
		phoneMum: string;
		pause: string;
		play: string;
	};
	tiles: {
		homeTitle: string;
		homeText: string;
		homeLink: string;
		homePhoto: string;
		careTitle: string;
		careText: string;
		careLink: string;
		carePhoto: string;
		scene3d: {
			homeAria: string;
			careAria: string;
			badgeLocal: string;
			homeFooterBadge: string;
			careFooterBadge: string;
			homeHub: string;
			homeHubSub: string;
			homeBath: string;
			homeDad: string;
			homeMum: string;
			homeAlert: string;
			homePhoneLabel: string;
			homePhoneCalmTitle: string;
			homePhoneCalmSub: string;
			homePhoneAlertTitle: string;
			homePhoneAlertSub: string;
			homePhoneTime: string;
			careHub: string;
			careHubSub: string;
			careDouble: string;
			careAlert: string;
			carePrivacy: string;
			pause: string;
			play: string;
		};
	};
	fall: {
		title: string;
		intro: string;
		steps: { title: string; text: string }[];
		closingTitle: string;
		closingText: string;
		nonMedicalNote: string;
	};
	wellness: {
		title: string;
		intro: string;
		steps: { title: string; text: string }[];
		mockup: {
			eyebrow: string;
			tabs: {
				overview: string;
				signals: string;
				routine: string;
			};
			openChartHint: string;
			openRoutineHint: string;
			routineNote: string;
			profiles: WellnessProfile[];
			footerNote: string;
		};
	};
	why: {
		title: string;
		intro: string;
		cards: { title: string; text: string; proof: string }[];
	};
	abroad: {
		title: string;
		subtitle: string;
		text: string;
		cards: { title: string; text: string; tone: 'moss' | 'terracotta' | 'ochre' }[];
	};
	routes: {
		homeTitle: string;
		homeSubtitle: string;
		homeItems: { label: string; text: string }[];
		homePackages: string[];
		homePackagesNote: string;
		homeMedia: { image: string; caption: string; alt: string }[];
		homeCta: string;
		careTitle: string;
		careSubtitle: string;
		careItems: { label: string; text: string }[];
		carePackages: string[];
		careMedia: { image: string; caption: string; alt: string };
		careCta: string;
	};
	who: {
		title: string;
		headline: string;
		missionTitle: string;
		missionLead: string;
		missionPillars: { title: string; text: string }[];
		paragraphs: string[];
		quoteSignature: string;
		stats: { value: string; label: string }[];
		valuesTitle: string;
		values: { title: string; text: string; tone: 'teal' | 'ochre' | 'moss' }[];
		foundersLabel: string;
		founders: {
			image: string;
			photoAlt: string;
			name: string;
			role: string;
			highlight: string;
			bio: string;
		}[];
		madeIn: string;
		contactTitle: string;
		contactIntro: string;
		phoneLabel: string;
		phoneValue: string;
		whatsappLabel: string;
		whatsappHref: string;
		whatsappAction: string;
		emailLabel: string;
		emailValue: string;
		form: {
			name: string;
			namePlaceholder: string;
			contact: string;
			contactPlaceholder: string;
			audience: string;
			audiencePlaceholder: string;
			audienceOptions: string[];
			/** Decoy label of the hidden honeypot field; never shown to people. */
			websiteLabel: string;
			message: string;
			messagePlaceholder: string;
			submit: string;
			sending: string;
			privacyNoticeLead: string;
			privacyLinkLabel: string;
			errorSummary: string;
			errors: { name: string; contact: string; audience: string };
			confirmationTitle: string;
			confirmationText: string;
			failedTitle: string;
			failedText: string;
			retry: string;
			again: string;
		};
	};
	faq: {
		title: string;
		items: { q: string; a: string }[];
	};
	footer: {
		tagline: string;
		companyLine: string;
		navTitle: string;
		legalTitle: string;
		legalItems: { doc: LegalDocId; label: string; status?: string }[];
		langTitle: string;
		disclaimer: string;
		copyright: string;
	};
	notFound: {
		metaTitle: string;
		eyebrow: string;
		title: string;
		description: string;
		homeCta: string;
		contactCta: string;
		errorMetaTitle: string;
		errorEyebrow: string;
		errorTitle: string;
		errorDescription: string;
	};
}
