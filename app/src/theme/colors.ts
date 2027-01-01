/** The colors and typefaces of the printed rulebook */
export const night = '#1a1d4e'
export const indigo = '#2b3594'
export const blue = '#2f55a4'
export const ink = '#1f4478'
export const glow = '#7fdcff'
export const orange = '#f9a91a'
export const orangeDeep = '#e08a00'
export const red = '#d2232a'
export const green = '#8cc63f'
export const greenDeep = '#417a0e'
export const paper = '#ffffff'
export const paperBlue = '#eaf1fa'

/** What is drawn for the screen: lights, keys, medallions, states */
export const white = '#ffffff'
export const black = '#000000'
export const lit = '#ffd400'
export const litSoft = '#ffe27a'
export const litText = '#ffe98a'
export const screen = '#080b1c'
export const panelBack = '#10142f'
export const steel = '#9fb2bd'
export const alarmText = '#ff8a8a'
export const missingText = '#ffb0aa'
export const alarm = '#ff2b2b'
export const ledLight = '#ff6b62'
export const ledOff = '#1c1d1f'
export const difficultyBlack = '#111111'
export const abilityInk = '#2f3f92'
export const medallion = '#16204f'
export const medallionHover = '#26368a'
export const medallionActive = '#0d1436'
export const medallionEdge = '#0a0e2c'
export const runwayGlow = '#fffbe0'
export const pilotLight = '#5cc8ff'
export const copilotLight = '#ffae2b'
export const pilotBorder = '#2f6fc4'
export const copilotBorder = '#f18a21'
export const pilotBadge = '#2b4fa3'
export const copilotBadge = '#c65300'
export const disabledKey = '#4a5058'
export const disabledText = '#c3cad2'
export const redHover = '#b3141b'
export const redActive = '#951319'
export const paperActive = '#d5e3f5'
export const metal = '#a5b9ba'
export const blueKey = '#171c58'
export const orangeKey = '#7a3208'
export const rim = '#26282b'
export const metalRim = '#46585a'
export const blackMetal = '#17181a'
export const dialLight = '#1b2360'
export const dialDark = '#0a0d26'

const translucent = (rgb: string) => (alpha: number) => `rgba(${rgb}, ${alpha})`

/** The same ones, see-through: shadows, reflections and halos */
export const deepShade = translucent('5, 8, 30')
export const shadow = translucent('0, 0, 0')
export const shine = translucent('255, 255, 255')
export const litGlow = translucent('255, 212, 0')
export const glowHalo = translucent('127, 220, 255')
export const nightShade = translucent('26, 29, 78')
export const tableShade = translucent('20, 24, 66')
export const runwayGlowHalo = translucent('255, 205, 100')
export const alarmGlow = translucent('255, 43, 43')
export const redShade = translucent('210, 35, 42')
export const inkShade = translucent('31, 68, 120')
export const blueKeyShade = translucent('15, 20, 80')
export const blueKeyShade2 = translucent('25, 34, 120')
export const orangeKeyShade = translucent('90, 32, 0')
export const orangeKeyShade2 = translucent('110, 40, 0')

/** Archivo has no Cyrillic: Roboto Condensed, as narrow, takes over in Russian */
export const condensed = "'Archivo Narrow', 'Roboto Condensed', sans-serif"
export const numerals = "'Archivo Black', 'Archivo Narrow', 'Roboto Condensed', sans-serif"

export const fontsUrl = 'https://fonts.googleapis.com/css2?family=Archivo+Black&family=Archivo+Narrow:ital,wght@0,400..700;1,400..700&family=Roboto+Condensed:wght@400..700&display=swap'
