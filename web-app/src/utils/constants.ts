import type { FlashcardItem, InstructorInfo } from '../types'

export const INSTRUCTORS: InstructorInfo[] = [
  {
    id: 'amit',
    label: 'Amit Sharma (8 yrs exp)',
    name: 'Amit Sharma',
    experience: '8 Years',
    rating: '4.9',
    reviews: 124,
    languages: 'English, Hindi',
  },
  {
    id: 'karthik',
    label: 'Karthik Raja (6 yrs exp)',
    name: 'Karthik Raja',
    experience: '6 Years',
    rating: '4.8',
    reviews: 98,
    languages: 'Tamil, English',
  },
  {
    id: 'senthil',
    label: 'Senthil Kumar (10 yrs exp)',
    name: 'Senthil Kumar',
    experience: '10 Years',
    rating: '4.9',
    reviews: 210,
    languages: 'Tamil, English, Malayalam',
  },
  {
    id: 'anjali',
    label: 'Anjali Devi (5 yrs exp)',
    name: 'Anjali Devi',
    experience: '5 Years',
    rating: '4.7',
    reviews: 75,
    languages: 'Tamil, English',
  },
]

export const VEHICLE_TYPES = ['Sedan', 'SUV', 'Hatchback'] as const

export const TIME_SLOTS = [
  '9:00 AM',
  '10:00 AM',
  '11:00 AM',
  '1:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
  '5:00 PM',
] as const

export const FLASHCARDS: FlashcardItem[] = [
  {
    id: 'stop',
    category: 'REGULATORY SIGN',
    title: 'Stop Sign',
    description:
      'The octagonal red Stop sign requires drivers to come to a complete stop before the stop line, zebra crossing, or intersection. Yield right-of-way to all pedestrians and crossing traffic.',
    action:
      'Slow down smoothly, bring the vehicle to a full halt behind the line, scan left-right-left, and proceed only when 100% safe.',
    iconKey: 'stop',
  },
  {
    id: 'speed-limit',
    category: 'REGULATORY SIGN',
    title: 'Speed Limit 50 km/h',
    description:
      'A white circle with a bold red border and number 50. Indicates the absolute maximum legal speed permitted on this stretch of road under ideal conditions.',
    action:
      'Adjust your accelerator. Never exceed 50 km/h. Slow down further if it is raining, foggy, or in highly populated areas.',
    iconKey: 'speed_limit',
  },
  {
    id: 'give-way',
    category: 'REGULATORY SIGN',
    title: 'Give Way / Yield',
    description:
      'An inverted triangle with a red border and white center. Directs drivers to yield the right-of-way to all crossing or oncoming vehicles on the main road.',
    action:
      'Slow down significantly or stop if necessary. Let other vehicles pass first before merging or crossing safely.',
    iconKey: 'give_way',
  },
  {
    id: 'no-entry',
    category: 'REGULATORY SIGN',
    title: 'No Entry',
    description:
      'A red circle with a thick horizontal white bar in the middle. Indicates that entry is strictly prohibited for all motor vehicles into this street or lane.',
    action:
      'Do not drive past this sign. Look for alternative routes and proceed to detour around the restricted street.',
    iconKey: 'no_entry',
  },
  {
    id: 'right-curve',
    category: 'WARNING SIGN',
    title: 'Right Hand Curve Ahead',
    description:
      'An equilateral triangle with a red border depicting a curved arrow pointing to the right. Warns of a sharp curve to the right ahead.',
    action:
      'Reduce your speed before entering the curve. Keep to the left of the lane and do not attempt to overtake any vehicles until back on a straight road.',
    iconKey: 'right_curve',
  },
  {
    id: 'pedestrian',
    category: 'WARNING SIGN',
    title: 'Pedestrian Crossing',
    description:
      'A triangular sign illustrating a pedestrian walking on a zebra crossing. Warns that a designated foot-crossing is immediately ahead.',
    action:
      'Be highly alert. Look out for pedestrians on the sidewalk. Slow down and prepare to come to a stop if someone steps onto the zebra crossing.',
    iconKey: 'pedestrian',
  },
  {
    id: 'school',
    category: 'WARNING SIGN',
    title: 'School Ahead',
    description:
      'A triangular warning sign showing two school children running. Indicates that a school is nearby and children are likely to cross.',
    action:
      'Slow down to school-zone speeds. Be ready for children to run into the street suddenly. Do not sound the horn unnecessarily near school zones.',
    iconKey: 'school',
  },
  {
    id: 'hand-right',
    category: 'HAND SIGNAL',
    title: 'Right Turn Signal',
    description:
      'The driver extends their right arm straight out of the window horizontally, palm facing forward. Signals a definite intent to turn right.',
    action:
      'Check mirrors, extend arm out fully, activate right indicator, check blind spots, and make a safe right turn.',
    iconKey: 'hand_right',
  },
  {
    id: 'hand-left',
    category: 'HAND SIGNAL',
    title: 'Left Turn Signal',
    description:
      'The driver extends their arm out the window and bends it upwards at a 90-degree angle, or sweeps their arm in a circular motion pointing left. Signals intent to turn left.',
    action:
      'Check mirrors, extend and bend/sweep arm to signal left, activate left indicator, and turn when clear.',
    iconKey: 'hand_left',
  },
  {
    id: 'hand-stop',
    category: 'HAND SIGNAL',
    title: 'Stop / Slow Down Signal',
    description:
      'The driver extends their arm out of the window horizontally, and slowly waves it up and down. Signals an intent to stop or slow down current speed.',
    action:
      'Check rearview mirror to ensure trailing vehicles have noticed, wave arm up and down, and press brake pedal smoothly to decelerate.',
    iconKey: 'hand_stop',
  },
]
