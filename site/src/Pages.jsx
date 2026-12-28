import { Home } from './Home.jsx'
import { How } from './How.jsx'
import { Missing } from './Missing.jsx'
import { Skills } from './Skills.jsx'

/** Each page's component, by its key in pages.json (and its body's data-page). '404' is the not-found page. */
export const PAGE_COMPONENTS = { home: Home, skills: Skills, how: How, 404: Missing }
