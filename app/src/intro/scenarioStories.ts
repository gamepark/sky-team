import { Scenario } from '@gamepark/sky-team/material/Scenario'

/** The promotional flights to the same airport are on the same postcard */
const samePostcard: Partial<Record<Scenario, Scenario>> = {
  [Scenario.PromoCdgRed]: Scenario.PromoCdgYellow,
  [Scenario.PromoBlqRed]: Scenario.PromoBlqGreen,
  [Scenario.PromoBudRed]: Scenario.PromoBudYellow,
  [Scenario.PromoWawRed]: Scenario.PromoWawYellow,
  [Scenario.PromoLgaBlack]: Scenario.PromoLgaYellow,
  [Scenario.PromoDusBlack]: Scenario.PromoDusYellow,
  [Scenario.PromoNzirBlack]: Scenario.PromoNzirRed,
  [Scenario.PromoKbpBlack]: Scenario.PromoKbpYellow,
  [Scenario.PromoPekBlack]: Scenario.PromoPekYellow,
  [Scenario.PromoMadBlack]: Scenario.PromoMadYellow
}

export const getStoryScenario = (scenario: Scenario) => samePostcard[scenario] ?? scenario

/** The texts printed for each flight, in the rulebook, the extension or the postcards */
export const scenarioStories: Partial<Record<Scenario, string>> = {
  [Scenario.YulGreen]:
    'Your first flight is going well. The sun is rising on the horizon over a magnificent snowy landscape. You fly over the Saint Lawrence River. Now it’s up to you.',
  [Scenario.LhrGreen]:
    'The Thames cuts a black channel through the lights of London as you approach the airport. Heavy traffic complicates the end of your flight. Stay calm and land your plane.',
  [Scenario.HndGreen]:
    'With the iconic Mount Fuji in the distance, you make a wide left turn over Tokyo Bay and line up with the runway… which runs straight into the water!',
  [Scenario.OslGreen]:
    'You begin your descent. Oslo and its fjord are on your left. The sun sparkles on Lake Øyeren to your right. Have a good landing!',
  [Scenario.AtlGreen]:
    'You fly over the Appalachians. Atlanta appears through the clouds. There are many domestic flights and the traffic is heavy. It’s time to train your intern in landing.',
  [Scenario.PrgGreen]:
    'You are making progress. Use your new abilities to land safely in Prague, in the heart of Bohemia, a major center of European culture.',
  [Scenario.LhrYellow]:
    'Thick fog has filled the sky. Many planes are circling above the British capital, waiting their turn. Be alert from the very start of your approach!',
  [Scenario.TguYellow]:
    'You are about to land in the middle of the city, deep in the mountains. It is one of the most difficult approaches in the world. You will have to dive and make a very tight final turn. Welcome to Honduras!',
  [Scenario.GigYellow]:
    'A strong tailwind is pushing you. You are going much too fast as you fly over Copacabana beach. Make a wide turn and control your approach speed.',
  [Scenario.KefYellow]:
    'You are flying over the Atlantic. The land of fire and ice appears on the horizon. Snow covers the tarmac. You will need good brakes to stop. The landing promises to be tricky.',
  [Scenario.PrgYellow]:
    'The sky is clear. The view of the Carpathians in the distance is magnificent. An alarm sounds in the cabin. You are losing kerosene. Do you have enough? Control your speed and you may be lucky.',
  [Scenario.KulYellow]:
    'You were right to fear the storms of Malaysia. Lightning lights up the sky. Keep your plane between the banks of cloud. The landing in Kuala Lumpur promises to be chaotic.',
  [Scenario.AtlYellow]:
    'You are approaching one of the busiest airports in the world... in the middle of Thanksgiving! You have never seen such heavy traffic in your whole career, and a fuel leak has just joined the party. Happy Thanksgiving!',
  [Scenario.GigRed]:
    'A recent cyclone has left difficult conditions behind it. You will have to deal with powerful winds and a narrow flight corridor. You have what it takes to make this landing... But why are your palms so sweaty?',
  [Scenario.HndRed]:
    'Your flight corridor is precise. You are approaching the famous runway 23. You begin your left turn. Be careful in the middle of all this traffic.',
  [Scenario.PbhRed]:
    'The valley is narrow. You are flying over the foothills of the Himalayas. You are asked to land in the middle of the mountains, in Bhutan, more than 2,200 m above sea level. Rise… to the occasion.',
  [Scenario.OslRed]:
    'The runway is frozen, and your kerosene gauge has been going crazy for 30 minutes. One hundred and fifty passengers trust you. Don’t let them down.',
  [Scenario.TguRed]:
    'It is really time to build a new airport in Tegucigalpa. This one gives you cold sweats every time. Come on, one last time: dive to the left between the mountains and do what has to be done.',
  [Scenario.KefBlack]:
    'A tremendous blizzard welcomes you. You can barely see the lights of the tarmac through the millions of snowflakes. Concentrate and land.',
  [Scenario.KulBlack]:
    'Welcome to hell. Reaching the airport will demand constant concentration. Taking your time is not an option. Semoga berjaya.',
  [Scenario.PbhBlack]:
    'This is it, you are there. It is probably the most dangerous airport in the world. Only 8 pilots are qualified to land here. It’s time to add your names to the list… or not.',
  [Scenario.TurbulenceCptGreen]:
    'After a first loop over the Cape of Good Hope and False Bay, you try a second approach. This is the place where oceans come together and the sea winds buffet the mountains. Flight conditions here are tough.',
  [Scenario.TurbulenceSydGreen]:
    'You’ve been in the air for 14 hours. You’ve just completed your wide turn to the right to approach Sydney from the south. The electronics seem to be glitching. You’ll have to keep your cool to take care of the systems as they crash.',
  [Scenario.TurbulencePekGreen]:
    'You’ve passed over the Yellow Sea, and now you see the Yanshan mountains bordering Mongolia in the distance as you head toward the north-east of Beijing. There’s a thick covering of cloud over the Chinese capital, with only a few breaks... You’re going to have to rely on your instruments for this one.',
  [Scenario.TurbulenceKbpYellow]:
    'WHAM! You have ploughed headlong into a high-flying flock of geese!! You maintain control, but they’ve torn off some of the housing and cracked a panel in the cockpit. You should be able to land in the Ukrainian capital without any trouble, but noise and vibration caused by the strikes have made flight-deck communication impossible.',
  [Scenario.TurbulenceTerYellow]:
    'You need to make an emergency landing. Your plane has run out of fuel and your engines are down. Your only hope is a military base on an isolated island in the Azores. You will have to make multiple turns to slow the aircraft and activate a stronger braking system to successfully pull this off.',
  [Scenario.TurbulenceSxmYellow]:
    'You promised your intern an interesting landing, and he won’t be disappointed. This is the famous airport whose landing strip starts at the edge of a beach full of people. You’ll have to handle the turbulence carefully on the way down, you wouldn’t want to ruin someone’s day at the beach!',
  [Scenario.TurbulenceDusYellow]:
    'You’re coming in to Düsseldorf on fumes. You’ve got a fuel leak and there are storms throughout the Rhineland region, meaning your visibility is going to be patchy at best on the way down. Keep focused and you’ll be fine.',
  [Scenario.TurbulenceMadYellow]:
    'You’ve passed over the Portuguese Serra da Estrela mountain range and turn south at Salamanca. You get word that there is heavy traffic over the Spanish capital. You descend slowly, turning north-east over Toledo, and at 5,000 feet you get clearance to land. You’ll have to work quickly!',
  [Scenario.TurbulenceWawYellow]:
    'You tried to deploy your landing gear... to no avail. You’ll have to perform a belly landing, but first you’ll need to circle high above the Polish capital to burn the remainder of your fuel. The last thing you need is a full tank when the sparks start to fly. The F-16s have kept you company for everyone’s safety, but now it’s time to put her down. Carefully, very carefully.',
  [Scenario.TurbulenceSxmRed]:
    'This is white-knuckle time. A heavy storm is lashing the Caribbean, and this landing is always tricky. Bad visibility just before landing, with people on the beach (yes, even in this weather!), is raising your pulse significantly. It’s going to take all your concentration to make this work.',
  [Scenario.TurbulenceSydRed]:
    'You’ll remember this 10-hour flight from Tokyo for a while. Near-constant turbulence as you flew over storm after storm. Sydney will offer you more of the same, it seems. You’ll have to descend through thick cloud and driving rain. Visibility will be low, and it will be a bumpy ride. The electronics have just started to act up as well. Hang on tight!',
  [Scenario.TurbulenceWawRed]:
    'The landing gear is stuck. You’re going to have to perform a belly landing in a gale. Now as you start your descent, an alarm sounds. Looks like the landing gear wasn’t the only issue. A bead of sweat trickles down your brow as you turn to your copilot. Time to land.',
  [Scenario.TurbulenceDusRed]:
    'An alarm goes off. The fuel level of your starboard tank has dropped drastically. On top of this, it’s early July, peak tourist season in the Northern Rhineland region of Germany, and the sky is full of planes. You’ll have some maneuvering to do on your way in... But you need to land. Now.',
  [Scenario.TurbulenceNzirRed]:
    'A strong headwind from the Pole shakes your cargo and the few passengers you have aboard. Welcome to Antarctica. The ice in November is still thick enough to support a landing. This is the first time you’ve seen the famous "Ice Runway" with your own eyes. Landing an airliner in this remote location seems unreal. Wait... are those... penguins on the runway??',
  [Scenario.TurbulencePekRed]:
    'A heavy storm front is moving in quickly over the Beijing Capital International Airport region, carried by some heavy winds. It’s going to be a very bumpy descent, and visibility will be low. Very low. You take a breath and switch on the intercom to inform the passengers, reminding yourself to sound confident.',
  [Scenario.TurbulenceCptBlack]:
    'You’ll be coming in to Cape Town Airport from the north. Table Mountain to the west and the craggy Jonkershoek Mountains to the east mean turbulence is always a possibility. But today, foggy conditions will give you a very, very low ceiling. Your intern has just alerted you to a problem with the electrical systems. Steel yourselves.',
  [Scenario.TurbulenceMadBlack]:
    'Ninety minutes ago the Madrid control tower held you back due to an emergency on the runway. You’ve been slowly circling downward. But there’s an emergency up here, too: You’re running low on fuel. You’ve finally got the go. There’s no time to lose!!',
  [Scenario.TurbulenceTerBlack]:
    'Emergency landing. The good news: You’ve found a tiny island with a useable airstrip. The very bad news: Your engines are down. You’re coming down fast, but some well-timed maneuvering will slow you somewhat. Once you hit the tarmac, you’ll need to brake extra hard to avoid disaster. Your mouth is dry. Time to get to work.',
  [Scenario.TurbulenceKbpBlack]:
    'You’re cruising in towards Kyiv. It would be beautiful if it wasn’t for all the noise. Your instruments show no issues, but something has come loose near the cockpit, making a loud buzzing and whistling noise that’s impossible to speak over. You’ll have some maneuvering to do as well. You’re already looking forward to your hotel room.',
  [Scenario.TurbulenceNzirBlack]:
    'High winds are whipping across the Ross Archipelago, driven snow almost completely hiding McMurdo Station from view. This means a number of course corrections during your descent. Your intern is excited for the opportunity to land on the Antarctic ice runway, but will she keep her nerve? This is no place to crash...',
  [Scenario.PromoBlqGreen]:
    'You leave behind the foothills of the Dolomites and Lake Garda, and plunge towards the Emilia-Romagna region. Bologna appears on the horizon. The skies are clear. Stay in your approach corridor.',
  [Scenario.PromoLgaYellow]:
    'A cold front has the Eastern Seaboard in its icy grip. Weather conditions are less than ideal and the runway is frozen. Brooklyn and Manhattan are glistening pillars of frost. It’s up to you now.',
  [Scenario.PromoCdgYellow]:
    'It’s time to test your skills and land your plane at the Paris-Charles de Gaulle airport... But be careful, the conditions are difficult today. Powerful winds are sweeping the French capital, and air traffic is very dense. A bit of a baptism by fire for the intern who will be joining you on this flight. Are you up to the challenge?',
  [Scenario.PromoDusYellow]:
    'A computer problem paralyses Amsterdam airport and some flights, including yours, have been diverted to Düsseldorf. It’s early October, and the skies are already full. What can be going on...?',
  [Scenario.PromoBudYellow]:
    'You are flying over the immense Lake Balaton, approaching the Hungarian capital from the south-west. The wind is pushing hard behind you. Control your approach and line yourself up with the runway.',
  [Scenario.PromoKbpYellow]:
    'WHAM! You have ploughed headlong into a high-flying flock of geese!! You maintain control, but both wings are slightly damaged and one engine has failed. You should be able to land in the Ukrainian capital without any trouble, but noise and vibration caused by the strikes have made flight-deck communication impossible.',
  [Scenario.PromoPekYellow]:
    'You’ve passed over the Yellow Sea, and now you see the Yanshan mountains bordering Mongolia in the distance as you head toward the south of Beijing. Through heavy air traffic, you see the majestic architecture of this ultramodern airport and its distinctive star-shaped terminal.',
  [Scenario.PromoMadYellow]:
    'You’ve passed over the Portuguese Serra da Estrela mountain range and turn south at Salamanca. You get word that there is heavy traffic over the Spanish capital. You descend slowly, turning north-east over Toledo, and at 5,000 feet, you get clearance to land. You’ll have to work quickly!',
  [Scenario.PromoWawYellow]:
    'You try to deploy your landing gear... to no avail. You’ve been burning fuel for an hour, flanked by two F-16s. Now you’ll have to land on your belly and watch out for sparks.',
  [Scenario.PromoNzirRed]:
    'A strong headwind from the Pole shakes your cargo and the few passengers you have aboard. Welcome to Antarctica. The all-white landscape suggests a landing strip on the ice floe! In this month of November, the ice is still thick enough to support a landing. This is the first time you’ve seen the famous “Ice Runway” with your own eyes. Landing an airliner in this remote location seems unreal.'
}
