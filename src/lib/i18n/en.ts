import type { Dictionary } from './types';

export const en: Dictionary = {
	meta: {
		title: 'Lareon Sense · Intelligent ambient care for seniors',
		description:
			'Using discreet radar waves, Lareon Sense follows daily routine and wellbeing, detects falls, and tells two seniors apart in the same room, camera-free and processed locally.',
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
		title: 'Intelligent ambient care for seniors: living alone or together.',
		sub: 'Using discreet radar waves, Lareon Sense follows daily routine and wellbeing, detects falls, and gently distinguishes two seniors in the same room.',
		primary: 'For home',
		secondary: 'For care homes',
		tags: [
			'Camera-free',
			'No wearables',
			'Local processing (Home Hub)',
			'Fall detection',
			'2-resident separation'
		],
		tagsLabel: 'Key Lareon Sense capabilities',
		mediaBadge: 'No cameras · Complete privacy',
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
			'Safety that lets your parents age gracefully and independently in the comfort of their own home. The sensor watches discreetly, notices falls and routine shifts, without cameras, bracelets, or changing how they live.',
		homeLink: 'See how it works at home →',
		homePhoto: 'PHOTO · LIVING ROOM, SENSOR ON WALL',
		careTitle: 'In a care home',
		careText:
			'A discreet ally for the care team, day and night. Real-time insights including for double rooms, instant fall alerts, and early frailty signals, supporting faster response and a higher standard of care.',
		careLink: 'See the care-home solution →',
		carePhoto: 'PHOTO · CARE HOME DOUBLE ROOM, TWO RESIDENTS, SENSOR ON WALL',
		scene3d: {
			homeAria:
				'Animated 3D cutaway: home floorplan with radar sensors in bathroom, bedroom, and living room, two seniors, and a local Home Hub keeping all data private inside the home',
			careAria:
				'Animated 3D cutaway: senior care wing with single and double rooms, camera-free radar sensors, and an on-site Local Hub at the care station',
			badgeLocal: '100% LOCAL · NO CLOUD',
			homeFooterBadge: 'LOCAL HOME HUB · 0 CAMERAS',
			careFooterBadge: 'ON-SITE HUB · 0 CAMERAS',
			homeHub: 'HOME HUB · LOCAL',
			homeHubSub: 'Data stays in the home',
			homeBath: 'BATH · 0 CAMERAS',
			homeDad: 'DAD · ACTIVE',
			homeMum: 'MUM · RESTING',
			careHub: 'LOCAL HUB · ON-SITE',
			careHubSub: 'Processed locally',
			careDouble: 'DOUBLE ROOM · A / B',
			careAlert: 'RM. 3 · FALL ALERT',
			carePrivacy: '0 CAMERAS',
			pause: 'Pause',
			play: 'Play'
		}
	},
	fall: {
		title: 'What happens on a fall',
		intro:
			'From the moment of the incident to help arriving, with no buttons to press and no time lost.',
		steps: [
			{
				title: 'The fall is detected instantly',
				text: 'The radar sensor immediately recognizes a loss of balance and impact, even in the dark, in the bathroom, or if the person cannot call out for help.'
			},
			{
				title: 'Automatic check, no false alarms',
				text: 'Within seconds, the system confirms a real fall rather than bending down, sitting abruptly, or dropping an object on the floor.'
			},
			{
				title: 'Family or staff receive the alert',
				text: "The notification arrives immediately on designated family members' phones or on care staff phones and smartwatches, clearly naming the room and resident involved."
			},
			{
				title: 'Timely intervention',
				text: 'Help arrives in minutes rather than hours, reducing the risk of complications when a senior remains on the floor without support.'
			}
		],
		closingTitle: 'Every minute counts.',
		closingText:
			'An unreported fall can turn a minor incident into a long hospital stay. With Lareon Sense, you do not rely on a panic button left on the nightstand.',
		nonMedicalNote: 'NON-MEDICAL SYSTEM · DOES NOT CALL 112; ALERTS DESIGNATED CONTACTS'
	},
	wellness: {
		title: 'Beyond emergencies: anticipating fall risk early',
		intro:
			'Most falls do not happen out of nowhere: daily routine shows warning signs days or weeks ahead.',
		steps: [
			{
				title: 'Learns normal routine (separately for each senior)',
				text: 'In the first weeks, the system builds an individual baseline for each person: the 4 activity states (Active, Resting, Stationary, Away), sleep rhythm, walking speed, night visits, and routine shifts, automatically excluding visitors, carers, or pets.'
			},
			{
				title: 'Notices subtle changes over time',
				text: 'Slower steps, more time spent resting, fragmented nights, or gradual motor decline are quiet signals that are hard to catch during a short phone call or weekend visit.'
			},
			{
				title: 'Computes the frailty index (non-medical)',
				text: 'Changes across these daily habits are translated into a clear, easy-to-follow indicator showing routine stability and flagging periods of higher vulnerability early.'
			},
			{
				title: 'Early warning, preventive action',
				text: 'The family or care team receives a clear summary before an incident happens: enough time for a call, a preventive check-up, or adjusting daily support.'
			}
		],
		mockup: {
			eyebrow: 'A/B SEPARATION · INDIVIDUAL PROFILE',
			residentBadge: '2 RESIDENTS IN ROOM',
			periodBadge: 'LAST 14 DAYS',
			profiles: [
				{
					id: 'a',
					tabLabel: 'Resident A (Ion)',
					title: 'Resident A (Ion) · Daily routine',
					tone: 'moss',
					score: 88,
					scoreLabel: 'Stability',
					statusLabel: 'Stable routine',
					deltaLabel: '+2 pts vs. baseline',
					summary: "Ion's daily rhythm is steady, with brisk walking and restful sleep.",
					gait: {
						title: 'Walking speed',
						value: '0.94',
						unit: 'm/s',
						delta: '+2%',
						deltaTone: 'moss',
						baselineLabel: 'Avg 0.92',
						caption: 'Steady steps compared with usual baseline.',
						points: [0.91, 0.92, 0.93, 0.92, 0.94, 0.93, 0.94, 0.94],
						baselineValue: 0.92,
						xLabels: ['D1', 'D7', 'Today']
					},
					night: {
						title: 'Night visits',
						value: '1.4 / night',
						sleepDuration: '7h 45m sleep',
						delta: 'Normal',
						deltaTone: 'moss',
						baselineLabel: 'Max 2',
						caption: 'Calm nights without frequent wake-ups.',
						bars: [
							{ day: 'M', count: 1 },
							{ day: 'T', count: 2 },
							{ day: 'W', count: 1 },
							{ day: 'T', count: 2 },
							{ day: 'F', count: 1 },
							{ day: 'S', count: 2 },
							{ day: 'S', count: 1 }
						],
						baselineCount: 2
					},
					activityTitle: 'Activity split (24h)',
					activityDelta: 'On track',
					activityStates: [
						{ label: 'Active', pct: 41, hours: '9.8h', kind: 'active' },
						{ label: 'Resting', pct: 36, hours: '8.6h', kind: 'rest' },
						{ label: 'Stationary', pct: 14, hours: '3.4h', kind: 'still' },
						{ label: 'Away', pct: 9, hours: '2.2h', kind: 'away' }
					],
					recommendationLabel: 'Status',
					recommendationText: 'No meaningful drift: daily rhythm remains comfortably on baseline.'
				},
				{
					id: 'b',
					tabLabel: 'Resident B (Elena)',
					title: 'Resident B (Elena) · Daily routine',
					tone: 'ochre',
					score: 62,
					scoreLabel: 'Stability',
					statusLabel: 'Preventive watch',
					deltaLabel: '-14 pts vs. baseline',
					summary: "Elena's pace has gradually slowed over the past 10 days.",
					gait: {
						title: 'Walking speed',
						value: '0.74',
						unit: 'm/s',
						delta: '-16%',
						deltaTone: 'terracotta',
						baselineLabel: 'Avg 0.88',
						caption: 'Slower walking pace than 0.88 m/s baseline.',
						points: [0.89, 0.88, 0.87, 0.84, 0.81, 0.79, 0.76, 0.74],
						baselineValue: 0.88,
						xLabels: ['D1', 'D7', 'Today']
					},
					night: {
						title: 'Night visits',
						value: '3.8 / night',
						sleepDuration: '6h 10m sleep',
						delta: '+1.9 / night',
						deltaTone: 'ochre',
						baselineLabel: 'Avg 2',
						caption: 'More fragmented sleep and night trips.',
						bars: [
							{ day: 'M', count: 2 },
							{ day: 'T', count: 2 },
							{ day: 'W', count: 3, elevated: true },
							{ day: 'T', count: 3, elevated: true },
							{ day: 'F', count: 4, elevated: true },
							{ day: 'S', count: 4, elevated: true },
							{ day: 'S', count: 4, elevated: true }
						],
						baselineCount: 2
					},
					activityTitle: 'Activity split (24h)',
					activityDelta: 'Resting +14%',
					activityStates: [
						{ label: 'Active', pct: 24, hours: '5.8h', kind: 'active' },
						{ label: 'Resting', pct: 52, hours: '12.5h', kind: 'rest' },
						{ label: 'Stationary', pct: 18, hours: '4.3h', kind: 'still' },
						{ label: 'Away', pct: 6, hours: '1.4h', kind: 'away' }
					],
					recommendationLabel: 'Recommendation',
					recommendationText:
						'Increased risk of fatigue and instability: worth a preventive check-in.'
				}
			],
			footerNote: 'NON-MEDICAL INDEX · PROCESSED LOCALLY ON HOME HUB'
		}
	},
	why: {
		title: 'Why without a camera',
		intro: 'Real safety should never come at the cost of dignity.',
		cards: [
			{
				title: 'Radar, not a camera',
				text: 'The sensor never films or records sound. It only senses movement, posture, and rhythm via radar waves: nothing that could expose personal privacy, even in the bedroom or bathroom.',
				proof: '60 GHz mmWave · 0 IMAGES'
			},
			{
				title: 'Tells two people apart',
				text: 'Whether parents live together or share a double room in a care home, Lareon Sense tracks each routine separately and ignores visitors, carers, or pets.',
				proof: '2-RESIDENT RE-ID · A/B SEPARATION'
			},
			{
				title: 'No bracelets, no charging, nothing to forget',
				text: 'Seniors never have to wear anything on their wrist, charge batteries, or press panic buttons. The system works silently, around the clock, in the background.',
				proof: '0 DEVICES ON THE BODY'
			},
			{
				title: 'Data stays inside the home, on the Home Hub',
				text: 'All raw data is recorded and processed locally on the Home Hub in the residence and never leaves the house. Only aggregated safety alerts and routine trends reach your phone.',
				proof: 'LOCAL PROCESSING · HOME HUB'
			}
		]
	},
	abroad: {
		title: 'Far from Romania?',
		subtitle: 'Care knows no time zone.',
		text: 'When you are thousands of kilometres away, an unanswered phone call can derail your entire day. Lareon Sense gives you peace of mind knowing your parents are well, with full respect for their independence and privacy.',
		cards: [
			{
				title: 'No answer when you call',
				text: 'Glance at the app and see right away that everything is in its usual daily rhythm: the phone may simply be in another room or on silent.',
				tone: 'moss'
			},
			{
				title: 'Something unexpected happens',
				text: 'You receive an instant alert and can immediately notify a neighbour, a nearby relative, or emergency services.',
				tone: 'terracotta'
			},
			{
				title: 'A tougher week, spotted early',
				text: 'See early if sleep becomes restless or daily rhythm shifts, so you know right when it is time for a longer call or a visit.',
				tone: 'ochre'
			}
		]
	},
	routes: {
		homeTitle: 'For care at home',
		homeSubtitle: 'Ideal for parents living alone or as a couple.',
		homeItems: [
			{
				label: 'One family subscription, multiple phones connected',
				text: 'Children, siblings, or close relatives: everyone involved can receive alerts and follow wellbeing directly from their own phone.'
			},
			{
				label: 'Discreet mounting, no renovations',
				text: 'The sensors and Home Hub install quickly in key rooms (bedroom, living room, bathroom).'
			},
			{
				label: 'Instant alerts and routine summaries',
				text: 'Immediate notifications in case of a fall alongside clear wellbeing trends.'
			},
			{
				label: 'Effortless for parents',
				text: 'Nothing to wear, configure, or press.'
			},
			{
				label: 'Dedicated setup support',
				text: 'We guide you step by step, even if you live abroad.'
			}
		],
		homePackages: ['Package 1 · 1 room', 'Package 2 · Apartment', 'Package 3 · House'],
		homeMedia: [
			{
				image: 'products/family-app-en.webp',
				caption: 'Family app · Pilot interface',
				alt: 'Smartphone on a wooden table displaying the Lareon Sense family app showing Mum and Dad are fine'
			},
			{
				image: 'products/home-living-calm.webp',
				caption: 'At home, camera-free · Discreet sensor in the room corner',
				alt: 'Sunlit peaceful living room with a comfortable armchair and a discreet radar sensor mounted high in the room corner'
			}
		],
		homeCta: 'Request a call',
		careTitle: 'For a care home',
		careSubtitle:
			'An ally for dedicated care teams aiming for faster response and a higher standard of care.',
		careItems: [
			{
				label: 'Instant alerts on phone or smartwatch',
				text: 'Staff on duty receive immediate notifications straight to their phone or smartwatch, wherever they are.'
			},
			{
				label: 'Coverage for single and double rooms',
				text: 'Automatically differentiates two residents in the same room, with no mixed-up alarms.'
			},
			{
				label: 'Real support in day-to-day care',
				text: 'Teams see early which residents show signs of vulnerability or need extra night-time attention, reducing risk and shift pressure.'
			},
			{
				label: 'Zero cameras, simple onboarding',
				text: 'Full respect for resident dignity and the option to start quickly with a pilot program across a few dedicated rooms.'
			}
		],
		carePackages: ['Pilot Program · Dedicated rooms'],
		careMedia: {
			image: 'products/care-dashboard-en.webp',
			caption: 'Pilot interface · Care station with room names and live status',
			alt: 'Tablet at a care station desk displaying the Lareon Sense multi-room dashboard with 9 rooms, resident names, and live status'
		},
		careCta: 'Request a demo'
	},
	who: {
		title: 'Who we are',
		headline: 'An invisible presence, born from a deeply personal concern.',
		missionTitle: 'Our mission',
		missionLead:
			'To keep seniors safe and well-cared for with intelligent, non-intrusive radar monitoring.',
		missionPillars: [
			{
				title: 'For families',
				text: 'We provide the peace of mind that allows seniors to age gracefully and independently in the comfort of their own homes.'
			},
			{
				title: 'For care facilities',
				text: 'We support care teams with reliable, real-time alerts, empowering them to respond even faster and seamlessly maintain the highest standard of dignified care.'
			}
		],
		paragraphs: [
			'We started Lareon Sense from a need we experience every day ourselves: wanting to know our parents are safe while letting them age gracefully and independently in the comfort of their own home. At the same time, we know how vital and demanding care work is in senior homes, so we are building a discreet ally for care teams that makes their work easier and supports a higher standard of care.'
		],
		stats: [
			{ value: '25+ years', label: 'combined AI & engineering experience' },
			{ value: '100% local', label: 'designed and built in Sibiu' }
		],
		valuesTitle: 'Our core values',
		values: [
			{
				title: 'Excellence',
				text: 'We do things right and with intention, never compromising on quality standards.',
				tone: 'teal'
			},
			{
				title: 'Responsibility',
				text: 'Honest accountability to our families, our communities, and the seniors we serve.',
				tone: 'moss'
			},
			{
				title: 'Security & Safety',
				text: 'Real trust built on local data privacy and a relationship that feels safe.',
				tone: 'teal'
			},
			{
				title: 'Curiosity',
				text: 'Curiosity drives creativity: we keep learning so we can keep building better care.',
				tone: 'ochre'
			},
			{
				title: 'Determination',
				text: 'Seeing hard work through to completion, because meaningful care is never built halfway.',
				tone: 'moss'
			},
			{
				title: 'Kindness',
				text: 'Bringing genuine warmth and dignity to every interaction, making the world a little kinder.',
				tone: 'ochre'
			}
		],
		foundersLabel: 'The people behind Lareon Sense',
		founders: [
			{
				image: 'team/daniela.webp',
				photoAlt: 'Portrait of Mihaela-Daniela Bielz, Co-Founder and CEO of Lareon Sense',
				name: 'Mihaela-Daniela Bielz',
				role: 'Co-Founder & CEO',
				highlight: '13 years · Machine Learning & Leadership',
				bio: "Built Lareon Sense's AI models from scratch: from fall detection and daily routine tracking to separating two seniors in the same room. With 13 years in machine learning and technical leadership, she leads product direction and field pilot partnerships."
			},
			{
				image: 'team/razvan.webp',
				photoAlt: 'Portrait of Răzvan Bielz, Co-Founder and CTO of Lareon Sense',
				name: 'Răzvan Bielz',
				role: 'Co-Founder & CTO',
				highlight: '12 years · Hardware, Software & Edge AI',
				bio: 'Designed and built the first hardware version and local Edge infrastructure (Home Hub) so all data stays safely processed inside the home. With 12 years in software engineering and AI architecture, he turns complex sensing into a simple, dependable daily system.'
			}
		],
		madeIn: 'BLZ LABS SRL · Sibiu, Romania',
		contactTitle: 'Talk directly with us',
		contactIntro:
			'Have questions about how Lareon Sense would work at your parents’ home or in the care home you run? When you write to us, you speak directly with one of us, with no call centre and no obligation.',
		draftNote: 'DRAFT SITE: THIS FORM DOES NOT SEND YET.',
		phoneLabel: 'Phone',
		phoneValue: '+40 ··· ··· ···',
		phoneNote: 'PLACEHOLDER',
		emailLabel: 'Email',
		emailValue: 'contact@lareonsense.com',
		hoursLabel: 'Hours',
		hoursValue: 'Monday to Friday, 09:00 - 18:00',
		form: {
			name: 'Name',
			namePlaceholder: 'Your name',
			contact: 'Email or phone',
			contactPlaceholder: 'How do you prefer we reach you?',
			audience: 'How can we help?',
			audiencePlaceholder: 'Choose an option',
			audienceOptions: ['For my parents at home', 'For a senior care home', 'Another question'],
			message: 'Your message',
			messagePlaceholder: 'Tell us briefly about your situation or number of rooms',
			submit: 'Send message',
			errorSummary: 'The message was not sent. Check the marked fields.',
			errors: {
				name: 'Enter your name.',
				contact: 'Enter an email address or a phone number.',
				audience: 'Choose an option.'
			},
			confirmationTitle: 'Thank you. Your message is noted.',
			confirmationText:
				'This form does not send anything yet: this is a first version of the site. Write to us directly at contact@lareonsense.com.',
			again: 'Write another message'
		}
	},
	faq: {
		title: 'Frequently asked questions (FAQ)',
		items: [
			{
				q: 'What exactly does the sensor detect?',
				a: 'Lareon Sense uses discreet radar waves (mmWave) to detect falls and track movement patterns: activity states (Active, Resting, Stationary, Away), sleep rhythm, walking speed, night visits, and other deviations from normal routine. It never records images or captures audio.'
			},
			{
				q: 'Where is it mounted and how is it installed?',
				a: 'The sensor mounts discreetly high on a wall and communicates with the Home Hub inside the residence. Everything plugs into a standard power outlet and connects to the internet, with no cables run through walls and no home modifications.'
			},
			{
				q: 'What if two people live in the same room, or visitors or pets are present?',
				a: 'The system is purpose-built to separate two people (parents or roommates in a care home), tracking each routine independently while automatically excluding visitors, carers, or domestic pets.'
			},
			{
				q: 'Does the senior need to wear a bracelet or use a phone?',
				a: 'No. That is the core advantage of ambient sensing: the senior never has to wear anything, charge batteries, or know how to use an app. Multiple family members can connect their own phones under the same family subscription.'
			},
			{
				q: 'Where is the data stored and how secure is the system?',
				a: 'Data is recorded and processed locally on the Home Hub inside the home and never leaves the house. Only aggregated information (safety alerts and routine trends) is sent to the app. There are no photos, video, or audio recordings, and the entire system complies with European privacy standards (GDPR).'
			}
		]
	},
	footer: {
		tagline:
			'Lareon Sense: an invisible presence that watches over them, with intelligent radar monitoring, camera-free and locally processed.',
		companyLine: 'BLZ LABS SRL · Sibiu, Romania',
		navTitle: 'Navigation',
		legalTitle: 'Legal',
		legalItems: [
			{ label: 'Privacy policy', planned: 'PLANNED' },
			{ label: 'Terms and conditions', planned: 'PLANNED' },
			{ label: 'Cookie policy', planned: 'PLANNED' }
		],
		langTitle: 'Language',
		disclaimer:
			'Lareon Sense is not a medical device and does not replace medical alert services or emergency calls.',
		copyright: '© 2026 Lareon Sense. All rights reserved.'
	}
};
