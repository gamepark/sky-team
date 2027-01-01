import { ItemContext, LocationContext, Locator, MaterialContext } from '@gamepark/react-game'
import { Coordinates, Location, MaterialItem } from '@gamepark/rules-api'
import { DiceSpace } from '@gamepark/sky-team/material/DiceSpace'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { abilitySlotLocator, swapSpaceLocator } from '../locators/AbilityLocators'
import { Locators } from '../locators/Locators'
import { alarmBoard, alarmPlace, isAlarmSpace } from '../locators/ModuleLayout'
import { alarmGridDescription } from './AlarmGridDescription'
import { getPortraitLayout, Place, PortraitLayout, portraitWidth } from './PortraitLayout'
import { getTableView } from './TableView'

type TableLocator = Locator<PlayerRole, MaterialType, LocationType>
type Context = MaterialContext<PlayerRole, MaterialType, LocationType>
type TableLocation = Location<PlayerRole, LocationType>

const layoutOf = ({ rules, screen, player }: Context) => {
  if (screen?.orientation !== 'portrait') throw new Error('The screen is horizontal')
  return getPortraitLayout(screen, new FlightHelper(rules.game), getTableView(rules as SkyTeamRules), player)
}

const getDiceSpacePlace = (space: DiceSpace, layout: PortraitLayout, { rules }: Context): Place => {
  if (space === DiceSpace.Kerosene) return layout.kerosene
  if (space === DiceSpace.PilotIntern || space === DiceSpace.CopilotIntern) return layout.intern
  return isAlarmSpace(space) ? layout.alarms[alarmPlace(space, new FlightHelper(rules.game))] : layout.panel
}

/** The two lines of the alarms are around the middle of the grid */
const getAlarmGridPlace = ({ alarms }: PortraitLayout): Place => ({
  from: alarmBoard,
  to: { x: alarms[1].to.x, y: (alarms[1].to.y + alarms[4].to.y) / 2 },
  scale: alarms[0].scale
})

/** What each location lies on */
const getPlace = (location: TableLocation, layout: PortraitLayout, context: Context): Place => {
  switch (location.type) {
    case LocationType.PlayerDice:
    case LocationType.AsideDice:
      return layout.dice[location.player!]
    case LocationType.DiceSpace:
      return getDiceSpacePlace(location.id, layout, context)
    case LocationType.ApproachSlot:
    case LocationType.ApproachSpace:
      return layout.approach
    case LocationType.AltitudeSlot:
    case LocationType.AltitudeSpace:
      return layout.altitude
    case LocationType.TrafficDieSpot:
      return layout.trafficDie
    case LocationType.SpentDice:
      return layout.spentDice
    case LocationType.KeroseneGauge:
      return layout.kerosene
    case LocationType.WindGauge:
      return layout.wind
    case LocationType.InternTrack:
      return layout.intern
    case LocationType.AlarmBoard:
      return location.x === undefined ? getAlarmGridPlace(layout) : layout.alarms[location.x]
    case LocationType.AbilitySlot:
      return layout.abilities[location.x ?? 0]
    case LocationType.SwapSpace:
      return layout.abilities[swapSpaceLocator.getCard(context)?.location.x ?? 0]
    default:
      return layout.panel
  }
}

/** The position on the horizontal table follows what it lies on */
const place = ({ x = 0, y = 0, z = 0 }: Partial<Coordinates>, rotateZ: number, { from, to, scale, ...place }: Place): string[] => {
  const angle = ((place.rotateZ ?? 0) * Math.PI) / 180
  const dx = (x - from.x) * scale
  const dy = (y - from.y) * scale
  return [
    `translate3d(${to.x + dx * Math.cos(angle) - dy * Math.sin(angle)}em, ${to.y + dx * Math.sin(angle) + dy * Math.cos(angle)}em, ${(place.z ?? 0) + z * Math.min(1, scale)}em)`,
    `rotateZ(${rotateZ + (place.rotateZ ?? 0)}deg)`,
    `scale(${scale})`
  ]
}

/** The same locator, whose items and locations are somewhere else, at another size */
const toPortrait = (locator: TableLocator, changes: Partial<TableLocator> = {}): TableLocator =>
  Object.assign(Object.create(locator) as TableLocator, {
    placeItem(this: TableLocator, item: Parameters<TableLocator['placeItem']>[0], context: ItemContext<PlayerRole, MaterialType, LocationType>) {
      // It also remembers the types of its items
      locator.placeItem.call(this, item, context)
      return place(this.getItemCoordinates(item, context), this.getItemRotateZ(item, context), getPlace(item.location, layoutOf(context), context))
    },
    placeLocation(this: TableLocator, location: TableLocation, context: LocationContext<PlayerRole, MaterialType, LocationType>) {
      const transform = place(this.getLocationCoordinates(location, context), this.getRotateZ(location, context), getPlace(location, layoutOf(context), context))
      return context.canDrop ? [...transform, 'translateZ(5em)'] : transform
    },
    ...changes
  })

const changes: Partial<Record<LocationType, Partial<TableLocator & Pick<typeof abilitySlotLocator, 'getHoverSide'>>>> = {
  [LocationType.AlarmBoard]: { locationDescription: alarmGridDescription },
  // The cards are side by side: they do not share a frame
  [LocationType.AbilitySlot]: {
    getLocations: () => [],
    // At the bottom of the screen
    getHoverSide: (item: MaterialItem, context: ItemContext) => ({
      x: layoutOf(context).abilities[item.location.x ?? 0].to.x < portraitWidth / 2 ? 1 : -1,
      y: -1
    })
  }
}

export const portraitLocators = Object.fromEntries(
  Object.entries(Locators).map(([type, locator]) => [type, toPortrait(locator, changes[Number(type) as LocationType])])
) as typeof Locators
