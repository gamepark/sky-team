import { SkyTeamBot } from '@gamepark/sky-team/bot/SkyTeamBot'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { SkyTeamOptionsSpecV2 } from '@gamepark/sky-team/SkyTeamOptions'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { SkyTeamSetup } from '@gamepark/sky-team/SkyTeamSetup'
import { addStylesheetUrl, GameProvider } from '@gamepark/react-game'
import { MaterialGame } from '@gamepark/rules-api'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { gameAnimations } from './animations/GameAnimations'
import { App } from './App'
import { rulesHelp } from './help/rulesHelp'
import { Locators } from './locators/Locators'
import { SkyTeamLogs } from './logs/SkyTeamLogs'
import { Material } from './material/Material'
import { portraitLocators } from './portrait/portraitLocators'
import { tableViews } from './portrait/TableView'
import { SkyTeamScoring } from './scoring/SkyTeamScoring'
import { theme } from './theme'
import { fontsUrl } from './theme/colors'

addStylesheetUrl(fontsUrl)

/** Kept during the game: a bot only proposes its abilities once */
const bots = { [PlayerRole.Pilot]: new SkyTeamBot(PlayerRole.Pilot), [PlayerRole.Copilot]: new SkyTeamBot(PlayerRole.Copilot) }

/** In a local game watched as a spectator, the bots play both seats */
const isAloneWithBots = new URLSearchParams(window.location.search).get('player') === 'spectator'

const runBot = async (game: MaterialGame<PlayerRole>, player: PlayerRole) => bots[player].run(game, isAloneWithBots)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GameProvider
      game="sky-team"
      Rules={SkyTeamRules}
      optionsSpec={SkyTeamOptionsSpecV2}
      GameSetup={SkyTeamSetup}
      material={Material}
      locators={Locators}
      portrait={{ locators: portraitLocators }}
      views={tableViews}
      animations={gameAnimations}
      scoring={new SkyTeamScoring()}
      logs={new SkyTeamLogs()}
      rulesHelp={rulesHelp}
      ai={runBot}
      theme={theme}
    >
      <App />
    </GameProvider>
  </StrictMode>
)
