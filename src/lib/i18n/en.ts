import type { Dictionary } from './types';

export const en: Dictionary = {
	meta: {
		title: 'Lareon Sense · Senses a fall. Sees nothing.',
		description:
			'Radar in the room, no camera, nothing to wear. Lareon Sense detects falls and learns the daily routine of one or two seniors, at home or in private care homes. In a pilot with DAS Sibiu, 2026.',
		langSwitchLabel: 'Switch language'
	},
	skipLink: 'Skip to content',
	nav: {
		home: 'For home',
		care: 'For care homes',
		how: 'How it works',
		who: 'Who we are',
		talk: 'Talk to us',
		mainLabel: 'Main menu',
		menuOpen: 'Open menu',
		menuClose: 'Close menu'
	},
	hero: {
		title: 'Senses a fall. Sees nothing.',
		sub: 'Radar in the room for one or two parents, no camera, nothing to wear. You get the alert on your phone.',
		status: 'PILOT · 5 HOMES WITH DAS SIBIU · 2026',
		primary: 'For parents at home',
		secondary: 'For a care home',
		anchorNoCameras: 'Fără camere',
		anchorLocalData: 'Date locale',
		videoLabel:
			"Animation: a wall sensor notices two parents in the living room and sends a calm notification to the family's phone",
		sceneAlt: 'Sunlit living room with two elderly parents, an awake Yorkie, and a wall sensor',
		pillNoImages: '0 IMAGES',
		pillDad: 'DAD · ACTIVE',
		pillMum: 'MUM · RESTING',
		pillDadShort: 'DAD',
		pillMumShort: 'MUM',
		phoneTime: '09:40',
		phoneAgo: 'now',
		phoneHeadline: 'Mum & Dad are fine',
		phoneDad: 'Dad · Active',
		phoneMum: 'Mum · Resting',
		pause: 'Pause animation',
		play: 'Play animation'
	},
	tiles: {
		homeTitle: 'At home',
		homeText:
			'One or two parents, in the home they know. A sensor on the shelf tells you when something is wrong, and says nothing on the quiet days.',
		homeLink: 'See what you get at home',
		homePhoto: 'PHOTO · LIVING ROOM, SENSOR ON SHELF',
		careTitle: 'In a care home',
		careText:
			'Night shifts and double rooms, with one sensor in each room and one list for the staff on duty.',
		careLink: 'See what a care home gets',
		carePhoto: 'PHOTO · CARE HOME ROOM, TWO RESIDENTS, SENSOR ON WALL'
	},
	fall: {
		title: 'What happens on a fall',
		steps: [
			{
				title: 'A fall is detected in the room',
				text: 'The sensor feels its shape with radar. Nobody has to press anything.'
			},
			{
				title: 'The hub checks it, in the home',
				text: 'The decision is made by a small box inside the house, not in the cloud.'
			},
			{
				title: 'The family phone gets the alert',
				text: 'A message says who fell and in which room.'
			},
			{
				title: 'You call. Then someone goes.',
				text: 'If nobody answers, a named neighbour or the care staff is next on the list.'
			}
		],
		state: 'Fall detection: validated in the lab, measured in the pilot.',
		note: 'Non-medical system: it does not call 112. It tells you.',
		target: 'TARGET: UNDER 10 SECONDS IN THE HOME · BEING MEASURED NOW IN THE PILOT'
	},
	why: {
		title: 'Why without a camera',
		cards: [
			{
				title: 'Radar, not a lens',
				text: 'It feels movement and posture with radio waves. There is no image to see, to take or to leak.',
				proof: '60 GHz mmWave'
			},
			{
				title: 'Tells two people apart',
				text: 'Two parents in the same room keep separate routines, so the alert says who.',
				proof: 'A/B SEPARATION · VALIDATED IN THE LAB'
			},
			{
				title: 'Everything stays in the home',
				text: 'All processing happens on the hub in the house. No images exist, and none ever leave.',
				proof: 'ON-DEVICE PROCESSING · 0 IMAGES SENT'
			},
			{
				title: 'Nothing to wear or charge',
				text: 'No bracelet left on the nightstand, no battery to forget. The room does the work.',
				proof: '0 DEVICES ON THE BODY'
			}
		]
	},
	abroad: {
		title: 'Far from Romania?',
		text: "The alert reaches your phone wherever you live, in your time zone. Setup is done at your parent's home, with their consent, by us.",
		points: [
			{
				label: 'YOUR TIME ZONE',
				text: 'The message arrives when it happens, wherever you are.'
			},
			{
				label: 'RO FOR YOUR PARENT · EN FOR YOU',
				text: 'A Romanian phone line for them, English for you.'
			}
		],
		internet:
			'It needs internet in the home for the alert to leave. Inside the home, sensing does not depend on it.'
	},
	routes: {
		homeTitle: 'For a parent at home',
		homeItems: [
			{
				label: 'What you get',
				text: 'Fall alerts on your phone, for one or two people in the same room. Fall detection: validated in the lab, measured in the pilot. Daily routine: in development, part of the pilot.'
			},
			{
				label: 'How it is installed',
				text: "We place a small sensor on a shelf or in a corner of the room, and a hub near the router. One visit, with your parent's consent."
			},
			{
				label: 'What it costs in the pilot',
				text: 'Agreed with you before anything is installed. Lareon Sense is not on sale yet.'
			},
			{
				label: 'Who to call',
				text: 'A Romanian phone line for your parent, English for you.'
			}
		],
		homePhotos: ['RENDER · SENSOR V1', 'RENDER · HOME HUB'],
		careTitle: 'For a care home',
		careItems: [
			{
				label: 'Night shifts',
				text: 'A fall in any room reaches the staff on duty.'
			},
			{
				label: 'Double rooms',
				text: 'Two residents in the same room, each with their own status.'
			},
			{
				label: 'One dashboard',
				text: 'Every room on one list, for the night shift.'
			},
			{
				label: 'Price',
				text: 'Price on request.'
			}
		],
		carePhoto: 'SCREEN · DASHBOARD, ALL ROOMS',
		cta: 'Talk to us'
	},
	who: {
		title: 'Who we are',
		intro: 'Lareon Sense is built by BLZ LABS SRL in Sibiu, Romania.',
		foundersLabel: 'Founders',
		founderPhoto: 'FOUNDER PHOTO',
		founderName: 'Name Surname',
		founderRole: 'role',
		madeIn: 'BLZ LABS SRL · Made in Sibiu',
		dasText:
			'The pilot runs with DAS Sibiu (Direcția de Asistență Socială), in the first 5 homes, in 2026.',
		contactTitle: 'Talk to us',
		contactIntro:
			'For a parent at home, for a care home, or for a question. We answer within one working day.',
		draftNote: 'DRAFT SITE: THIS FORM DOES NOT SEND YET.',
		form: {
			name: 'Your name',
			contact: 'Email or phone',
			audience: 'For home or care home',
			audienceOptions: ['For a parent at home', 'For a care home', 'Not sure yet'],
			message: 'Message (optional)',
			submit: 'Send message',
			errorSummary: 'The message was not sent. Check the marked fields.',
			errors: {
				name: 'Enter your name.',
				contact: 'Enter an email address or a phone number.',
				audience: 'Choose an option.'
			},
			confirmationTitle: 'Thank you. Your message is noted.',
			confirmationText:
				'This form does not send anything yet: this is a first version of the site. Call or write to us at the number and address beside the form.',
			again: 'Write another message'
		},
		promise: 'We answer within one working day.',
		phoneLabel: 'Phone',
		emailLabel: 'Email'
	},
	faq: {
		title: 'Questions we hear often',
		items: [
			{
				q: 'What does it know about my parent?',
				a: 'It senses presence, movement and posture with radar. It never records images or sound. Everything is processed inside the home; no image ever leaves, because none exists. Visitors are filtered out (in development, checked in the pilot).'
			},
			{
				q: 'What if the internet goes down?',
				a: 'Sensing runs on the hub inside the home, so a fall is still noticed. But the alert needs internet to reach your phone, and can only leave once the connection is back. Keep a neighbour or a landline as backup.'
			},
			{
				q: 'What about pets?',
				a: 'We have no validated result for pets yet. They are small and move close to the floor; the pilot homes will tell us, and we will write it here.'
			},
			{
				q: 'How is it installed?',
				a: "We come to the home, with your parent's consent. A small sensor goes on a shelf or in a corner of the room, the hub near the router. Nothing to wear. One visit."
			},
			{
				q: 'What does non-medical mean?',
				a: 'Lareon Sense is not a medical device. It does not diagnose, give health advice, replace a medical alert service or call 112. It notices a fall and tells a person, who then decides what to do.'
			}
		]
	},
	footer: {
		companyLine: 'BLZ LABS SRL · Sibiu, Romania',
		statusLine: 'Lareon Sense is in a pilot and not on sale yet.',
		contactTitle: 'Contact',
		legalTitle: 'Legal',
		legalItems: [
			{ label: 'Privacy policy', planned: 'PLANNED' },
			{ label: 'Terms', planned: 'PLANNED' }
		],
		langTitle: 'Language',
		disclaimer:
			'Lareon Sense is not a medical device and does not replace medical alert services or emergency calls.'
	}
};
