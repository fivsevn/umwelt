import { railwayTicket } from '../visuals.mjs';
import { openJourneys } from './routing.mjs';
import { railway } from './railway-route.mjs';

openJourneys({ railway }, {railway: railwayTicket});
