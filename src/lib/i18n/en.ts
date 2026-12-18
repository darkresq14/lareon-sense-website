import type { Dictionary } from './types';

export const en: Dictionary = {
	meta: {
		title: 'Lareon Sense · Intelligent ambient care for seniors',
		description:
			'Using discreet radar waves, Lareon Sense follows daily routine and wellbeing, detects falls, and tells two seniors apart in the same room, camera-free and processed locally.',
		ogImageAlt:
			'Lareon Sense: Intelligent ambient care for seniors. Discreet camera-free radar sensing with no wearables and local Hub processing, illustrated with two parents at home.',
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
		title: 'Intelligent ambient care for seniors living alone or together.',
		sub: 'Lareon Sense detects falls immediately and follows daily routine and wellbeing via discreet, camera-free radar, even for two seniors sharing the same room.',
		primary: 'For homes',
		secondary: 'For care homes',
		tags: [
			'No wearables or buttons',
			'Private data · Local Hub processing',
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
			'Safety that lets your parents age gracefully and independently in the comfort of their own home. The sensor senses discreetly, notices falls and routine shifts, without cameras, bracelets, or changing how they live.',
		homeLink: 'See how it works at home →',
		homePhoto: 'PHOTO · LIVING ROOM, SENSOR ON WALL',
		careTitle: 'In a care home',
		careText:
			'A discreet ally for the care team, day and night. Real-time insights including for double rooms, instant fall alerts, and early frailty signals, supporting faster response and a higher standard of care.',
		careLink: 'See the care-home solution →',
		carePhoto: 'PHOTO · CARE HOME DOUBLE ROOM, TWO RESIDENTS, SENSOR ON WALL',
		scene3d: {
			homeAria:
				'Animated 3D cutaway: home floorplan with one senior who falls in the living room, radar sensor detecting the fall, local Lareon Hub verifying it privately, and an instant alert sent to your phone',
			careAria:
				'Animated 3D cutaway: senior care wing with single and double rooms, camera-free radar sensors, and an on-site Local Hub at the care station',
			badgeLocal: 'LOCAL HUB PROCESSING',
			homeFooterBadge: '100% LOCAL HUB · 0 CAMERAS',
			careFooterBadge: '100% LOCAL HUB · 0 CAMERAS',
			homeHub: 'LAREON HUB · LOCAL',
			homeHubSub: 'Data stays in the home',
			homeBath: 'BATH · 0 CAMERAS',
			homeDad: 'DAD · ACTIVE',
			homeMum: 'MUM · RESTING',
			homeAlert: 'FALL ALERT',
			homePhoneLabel: 'YOUR PHONE',
			homePhoneCalmTitle: 'All quiet · Living room',
			homePhoneCalmSub: 'Processed on Home Hub',
			homePhoneAlertTitle: 'Fall detected · Living room',
			homePhoneAlertSub: 'Alert sent from Home Hub',
			homePhoneTime: 'now',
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
		title: 'What Happens During a Fall',
		intro:
			'From the moment of the incident to help arriving, with no buttons to press and no time lost.',
		steps: [
			{
				title: 'The fall is detected instantly',
				text: 'The radar sensor immediately recognizes a loss of balance and impact, even in complete darkness, in the bathroom, or when the person cannot call out for help.'
			},
			{
				title: 'Automatic verification, distinguishing everyday movements',
				text: 'Within seconds, the system confirms it is a real fall rather than bending down, sitting abruptly, or dropping an object.'
			},
			{
				title: 'Family or care staff are alerted right away',
				text: "An instant notification reaches designated family members' phones or the care team's phones and smartwatches, clearly identifying the room and resident involved."
			},
			{
				title: 'Timely intervention',
				text: 'Help arrives in minutes instead of hours, significantly reducing the complications that happen when a senior remains on the floor unaided.'
			}
		],
		closingTitle: 'Every minute matters.',
		closingText:
			'A fall that goes unnoticed can turn a minor incident into a lengthy hospital stay. With Lareon Sense, safety never depends on a panic button left on the nightstand.',
		nonMedicalNote: 'NON-MEDICAL SYSTEM · DOES NOT CALL 112; ALERTS DESIGNATED CONTACTS'
	},
	wellness: {
		title: 'Beyond Emergencies: Anticipating Fall Risk Early',
		intro:
			"Most falls don't happen out of nowhere: daily routines show subtle warning signs days or weeks in advance.",
		steps: [
			{
				title: 'Learns their natural routine (individually for each senior)',
				text: "Over the first few weeks, the system builds each person's everyday baseline: the activity states, sleep rhythm, walking speed, nighttime visits, and other deviations from routine, automatically filtering out guests, caregivers, and pets."
			},
			{
				title: 'Spots subtle changes over time',
				text: 'Slower steps, more sedentary time, fragmented sleep, or a gradual decline in motor indicators are easy to miss during a quick phone call or a weekend visit.'
			},
			{
				title: 'Calculates a non-medical frailty index',
				text: 'Changes in these patterns are translated into a clear, easy-to-follow indicator that reflects routine stability and flags periods of increased vulnerability early on.'
			},
			{
				title: 'Early notice, preventive action',
				text: "Families and care teams receive a clear summary before an incident happens, giving you time for a check-in call, a preventive doctor's visit, or an adjustment in daily support."
			}
		],
		mockup: {
			eyebrow: 'A/B SEPARATION · 2 RESIDENTS · 14 DAYS',
			tabs: {
				overview: 'Overview',
				signals: 'Gait & Night',
				routine: '24h Routine'
			},
			openChartHint: 'Open chart →',
			openRoutineHint: 'Open 24h →',
			routineNote: "Average 24h split compared against the resident's usual baseline.",
			profiles: [
				{
					id: 'a',
					tabLabel: 'Resident A (Mircea)',
					title: 'Resident A (Mircea) · Daily routine',
					tone: 'moss',
					score: 88,
					scoreLabel: 'Stability',
					statusLabel: 'Stable routine',
					deltaLabel: '+2 pts vs. baseline',
					summary: "Mircea's daily rhythm is steady, with consistent walking and restful sleep.",
					gait: {
						title: 'Walking speed',
						value: '0.58',
						unit: 'm/s',
						delta: '+2%',
						deltaTone: 'moss',
						baselineLabel: 'Avg 0.57',
						caption: 'Steady steps compared with usual baseline.',
						points: [0.56, 0.57, 0.57, 0.56, 0.58, 0.57, 0.58, 0.58],
						baselineValue: 0.57,
						xLabels: ['D1', 'D7', 'Today']
					},
					night: {
						title: 'Night visits',
						value: '1',
						unit: '/ night',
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
					activitySummaryLabel: 'Sedentary (24h)',
					activitySummaryValue: '50%',
					activitySummaryDelta: 'On track',
					activityStates: [
						{ label: 'Active', pct: 41, hours: '9.8h', kind: 'active' },
						{ label: 'Sedentary', pct: 50, hours: '12.0h', kind: 'sedentary' },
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
						value: '0.38',
						unit: 'm/s',
						delta: '-16%',
						deltaTone: 'terracotta',
						baselineLabel: 'Avg 0.45',
						caption: 'Slower walking pace than 0.45 m/s baseline.',
						points: [0.46, 0.45, 0.44, 0.43, 0.42, 0.41, 0.39, 0.38],
						baselineValue: 0.45,
						xLabels: ['D1', 'D7', 'Today']
					},
					night: {
						title: 'Night visits',
						value: '4',
						unit: '/ night',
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
					activityDelta: 'Sedentary +14%',
					activitySummaryLabel: 'Sedentary (24h)',
					activitySummaryValue: '70%',
					activitySummaryDelta: '+14%',
					activityStates: [
						{ label: 'Active', pct: 24, hours: '5.8h', kind: 'active' },
						{ label: 'Sedentary', pct: 70, hours: '16.8h', kind: 'sedentary' },
						{ label: 'Away', pct: 6, hours: '1.4h', kind: 'away' }
					],
					recommendationLabel: 'Recommendation',
					recommendationText:
						'Increased risk of fatigue and instability: worth a preventive check-in.'
				}
			],
			footerNote: 'NON-MEDICAL INDEX · PROCESSED LOCALLY ON HUB'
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
				text: 'Whether parents live together or share a double room in a care home, Lareon Sense follows each routine separately and ignores visitors, carers, or pets.',
				proof: '2-RESIDENT RE-ID · A/B SEPARATION'
			},
			{
				title: 'No bracelets, no charging, nothing to forget',
				text: 'Seniors never have to wear anything on their wrist, charge batteries, or press panic buttons. The system works silently, around the clock, in the background.',
				proof: '0 DEVICES ON THE BODY'
			},
			{
				title: 'Data stays inside the home, on the Hub',
				text: 'All raw data is recorded and processed locally on the Lareon Hub in the residence and never leaves the house. Only aggregated safety alerts and routine trends reach your phone.',
				proof: 'LOCAL PROCESSING · LAREON HUB'
			}
		]
	},
	abroad: {
		title: 'Far From Home?',
		subtitle: "How do you know your loved ones are okay when you can't be there?",
		text: 'Care knows no time zones. When you live thousands of kilometers away, an unanswered phone call can derail your entire day. Lareon Sense gives you the quiet reassurance that your parents are doing well, with complete respect for their independence and privacy.',
		cards: [
			{
				title: "They don't pick up when you call",
				text: 'Glance at the app and see right away that everything is normal and the day is unfolding at their usual pace: the phone was probably just left in another room or on silent.',
				tone: 'moss'
			},
			{
				title: 'Something unexpected happens',
				text: 'You receive an instant alert so you can immediately reach out to a neighbor, a nearby relative, or emergency services.',
				tone: 'terracotta'
			},
			{
				title: 'A tougher week, noticed early',
				text: "Spot restless nights or shifts in their daily rhythm before they escalate, so you know exactly when it's time for a longer call or a visit.",
				tone: 'ochre'
			}
		]
	},
	routes: {
		homeTitle: 'For Home Care',
		homeSubtitle: 'Ideal for parents living on their own or as a couple.',
		homeItems: [
			{
				label: 'One family subscription, multiple connected phones',
				text: 'Children, siblings, or close relatives can all receive alerts and check in on wellbeing directly from their own phones.'
			},
			{
				label: 'Discreet setup, no renovations',
				text: 'Sensors and the Lareon Hub install quickly in key rooms (bedroom, living room, bathroom).'
			},
			{
				label: 'Instant alerts and routine summaries',
				text: 'Immediate fall notifications paired with clear wellbeing trends.'
			},
			{
				label: 'Zero effort for your parents',
				text: 'Nothing to wear, configure, or press.'
			},
			{
				label: 'Dedicated setup support',
				text: 'We guide you step by step, even if you live abroad.'
			}
		],
		homePackages: ['Standard · 3 sensors, 1 Hub', 'Smaller packages', 'Extra sensors anytime'],
		homePackagesNote: 'Fits apartments and houses, expandable anytime.',
		homeMedia: [
			{
				image: 'products/family-app-en.webp',
				caption: 'Family app: both parents at a glance (pilot).',
				alt: 'Smartphone on a wooden table displaying the Lareon Sense family app showing Mum and Dad are fine'
			},
			{
				image: 'products/home-living-calm.webp',
				caption: 'Discreet corner mount, zero cameras.',
				alt: 'Sunlit peaceful living room with a comfortable armchair and a discreet radar sensor mounted high in the room corner'
			}
		],
		homeCta: 'Request a call',
		careTitle: 'For Care Facilities',
		careSubtitle:
			'A quiet ally for dedicated care teams looking to respond even faster and maintain the highest standard of dignified care.',
		careItems: [
			{
				label: 'Instant alerts on phone or smartwatch',
				text: 'On-duty staff receive essential notifications immediately on their phone or smartwatch, wherever they are on the floor.'
			},
			{
				label: 'Built for single and double rooms',
				text: 'Automatically distinguishes between two residents sharing a room, eliminating mixed-up alerts.'
			},
			{
				label: 'Everyday support for care teams',
				text: 'Staff can see ahead of time which residents show signs of vulnerability or need extra attention overnight, helping reduce risks and ease shift pressure.'
			},
			{
				label: 'Zero cameras, smooth rollout',
				text: 'Full respect for resident dignity and the option to start quickly with a dedicated pilot across a few rooms.'
			}
		],
		carePackages: ['Pilot program · Dedicated rooms'],
		careMedia: {
			image: 'products/care-dashboard-en.webp',
			caption: 'Care facility dashboard: all rooms and residents in real time (pilot).',
			alt: 'Tablet at a care station desk displaying the Lareon Sense multi-room dashboard with 9 rooms, resident names, and live status'
		},
		careCta: 'Become a pilot partner'
	},
	who: {
		title: 'Who we are',
		headline: 'An invisible presence, born from a deeply personal care.',
		missionTitle: 'Our mission',
		missionLead:
			'Our mission is to keep seniors safe and well-cared for with intelligent, non-intrusive radar monitoring.',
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
			"We started Lareon Sense out of a need we feel ourselves every single day: we want to know our parents are safe, while giving them the freedom to age gracefully and independently in the comfort of their own home. At the same time, we know how vital, and demanding, senior care is in residential facilities. That's why we're building a reliable ally for care teams, designed to make their work lighter and support them in upholding the highest standard of dignified care."
		],
		quoteSignature: 'Daniela & Răzvan Bielz · Co-Founders, Lareon Sense',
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
				title: 'Compassion',
				text: 'We bring genuine warmth, kindness, and dignity to every decision, making care feel truly human.',
				tone: 'ochre'
			}
		],
		foundersLabel: 'The people behind Lareon Sense',
		founders: [
			{
				image: 'team/daniela.webp',
				photoAlt: 'Portrait of Daniela Bielz, Co-Founder and CEO of Lareon Sense',
				name: 'Daniela Bielz',
				role: 'Co-Founder & CEO',
				highlight: '13 years · Machine Learning & Leadership',
				bio: "Built Lareon Sense's AI models from scratch: from fall detection and daily routine analysis to separating two seniors in the same room. With 13 years in machine learning and technical leadership, she leads product direction and field pilot partnerships."
			},
			{
				image: 'team/razvan.webp',
				photoAlt: 'Portrait of Răzvan Bielz, Co-Founder and CTO of Lareon Sense',
				name: 'Răzvan Bielz',
				role: 'Co-Founder & CTO',
				highlight: '12 years · Hardware, Software & Edge AI',
				bio: 'Designed and built the first hardware version and local Edge infrastructure (Lareon Hub) so all data stays safely processed inside the home. With 12 years in software engineering and AI architecture, he turns complex sensing into a simple, dependable daily system.'
			}
		],
		madeIn: 'Sibiu, Romania',
		contactTitle: 'Talk directly with us',
		contactIntro:
			'Have questions about how Lareon Sense would work at your parents’ home or in the care home you run? When you write to us, you speak directly with one of us, with no call centre and no obligation.',
		phoneLabel: 'Phone',
		phoneValue: '+40 771 405 377',
		whatsappLabel: 'WhatsApp',
		whatsappHref: 'https://wa.me/40771405377',
		whatsappAction: 'Message us on WhatsApp',
		emailLabel: 'Email',
		emailValue: 'contact@lareonsense.com',
		form: {
			name: 'Name',
			namePlaceholder: 'Your name',
			contact: 'Email or phone',
			contactPlaceholder: 'How do you prefer we reach you?',
			audience: 'How can we help?',
			audiencePlaceholder: 'Choose an option',
			audienceOptions: [
				'For my parents at home',
				'For a senior care home (pilot program)',
				'Another question'
			],
			websiteLabel: 'Website',
			message: 'Your message',
			messagePlaceholder: 'Tell us briefly about your situation or number of rooms',
			submit: 'Send message',
			sending: 'Sending…',
			privacyNoticeLead: 'By submitting this form, you confirm you have read our ',
			privacyLinkLabel: 'Privacy Policy',
			errorSummary: 'The message was not sent. Check the marked fields.',
			errors: {
				name: 'Enter your name.',
				contact: 'Enter an email address or a phone number.',
				audience: 'Choose an option.'
			},
			confirmationTitle: 'Thank you. Your message has been received.',
			confirmationText: 'We have received your message and will read it.',
			failedTitle: 'Your message was not sent',
			failedText:
				'Something went wrong and your message may not have reached us. Please try again, or write to us directly at contact@lareonsense.com.',
			retry: 'Try again',
			again: 'Write another message'
		}
	},
	faq: {
		title: 'Frequently asked questions',
		items: [
			{
				q: 'What exactly does the sensor detect?',
				a: 'Lareon Sense uses discreet radar waves (mmWave) to detect falls and follow movement patterns: activity states (Active, Sedentary, Away), sleep rhythm, walking speed, night visits, and other deviations from normal routine. It never records images or captures audio.'
			},
			{
				q: 'Where is it mounted and how is it installed?',
				a: 'The sensor mounts discreetly high on a wall and communicates with the Hub inside the residence. Everything plugs into a standard power outlet and connects to the internet, with no cables run through walls and no home modifications.'
			},
			{
				q: 'What if two people live in the same room, or visitors or pets are present?',
				a: 'The system is purpose-built to separate two people (parents or roommates in a care home), following each routine independently while automatically excluding visitors, carers, or domestic pets.'
			},
			{
				q: 'Does the senior need to wear a bracelet or use a phone?',
				a: 'No. That is the core advantage of ambient sensing: the senior never has to wear anything, charge batteries, or know how to use an app. Multiple family members can connect their own phones under the same family subscription.'
			},
			{
				q: 'Where is the data stored and how secure is the system?',
				a: 'Raw sensor data is recorded and processed locally on the Hub inside the home and never leaves the house. Only aggregated information (safety alerts and routine trends) is sent to the app. There are no photos, video, or audio recordings, and the system is built with local privacy-by-design. Full details are available in our Privacy Policy.'
			}
		]
	},
	footer: {
		tagline:
			'Lareon Sense: a quiet presence at home, with camera-free radar sensing and local processing.',
		companyLine: 'BLZ LABS S.R.L. · Sibiu, Romania',
		navTitle: 'Navigation',
		legalTitle: 'Legal',
		legalItems: [
			{ doc: 'privacy', label: 'Privacy policy' },
			{ doc: 'terms', label: 'Terms and conditions' },
			{ doc: 'cookies', label: 'Cookie policy' }
		],
		langTitle: 'Language',
		disclaimer:
			'Lareon Sense is not a medical device and does not replace medical alert services or emergency calls.',
		copyright: '© 2026 BLZ LABS S.R.L. · Lareon Sense. All rights reserved.'
	},
	notFound: {
		metaTitle: 'Page not found · Lareon Sense',
		eyebrow: '404 · Page not found',
		title: 'This page is not here.',
		description:
			'The link may have moved or the address may have a typo. You can return to the Lareon Sense home page or write to us directly.',
		homeCta: 'Back to Lareon Sense',
		contactCta: 'Talk to us',
		errorMetaTitle: 'Something went wrong · Lareon Sense',
		errorEyebrow: 'Unexpected error',
		errorTitle: 'Something went wrong.',
		errorDescription:
			'This page could not be loaded right now. You can return to the Lareon Sense home page or write to us directly.'
	}
};
