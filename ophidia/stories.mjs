import {ferryStory} from './ferry-story.mjs';
import {railwayStory, redEyeStory} from './new-stories.mjs';
import {frames, tickets} from './visuals.mjs';

// Human replies keep the snake's current gesture. Only a snake response or
// a deliberate scene beat changes its native rendered pose.
function stageLine(entry) {
  let gesture;
  if (entry.speaker !== 'you') {
    if (entry.pose === 'away') gesture = 'away';
    else if (entry.speaker === 'snake' && entry.pose === 'curious') gesture = 'curious';
    else if (entry.shot || entry.speaker === 'snake') gesture = 'normal';
  }
  return gesture ? {...entry, gesture} : entry;
}
export const stories = [ferryStory, railwayStory, redEyeStory].map(story => ({
  ...story,
  assets: frames[story.id],
  ticket: tickets[story.id],
  opening: story.opening.map(stageLine),
  resolveChoice(value, decisions) {
    return story.resolveChoice(value, decisions).map(stageLine);
  },
}));
