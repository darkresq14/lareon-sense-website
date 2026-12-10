export type Language = 'ro' | 'en';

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

export interface Dictionary {
	meta: {
		title: string;
		description: string;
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
			homeHub: string;
			homeHubSub: string;
			homeBath: string;
			homeDad: string;
			homeMum: string;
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
			residentBadge: string;
			residentA: string;
			residentB: string;
			title: string;
			metrics: { label: string; text: string; tone: 'ochre' | 'teal' | 'terracotta' }[];
			activityStates: {
				label: string;
				pct: number;
				kind: 'active' | 'rest' | 'still' | 'away';
			}[];
			recommendationLabel: string;
			recommendationText: string;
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
		homePhotos: string[];
		homeCta: string;
		careTitle: string;
		careSubtitle: string;
		careItems: { label: string; text: string }[];
		carePackages: string[];
		carePhoto: string;
		careCta: string;
	};
	who: {
		title: string;
		headline: string;
		paragraphs: string[];
		principlesTitle: string;
		principles: { title: string; text: string }[];
		foundersLabel: string;
		founders: { photoLabel: string; name: string; role: string; bio: string }[];
		madeIn: string;
		contactTitle: string;
		contactIntro: string;
		draftNote: string;
		phoneLabel: string;
		phoneValue: string;
		phoneNote: string;
		emailLabel: string;
		emailValue: string;
		hoursLabel: string;
		hoursValue: string;
		form: {
			name: string;
			namePlaceholder: string;
			contact: string;
			contactPlaceholder: string;
			audience: string;
			audiencePlaceholder: string;
			audienceOptions: string[];
			message: string;
			messagePlaceholder: string;
			submit: string;
			errorSummary: string;
			errors: { name: string; contact: string; audience: string };
			confirmationTitle: string;
			confirmationText: string;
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
		legalItems: { label: string; planned: string }[];
		langTitle: string;
		disclaimer: string;
		copyright: string;
	};
}
