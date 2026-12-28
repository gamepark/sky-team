import { LocationDescription } from '@gamepark/react-game'
import { HelpTopic, topicHelp } from '../help/HelpTopic'

/** A place printed for tokens: it opens the help of these tokens even when it is empty */
export class ReserveDescription extends LocationDescription {
  topic: HelpTopic

  constructor(size: { width: number; height: number; borderRadius: number }, topic: HelpTopic) {
    super(size)
    this.topic = topic
  }

  displayHelp() {
    return topicHelp(this.topic)
  }
}
