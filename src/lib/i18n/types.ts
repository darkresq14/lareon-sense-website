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
		status: string;
		primary: string;
		secondary: string;
		anchorNoCameras: string;
		anchorLocalData: string;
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
	};
	fall: {
		title: string;
		steps: { title: string; text: string }[];
		state: string;
		note: string;
		target: string;
	};
	why: {
		title: string;
		cards: { title: string; text: string; proof: string }[];
	};
	abroad: {
		title: string;
		text: string;
		points: { label: string; text: string }[];
		internet: string;
	};
	routes: {
		homeTitle: string;
		homeItems: { label: string; text: string }[];
		homePhotos: string[];
		careTitle: string;
		careItems: { label: string; text: string }[];
		carePhoto: string;
		cta: string;
	};
	who: {
		title: string;
		intro: string;
		foundersLabel: string;
		founderPhoto: string;
		founderName: string;
		founderRole: string;
		madeIn: string;
		dasText: string;
		contactTitle: string;
		contactIntro: string;
		draftNote: string;
		form: {
			name: string;
			contact: string;
			audience: string;
			audienceOptions: string[];
			message: string;
			submit: string;
			errorSummary: string;
			errors: { name: string; contact: string; audience: string };
			confirmationTitle: string;
			confirmationText: string;
			again: string;
		};
		promise: string;
		phoneLabel: string;
		emailLabel: string;
	};
	faq: {
		title: string;
		items: { q: string; a: string }[];
	};
	footer: {
		companyLine: string;
		statusLine: string;
		contactTitle: string;
		legalTitle: string;
		legalItems: { label: string; planned: string }[];
		langTitle: string;
		disclaimer: string;
	};
}
